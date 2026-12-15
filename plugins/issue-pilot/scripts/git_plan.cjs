'use strict';

// Advisory only. No checkout, fetch, lock, persistent binding or command supplied by a project.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {git, identity, changes} = require('./git_context.cjs');
const {references} = require('./task_context.cjs');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const fullOid = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

function inventory(root) {
  const rows = git(root,['worktree','list','--porcelain','-z']).split('\0\0').filter(Boolean);
  return rows.map(row => {
    const fields = row.split('\0');
    if (!fields[0].startsWith('worktree ')) throw Error('worktree-format');
    const value = name => fields.find(f => f.startsWith(name+' '))?.slice(name.length+1);
    return {location:digest(path.resolve(value('worktree'))), head:value('HEAD'),
      branch:value('branch')?.replace(/^refs\/heads\//,'') ?? null,
      locked:fields.some(f=>/^locked( |$)/.test(f)), stale:fields.some(f=>/^prunable( |$)/.test(f))};
  });
}

function refsAt(root) {
  const remotes = git(root,['remote']).split('\n').filter(Boolean);
  const data = git(root,['for-each-ref','--format=%(refname)%00%(objectname)%00%(symref)',
    'refs/heads','refs/remotes','refs/tags']);
  return data.split('\n').filter(Boolean).map(line => {
    const [ref,sha,sym] = line.split('\0');
    const tracking = ref.startsWith('refs/remotes/');
    const names = !tracking ? [] : remotes.filter(n => ref.startsWith('refs/remotes/'+n+'/'));
    const tails = names.map(n=>ref.slice(('refs/remotes/'+n+'/').length));
    // Stale tracking refs can outlive a removed remote. Its former name may itself contain slashes.
    if (tracking && !names.length) {
      const parts=ref.slice('refs/remotes/'.length).split('/');
      for (let i=1;i<parts.length;i++) tails.push(parts.slice(i).join('/'));
    }
    return {ref,sha,sym,names,tails};
  });
}

function remoteMatches(refs, name) {
  return refs.filter(r=>r.tails.includes(name));
}

function baseInfo(root, refs, name, head, accepted) {
  const info = (base,baseSha=null) => ({base,baseSha});
  if (name === undefined || name === 'HEAD') return head ? info('verified',head) : info('missing');
  if (typeof name !== 'string' || /^[-/]/.test(name) || /[\s\\~^:?*[\x00-\x1f]/.test(name)) return info('unknown');
  let ref;
  if (fullOid.test(name)) ref = name;
  else {
    const names = name.startsWith('refs/') ? [name] :
      ['refs/heads/'+name,'refs/tags/'+name,'refs/remotes/'+name];
    let candidates = refs.filter(r => names.includes(r.ref));
    if (!candidates.length && !name.startsWith('refs/')) candidates = remoteMatches(refs,name);
    if (candidates.length > 1) return info('ambiguous');
    if (!candidates.length) return info('missing');
    const candidate = candidates[0];
    const trusted = row => row?.names.length === 1 && row.names[0] === accepted;
    if (candidate.ref.startsWith('refs/remotes/') && !trusted(candidate)) return info('unknown');
    if (candidate.sym) {
      const destination = refs.find(row=>row.ref === candidate.sym);
      // A default remote HEAD may identify a branch of that same remote only.
      if (!trusted(candidate) || !trusted(destination) || destination.sym ||
          destination.sha !== candidate.sha) return info('unknown');
    }
    ref = candidate.sha;
  }
  const sha = git(root,['rev-parse','--verify','--quiet','--end-of-options',ref+'^{commit}'],[1]);
  return sha && fullOid.test(sha) ? info('verified',sha) : info('unknown');
}

function branchInfo(root, refs, trees, target, input, current) {
  if (!target) return {branch:'unknown'};
  if (typeof target !== 'string' || target.startsWith('-') || target.startsWith('refs/') ||
      git(root,['check-ref-format','--branch',target],[1,128]) !== target) return {branch:'invalid'};
  if (input.id && references(target,input,true).some(id => id !== input.id)) {
    return {branch:'invalid',reason:'task-conflict'};
  }
  const occupied = trees.filter(w => w.branch === target);
  const local = refs.some(r => r.ref === 'refs/heads/'+target);
  const remote = remoteMatches(refs,target).map(r=>r.ref);
  const details = {remote, occupied};
  // A ref cannot coexist with its parent or child. Treat case aliases as ambiguous
  // even on a case-sensitive device, since this plan can be shared across platforms.
  const lower = target.toLowerCase();
  const collision = candidate => {
    if (!candidate || candidate === target) return false;
    const other = candidate.toLowerCase();
    return lower === other || lower.startsWith(other+'/') || other.startsWith(lower+'/');
  };
  if (trees.some(w=>collision(w.branch)) || refs.some(r=>r.ref.startsWith('refs/heads/')
    ? collision(r.ref.slice('refs/heads/'.length)) : r.tails.some(collision))) {
    return {...details, branch:'ambiguous'};
  }
  if (occupied.length > 1) return {...details,branch:'ambiguous'};
  if (target === current) return {...details,branch:'current'};
  if (occupied.length) return {...details,branch:'occupied'};
  if (local) return {...details,branch:'local'};
  return {...details,branch:remote.length > 1 ? 'ambiguous' : remote.length ? 'remote' : 'available'};
}

// Detect recreation even at the same worktree path and commit. Filesystem identity
// is a local invalidation signal, never an identity proof across devices.
function instance(root,dir) {
  return [root,dir].map(name=>{
    const s=fs.statSync(name,{bigint:true});
    return [name,String(s.dev),String(s.ino),String(s.birthtimeNs)];
  });
}

function commitInfo(dir, mode, changeset) {
  if (!changeset) return 'unknown';
  if (changeset.unmerged) return 'conflict';
  if (mode !== 'staged' || changeset.hidden) return 'review';
  if (['MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-apply','rebase-merge','sequencer','SQUASH_MSG']
    .some(file=>fs.existsSync(path.join(dir,file)))) return 'review';
  if (changeset.partial.length) return 'partial';
  return changeset.staged.length ? 'staged' : 'empty';
}

function planGit(root, input, result) {
  const request = input.plan ?? {};
  const {local} = result;
  const {git:state,repository,tracker} = local;
  const mode = request.mode ?? (request.paths ? 'paths' : 'staged');
  const target = request.branch ?? result.draft?.branch;
  const unknown = {branch:'unknown',base:'unknown',baseSha:null,commit:'unknown',comparison:'unknown'};
  if (!root || repository.status !== 'matched' || repository.binding === 'mismatch') return {plan:unknown};
  try {
    const trees = inventory(root), refs = refsAt(root);
    const branch = branchInfo(root,refs,trees,target,input,state.branch);
    const base = baseInfo(root,refs,request.base,state.head,repository.name);
    const dir = git(root,['rev-parse','--absolute-git-dir']);
    const born = instance(root,dir);
    const commit = commitInfo(dir,mode,state.changes);
    const reuse = input.id && typeof input.id === 'string' ? trees.filter(w =>
      w.branch && references(w.branch,input,true).includes(input.id)) : [];
    const plan = {...branch,...base,commit,mode,reuse,comparison:'unknown'};
    if (!state.changes || (mode==='staged' && request.paths !== undefined)) return {plan};
    const working = state.changes.unstaged.length ?
      git(root,['diff','--no-renames','--no-ext-diff','--no-textconv','--binary','--no-color',
        '--ignore-submodules=all','--'],[],undefined,true) : null;
    const check = identity(root);
    if (state.head !== check.head || state.branch !== check.branch || state.worktree !== check.worktree ||
        digest(born) !== digest(instance(root,dir)) ||
        digest(changes(root)) !== digest(state.changes)) return {plan:{...unknown,reason:'concurrent-change'}};
    const snapshot = digest([1,local.project,repository,tracker,input.id,born,state,working,
      target,request.base,request.paths,plan,trees]);
    plan.comparison = request.previous === undefined ? 'initial' :
      !fullOid.test(request.previous) || typeof request.previous !== 'string' ? 'unknown' :
      snapshot === request.previous ? 'same' : 'changed';
    return {plan,snapshot};
  } catch { return {plan:{...unknown,reason:'git-evidence-incomplete'}}; }
}

function applyPlan(root, input, result) {
  const {plan,snapshot} = planGit(root,input,result);
  result.plan = plan;
  if (snapshot) result.snapshot = snapshot;
  const draft = result.draft;
  if (!draft) return;
  if (['unknown','changed'].includes(plan.comparison) || plan.reason === 'task-conflict') {
    result.draft = {withheld:plan.reason ?? 'review-snapshot'};
    return;
  }
  if (draft.branch && (plan.branch !== 'available' || plan.base !== 'verified' ||
      (input.plan?.branch && draft.branch !== input.plan.branch) || plan.reuse.length)) {
    delete draft.branch;
    draft.branchWithheld = 'review-existing-worktree-branch-or-base';
  }
  if (draft.commit && plan.commit !== 'staged') {
    delete draft.commit;
    draft.withheld = 'review-commit-scope';
  }
}

module.exports = { applyPlan };
