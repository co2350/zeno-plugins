'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { isolated } = require('./isolated.cjs');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const helper = path.join(root, 'plugins/issue-pilot/scripts/issue_pilot.cjs');
const { evaluate, remoteKey } = require('../../plugins/issue-pilot/scripts/task_context.cjs');
const server = 'https://tasks.example.invalid';
const remote = role => 'https://git.example.invalid/team/' + role + '.git';
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^git_/i.test(k)));
const env = {...clean, GIT_CONFIG_NOSYSTEM:'1', GIT_CONFIG_GLOBAL:'/dev/null', GIT_NO_LAZY_FETCH:'1'};

function git(cwd, ...args) {
  const p = spawnSync('git', ['--no-optional-locks','-c','core.fsmonitor=false',...args], { cwd,env });
  assert.equal(p.status, 0, args[0] + ': ' + p.stderr);
  return p.stdout.toString('utf8').trimEnd();
}
// Borrow an existing object graph read-only. No commits, branch changes in the source
// repository, external clones or embedded business revisions are needed.
const head = git(root, 'rev-parse', 'HEAD');
const objects = git(root, 'rev-parse','--path-format=absolute','--git-path','objects');
const item = (id, parent = null) => ({
  id, project: 'EDU', url: server + '/issue/' + id, parentIssue: parent ? { id: parent } : null,
  isDraft:false, resolvedAt:null
});
const page = (items = [], more = false, offset = 0) => ({ offset, issuesPage: items, hasNextPage: more });
function evidence() {
  return { id: 'EDU-17', connection: 'example-connection', issue: item('EDU-17', 'EDU-2'),
    parents: [item('EDU-2','EDU-1'), item('EDU-1')], before: [page()], after: [page([item('EDU-18')])],
    scope: 'approved requirement A', acceptance: 'TC-A', state: 'ready', engineering: 'ready',
    approval: { repository:'book', entry:'LICENSE', sha:head, source:'synthetic decision 4', section:'A' } };
}

function fixture(t, options = {}) {
  const { home, verify, mutate } = isolated(t, 'issue-pilot-b1-', 'independent/book/out');
  function create(folder, name, unborn) {
    const cwd = path.join(home, folder);
    fs.mkdirSync(cwd, { recursive:true });
    git(cwd, 'init','--quiet','--template=','--initial-branch=trunk');
    git(cwd, 'config','core.autocrlf','false');
    git(cwd, 'remote','add','upstream',remote(name));
    if (!unborn) {
      fs.mkdirSync(path.join(cwd,'.git/objects/info'), { recursive:true });
      fs.writeFileSync(path.join(cwd,'.git/objects/info/alternates'), objects.replaceAll('\\','/') + '\n');
      git(cwd, 'update-ref','HEAD',head);
      git(cwd, 'read-tree',head);
      git(cwd,'checkout-index','--all');
      fs.mkdirSync(path.join(cwd,'.git/info'),{recursive:true});
      fs.writeFileSync(path.join(cwd,'.git/info/exclude'), '/.issue-pilot.json\n');
    }
    return cwd;
  }
  const repo = mutate(() => create('工作 树/api','api',options.unborn));
  const design = mutate(() => create('independent/book','book',options.designUnborn));
  const config = { schemaVersion:1, project:'campus',
    tracker: { provider:'youtrack',instance:'team',projectKey:'EDU' },
    repository:{ id:'api',role:'backend' }, design:{ repository:'book',entry:'LICENSE' } };
  const profile = { schemaVersion:1, trackers:{team:{connection:'example-connection',expectedBaseUrl:server}},
    repositories:{ api:{acceptedRemotes:[remote('api')],project:'campus',role:'backend',
      instance:'team',projectKey:'EDU'}, book:{acceptedRemotes:[remote('book')],path:design} } };
  const projectFile = path.join(repo,'.issue-pilot.json');
  const profileFile = path.join(home,'.config/issue-pilot/config.json');
  mutate(() => fs.mkdirSync(path.dirname(profileFile), {recursive:true}));
  function save() {
    mutate(() => {
      fs.writeFileSync(projectFile, JSON.stringify(config));
      fs.writeFileSync(profileFile, JSON.stringify(profile));
    });
  }
  save();
  function check(input = evidence(), mode = 'check', expectedExit = 0) {
    verify();
    const p = spawnSync(process.execPath,[helper,mode],{ cwd:repo, input:JSON.stringify(input),encoding:'utf8',
      env:{...clean, HOME:home,USERPROFILE:home,XDG_CONFIG_HOME:path.join(home,'.config')} });
    verify();
    assert.equal(p.status, expectedExit, p.stderr + p.stdout);
    assert.equal(p.stderr, '');
    return JSON.parse(p.stdout);
  }
  return {repo, design, home, config, profile, save, check, projectFile, mutate};
}

test('positive preflight: independent design and multi-level ancestry; no write authority', t => {
  const {check} = fixture(t);
  const input = {...evidence(), before:[page([item('EDU-9')])],dependencies:{'EDU-9':'met'}};
  const info = check({},'inspect');
  assert.equal(info.repository.status,'matched');
  const out = check(input);
  assert.equal(info.git.worktree,out.local.git.worktree);
  assert.deepEqual(out.before.ids,['EDU-9']);
  assert.equal(out.local.design.status,'matched');
  assert.equal(out.local.design.sha,head);
  const errored=check({...input,approval:{...input.approval,error:'denied'}});
  assert.equal(errored.local.design.status,'approval-missing');
  assert.equal(errored.decision,'unknown');
  assert.equal(out.local.git.branch,'trunk');
  assert.equal(out.local.git.changes.dirty,false);
  assert.deepEqual(out.parents.chain,['EDU-2','EDU-1']);
  assert.deepEqual(out.after.ids,['EDU-18']);
  assert.equal(out.task,'ready');
  assert.equal(out.engineering,'ready');
  assert.equal(out.decision,'technically-ready');
  assert.equal(out.authorization,'read-only');
  assert.equal(out.draft,undefined);
  t.diagnostic([out.id,out.local.repository.id,out.local.design.status,out.task,out.engineering,
    out.decision,out.authorization].join(' '));
});
test('R01 copied project does not bind an unrelated remote or leak its value', t => {
  const {repo,check,mutate} = fixture(t);
  mutate(() => git(repo,'remote','set-url','upstream',remote('wrong-target')));
  const out=check();
  assert.equal(out.local.repository.status,'mismatch');
  assert.deepEqual(out.local.tracker,{});
  assert.equal(out.decision,'blocked');
  assert.ok(!JSON.stringify(out).includes('wrong-target'));
});
test('R02 same issue key on a foreign instance or connection', t => {
  const {check}=fixture(t);
  const x=evidence();
  x.issue.url='https://another.example.invalid/issue/EDU-17';
  assert.equal(check(x).decision,'blocked');
  assert.equal(check({...evidence(),connection:'second'}).decision,'blocked');
});
test('R03 unconfigured exploration; no tracker or project assumptions', t => {
  const {check,projectFile,mutate}=fixture(t);
  mutate(() => fs.unlinkSync(projectFile));
  const info=check({},'inspect');
  assert.equal(info.repository.status,'unconfigured');
  assert.deepEqual(info.tracker,{});
  assert.equal(info.git.state,'branch');
});
test('R04 detached and no clues must not reuse a task', t => {
  const {repo,check,mutate}=fixture(t);
  mutate(() => git(repo,'update-ref','--no-deref','HEAD',head));
  const out=check({});
  assert.equal(out.local.git.state,'detached');
  assert.equal(out.id,null);
  assert.deepEqual(out.reasons,['task-unidentified']);
});
test('R05 design unavailable still yields usable facts for analysis', t => {
  const f=fixture(t);
  f.profile.repositories.book.path=path.join(f.home,'absent');f.save();
  const out=f.check();
  assert.equal(out.local.design.status,'unavailable');
  assert.equal(out.decision,'unknown');
  assert.equal(out.engineering,'ready');
  assert.deepEqual(out.parents.chain,['EDU-2','EDU-1']);
});
test('R06 incomplete or denied dependencies never become a verified empty list', t => {
  const {check}=fixture(t);
  const {local}=check();
  for(const [before,reason] of [
    [[{error:'denied'}],'denied'],[[{error:'offline'}],'offline'],[[{error:'error'}],'error'],
    [[page([item('EDU-3')],true)],'partial'],[[page([],false,2)],'partial']
  ]){
    const out=evaluate(local,{...evidence(),before});
    assert.equal(out.before.status,reason);
    assert.equal(out.decision,'unknown');
  }
});
test('pagination with duplicates, missing and blocked prerequisite, parent cycle', t=>{
  const {local}=fixture(t).check();
  const check=input=>evaluate(local,input);
  const row=item('EDU-9');
  const x={...evidence(),before:[page([row],true),page([row],false,1)],dependencies:{'EDU-9':'met'}};
  assert.deepEqual(check(x).before.ids,['EDU-9']);
  assert.equal(check(x).decision,'technically-ready');
  assert.equal(check({...x,dependencies:{}}).decision,'unknown');
  x.dependencies['EDU-9']='blocked';
  assert.equal(check(x).decision,'blocked');
  assert.equal(check({...evidence(),parents:[item('EDU-2','EDU-17')]}).parents.status,'cycle');
});
test('R08 missing promisor blob: no lazy fetch, index unchanged', t=>{
  const {repo,home,check,mutate}=fixture(t);
  const marker=path.join(home,'transport-started').replaceAll('\\','/');
  // Use only a local transport probe for the missing object, never an external endpoint.
  mutate(() => git(repo,'remote','add','probe',require('node:url').pathToFileURL(home).href));
  mutate(() => git(repo,'config','remote.probe.promisor','true'));
  mutate(() => git(repo,'config','remote.probe.uploadpack','echo invoked > "' + marker + '"; exit 1'));
  mutate(() => git(repo,'update-index','--add','--cacheinfo','100644,'+'3'.repeat(head.length)+',missing.txt'));
  const index=path.join(repo,'.git/index'), before=fs.readFileSync(index);
  const out=check();
  assert.ok(out.local.git.limited);
  assert.equal(out.local.git.reason,'missing-blob');
  assert.equal(out.decision,'unknown');
  assert.equal(fs.existsSync(marker),false);
  assert.deepEqual(fs.readFileSync(index),before);
  // Positive control against the same local-only promisor, after the actual probe.
  const control=mutate(() => spawnSync('git',['cat-file','-t','3'.repeat(head.length)],{
    cwd:repo,env:{...env,GIT_NO_LAZY_FETCH:'0',GIT_ALLOW_PROTOCOL:'file'}
  }));
  assert.notEqual(control.status,0);
  assert.ok(fs.existsSync(marker),'the local transport sentinel must actually detect a fetch');
});
test('R09 decline configured clean filter with independent positive control',t=>{
  const {repo,home,check,mutate}=fixture(t);
  const marker=path.join(home,'handler-started');
  const command='echo invoked > "' + marker.replaceAll('\\','/') + '"';
  mutate(() => git(repo,'config','filter.custom.clean',command));
  mutate(() => fs.writeFileSync(path.join(repo,'.gitattributes'),'LICENSE filter=custom\n'));
  mutate(() => fs.appendFileSync(path.join(repo,'LICENSE'),'change\n'));
  const out=check();
  assert.equal(out.local.git.limited,true);
  assert.equal(out.local.git.reason,'filter-configured');
  assert.equal(out.decision,'unknown');
  assert.equal(fs.existsSync(marker),false);
  mutate(() => git(repo,'hash-object','--path=LICENSE','LICENSE'));
  assert.ok(fs.existsSync(marker),'clean filter sentinel must be observable');
});
test('R09 fsmonitor is disabled even without a filter, with independent positive control',t=>{
  const {repo,home,check,mutate}=fixture(t);
  const marker=path.join(home,'monitor-started');
  const command='echo invoked > "' + marker.replaceAll('\\','/') + '"; echo';
  mutate(() => git(repo,'config','core.fsmonitor',command));
  const out=check();
  assert.equal(out.decision,'technically-ready');
  assert.equal(fs.existsSync(marker),false);
  const control=mutate(() => spawnSync('git',['--no-optional-locks','status','--porcelain=v1'],{cwd:repo,env}));
  assert.equal(control.status,0);
  assert.ok(fs.existsSync(marker),'fsmonitor sentinel must be observable');
});
test('unborn, untracked design and no explicit approval',t=>{
  const f=fixture(t,{unborn:true,designUnborn:true});
  f.mutate(() => fs.writeFileSync(path.join(f.design,'LICENSE'),'draft'));
  const out=f.check();
  assert.equal(out.local.git.state,'unborn');
  assert.equal(out.local.design.status,'untracked');
  assert.equal(out.decision,'unknown');
  const other=fixture(t);
  assert.equal(other.check({...evidence(),approval:null}).local.design.status,'approval-missing');
  other.mutate(() => fs.appendFileSync(path.join(other.design,'LICENSE'),'local draft'));
  assert.equal(other.check().local.design.status,'verify-version');
});
test('design traversal and link escape are rejected',t=>{
  const f=fixture(t);
  f.config.design.entry='../../.config/issue-pilot/config.json';f.save();
  assert.equal(f.check().local.design.status,'unavailable');
  f.mutate(() => fs.symlinkSync(path.join(f.home,'.config'),path.join(f.design,'out'),'junction'));
  f.config.design.entry='out/issue-pilot/config.json';f.save();
  assert.equal(f.check().local.design.status,'unavailable');
});
test('separate draft, deduplication, conflicting IDs, no index changes',t=>{
  const {repo,check,mutate}=fixture(t);
  mutate(() => fs.writeFileSync(path.join(repo,'note.md'),'example\n'));
  mutate(() => git(repo,'add','--','note.md'));
  const index=path.join(repo,'.git/index'),before=fs.readFileSync(index);
  const draft={type:'docs',scope:'guide',summary:'更新说明',slug:'guide-update',reviewedFiles:['note.md']};
  const run=extra=>check({...evidence(),draft:{...draft,...extra}}).draft;
  const result=run({});
  assert.deepEqual(result,{branch:'feature/EDU-17-guide-update',commit:'docs(guide): EDU-17 更新说明'});
  t.diagnostic(result.branch+' / '+result.commit);
  assert.deepEqual(run({message:result.commit}),result);
  assert.equal(run({scope:null}).commit,'docs: EDU-17 更新说明');
  assert.ok(run({message:'docs: EDU-2 elsewhere'}).withheld);
  assert.ok(run({message:'docs: #EDU-17 Done'}).withheld);
  assert.ok(run({reviewedFiles:[]}).withheld);
  assert.equal(check({...evidence(),contextIds:['EDU-8']}).decision,'blocked');
  assert.deepEqual(fs.readFileSync(index),before);
  assert.equal(git(repo,'rev-parse','HEAD'),head);
});
test('historical association checks both full SHA and repository',t=>{
  const {local}=fixture(t).check();
  const check=input=>evaluate(local,input);
  const x=evidence();
  x.revision=head;
  x.issue.commitsCount=1;
  assert.equal(check(x).association,'partial');
  x.issue.recentCommits=[{revision:head,url:remote('api').slice(0,-4)+'/commit/'+head}];
  assert.equal(check(x).association,'matched');
  x.issue.recentCommits[0].url=remote('other')+'/commit/'+head;
  assert.equal(check(x).association,'repository-unverified');
});
test('reject extra project fields without echoing configuration',t=>{
  const f=fixture(t);
  f.config.tracker.command='unexpected-field';f.save();
  const out=f.check({},'inspect',2);
  assert.equal(out.decision,'unknown');
  assert.equal(out.error,'invalid-project-config');
  assert.ok(!JSON.stringify(out).includes('unexpected-field'));
});
test('absent state, incomplete parent or missing acceptance cannot authorize readiness',t=>{
  const f=fixture(t);
  const {local}=f.check();
  const x=evidence();
  for(const extra of [
    {issue:{...x.issue,resolvedAt:undefined}}, {issue:{...x.issue,isDraft:undefined}},
    {issue:{...x.issue,parentIssue:undefined}}, {scope:''}, {acceptance:''}, {issue:null}
  ]) assert.equal(evaluate(local,{...x,...extra}).decision,'unknown');
  assert.equal(evaluate(local,{...x,issue:{...x.issue,resolvedAt:1}}).decision,'blocked');
  assert.equal(evaluate(local,{...x,after:[{error:'denied'}]}).decision,'technically-ready');
  assert.equal(evaluate(local,{...x,contextIds:['LIB-17']}).decision,'blocked');
  assert.equal(evaluate(local,{...x,before:[page([x.issue])],dependencies:{[x.id]:'met'}}).decision,'blocked');
  assert.equal(evaluate(local,{...x,issue:null,error:'offline'}).reasons[0],'offline');
  assert.equal(evaluate(local,{...x,issue:null,error:'denied'}).reasons[0],'denied');
});
test('host, service path, case, aliases, credential rejection and push divergence',t=>{
  assert.equal(remoteKey(remote('api')),remoteKey('git@git.example.invalid:team/api'));
  for(const name of ['API','service/team/api']) assert.notEqual(remoteKey(remote('api')),remoteKey(remote(name)));
  assert.equal(remoteKey('https://user@git.example.invalid/team/api.git'),null);
  const f=fixture(t);
  f.mutate(() => git(f.repo,'remote','set-url','--push','upstream',remote('other')));
  assert.equal(f.check({},'inspect').repository.pushSame,false);
  f.mutate(() => git(f.repo,'remote','add','mirror',remote('api')));
  assert.equal(f.check().local.repository.status,'ambiguous');
});
test('only explicit equivalent repository aliases can corroborate the same revision',t=>{
  const f=fixture(t);
  const x=evidence();
  x.revision=head;
  x.issue.recentCommits=[{revision:head,url:'https://git.example.invalid/services/Team/API/commit/'+head}];
  assert.equal(f.check(x).association,'repository-unverified');
  f.profile.repositories.api.acceptedRemotes.push('ssh://git@git.example.invalid/services/Team/API.git');
  f.save();
  assert.equal(f.check(x).association,'matched');
  x.issue.recentCommits[0].url='https://git.example.invalid/services/team/api/commit/'+head;
  assert.equal(f.check(x).association,'repository-unverified');
});
test('optional personal constraints block wrong project, role or tracker before disclosure',t=>{
  const f=fixture(t);
  const mapping=f.profile.repositories.api;
  for (const [field,value] of Object.entries({role:'frontend',project:'other',projectKey:'LIB',instance:'other'})) {
    f.profile.repositories.api={...mapping,[field]:value};
    f.save();
    const info=f.check({},'inspect');
    assert.equal(info.repository.binding,'mismatch');
    assert.deepEqual(info.tracker,{});
  }
  f.profile.repositories.api={acceptedRemotes:mapping.acceptedRemotes};
  f.save();
  assert.equal(f.check().decision,'unknown');
  assert.equal(f.check({...evidence(),repositoryConfirmed:true}).decision,'technically-ready');
});
test('non-repository, unavailable Git and invalid input produce distinct sanitized errors',t=>{
  const f=fixture(t);
  function error(cwd,mode,override={}){
    const p=spawnSync(process.execPath,[helper,mode],{cwd,input:'[]',encoding:'utf8',
      env:{...clean,HOME:f.home,USERPROFILE:f.home,...override}});
    assert.equal(p.status,2);
    assert.equal(p.stderr,'');
    return JSON.parse(p.stdout).error;
  }
  assert.equal(error(f.home,'inspect'),'not-a-repository');
  const pathKey=Object.keys(clean).find(k=>k.toUpperCase()==='PATH');
  assert.equal(error(f.home,'inspect',{[pathKey]:f.home}),'git-unavailable');
  assert.equal(error(f.repo,'check'),'invalid-input');
  f.profile.schemaVersion=99; f.save();
  assert.equal(f.check({},'inspect',2).error,'invalid-profile');
});

test('separate device homes share declarations, never local design paths, connections or snapshots',t=>{
  const a=fixture(t), b=fixture(t);
  assert.deepEqual(fs.readFileSync(a.projectFile),fs.readFileSync(b.projectFile));
  assert.notEqual(a.design,b.design);
  b.profile.trackers.team.connection='fixture-b';
  b.save();
  const plan={base:'trunk',branch:'feature/EDU-17-guide'};
  const first=a.check({...evidence(),plan});
  assert.equal(first.decision,'technically-ready');
  assert.match(first.snapshot,/^[0-9a-f]{64}$/);
  assert.equal(b.check(evidence()).decision,'blocked');
  const request={...evidence(),connection:'fixture-b',plan:{...plan,previous:first.snapshot}};
  const next=b.check(request);
  assert.equal(next.decision,'technically-ready');
  assert.equal(next.local.design.status,'matched');
  assert.equal(next.plan.comparison,'changed');
  assert.notEqual(first.local.git.worktree,next.local.git.worktree);
  b.mutate(()=>fs.appendFileSync(path.join(b.design,'LICENSE'),'changed only on B'));
  assert.equal(b.check(request).local.design.status,'verify-version');
  assert.equal(a.check({...evidence(),plan:{...plan,previous:first.snapshot}}).plan.comparison,'same');
  assert.equal(a.check().local.design.status,'matched');
});
