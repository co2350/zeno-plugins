'use strict';

// All write operations belong to the fixture. The installed behavior is exercised
// only via the read-only check command, with no access to the source repository's Git data.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isolated } = require('./isolated.cjs');
const { spawnSync, execFile } = require('node:child_process');
const execute = require('node:util').promisify(execFile);
const helper = path.resolve(__dirname, '../../plugins/issue-pilot/scripts/issue_pilot.cjs');
const branch = 'feature/EDU-17-guide';
const note = '使用 说明.md';
const base = 'https://tasks.example.invalid';
const emptyPage = { offset: 0, hasNextPage: false, issuesPage: [] };
const evidence = {
  id: 'EDU-17', connection: 'sample', state: 'ready', engineering: 'ready',
  issue: { id: 'EDU-17', project: 'EDU', url: base + '/issue/EDU-17',
    parentIssue: null, isDraft: false, resolvedAt: null },
  scope: 'guide', acceptance: 'TC-17', designRequired: false,
  before: [emptyPage], after: [emptyPage]
};
const draft = { type: 'docs', scope: 'guide', summary: '修改说明', reviewedFiles: [note] };

function fixture(t) {
  const { home, verify, mutate } = isolated(t, 'issue-pilot-b2-');
  const inherited = /^(PATH|PATHEXT|WINDIR|SYSTEMROOT|SYSTEMDRIVE|COMSPEC|PROGRAMFILES(\(X86\))?)$/i;
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([key]) => inherited.test(key))),
    HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'),
    TMP: home, TEMP: home, TMPDIR: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_COMMITTER_NAME: 'Fixture',
    GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
    GIT_AUTHOR_DATE: '2025-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2025-01-01T00:00:00Z'
  };
  function git(cwd, ...args) {
    assert.equal(path.dirname(fs.realpathSync.native(cwd)), home);
    const p = mutate(() => spawnSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false',
      '-c', 'core.autocrlf=false', ...args], { cwd, env, encoding: 'utf8', windowsHide: true, timeout: 20000 }));
    assert.equal(p.status, args[0] === 'merge' ? 1 : 0, args[0] + ' ' + p.stderr);
    return p.stdout.trimEnd();
  }
  function write(dir, name, text) {
    mutate(() => fs.writeFileSync(path.join(dir, name), text));
  }
  const profile = { schemaVersion: 1, trackers: { team: { connection: 'sample', expectedBaseUrl: base } },
    repositories: {} };
  const privateDir = path.join(home, '.config', 'issue-pilot');
  mutate(() => fs.mkdirSync(privateDir, { recursive: true }));
  function declare(dir, id = 'api') {
    write(dir, '.issue-pilot.json', JSON.stringify({ schemaVersion: 1, project: 'campus',
      tracker: { provider: 'youtrack', instance: 'team', projectKey: 'EDU' },
      repository: { id, role: profile.repositories[id].role } }));
  }
  function create(id) {
    const dir = path.join(home, '工作 区-' + id);
    const remote = 'https://git.example.invalid/team/' + id + '.git';
    profile.repositories[id] = { project: 'campus', role: id === 'api' ? 'backend' : 'frontend',
      instance: 'team', projectKey: 'EDU', acceptedRemotes: [remote] };
    write(privateDir, 'config.json', JSON.stringify(profile));
    mutate(() => fs.mkdirSync(dir));
    git(dir, 'init', '--quiet', '--template=', '--initial-branch=trunk');
    git(dir, 'remote', 'add', 'upstream', remote);
    // Identical commits in independent repositories. Local mappings stay outside the tree.
    mutate(() => fs.mkdirSync(path.join(dir, '.git/info'), { recursive: true }));
    write(dir, '.git/info/exclude', '/.issue-pilot.json\n');
    declare(dir, id);
    write(dir, note, 'original\n');
    git(dir, 'add', '--', note);
    git(dir, 'commit', '--quiet', '-m', 'fixture baseline');
    return dir;
  }
  const repo = create('api');
  function stage(text, file = note) {
    write(repo, file, text);
    git(repo, 'add', '--', file);
  }
  async function check(plan = {}, request = {}, cwd = repo) {
    verify();
    const child = execute(process.execPath, [helper, 'check'], { cwd, env, windowsHide: true, timeout: 45000 });
    child.child.stdin.end(JSON.stringify({ ...evidence, ...request,
      plan: { branch, base: 'trunk', mode: 'staged', ...plan } }));
    const { stdout, stderr } = await child;
    verify();
    assert.equal(stderr, '');
    const out = JSON.parse(stdout);
    assert.equal(out.authorization, 'read-only');
    assert.ok(out.plan, 'the requested plan must be returned');
    return out;
  }
  return { home, repo, create, declare, check, git, stage, write };
}

test('non-main start, missing start, ambiguous short name and invalid branch', async t => {
  const { repo, git, stage, check } = fixture(t);
  git(repo, 'branch', 'main');
  stage('new trunk\n');
  git(repo, 'commit', '--quiet', '-m', 'trunk change');
  const head = git(repo, 'rev-parse', 'HEAD');
  assert.notEqual(head, git(repo, 'rev-parse', 'main'));
  const out = await check({}, { draft: { slug: 'guide' } });
  assert.equal(out.plan.base, 'verified');
  assert.equal(out.plan.baseSha, head);
  assert.equal(out.plan.branch, 'available');
  assert.equal(out.plan.commit, 'empty');
  assert.equal(out.draft.branch, branch);
  assert.equal((await check({ base: 'not-present' })).plan.base, 'missing');
  git(repo, 'tag', 'main', head);
  assert.equal((await check({ base: 'main' })).plan.base, 'ambiguous');
  const bad = await check({ branch: 'feature/EDU-17..guide' }, { draft: { slug: 'guide' } });
  assert.equal(bad.plan.branch, 'invalid');
  assert.equal(bad.draft?.branch, undefined);
});

test('remote-only, duplicate remote names and an unoccupied local branch do not offer creation', async t => {
  const { repo, git, check } = fixture(t);
  const request = { draft: { slug: 'guide' } };
  git(repo, 'branch', branch);
  const local = await check({}, request);
  assert.equal(local.plan.branch, 'local');
  assert.equal(local.draft?.branch, undefined);
  git(repo, 'branch', '-d', branch);
  git(repo, 'update-ref', 'refs/remotes/upstream/' + branch, 'HEAD');
  const remote = await check({}, request);
  assert.equal(remote.plan.branch, 'remote');
  assert.equal(remote.draft?.branch, undefined);
  git(repo, 'remote', 'add', 'mirror', 'https://git.example.invalid/other/api.git');
  git(repo, 'update-ref', 'refs/remotes/mirror/' + branch, 'HEAD');
  const duplicate = await check({}, request);
  assert.equal(duplicate.plan.branch, 'ambiguous');
  assert.equal(duplicate.draft?.branch, undefined);
});

test('a symbolic remote reference cannot vouch for a different remote or conceal a collision', async t => {
  const { repo, git, check } = fixture(t);
  const request = { draft: { slug: 'guide' } };
  const upstream = 'refs/remotes/upstream/';
  const other = 'refs/remotes/fork/trunk';
  git(repo, 'remote', 'add', 'fork', 'https://git.example.invalid/fork/api.git');
  git(repo, 'update-ref', other, 'HEAD');
  git(repo, 'update-ref', upstream + 'trunk', 'HEAD');
  git(repo, 'symbolic-ref', upstream + 'HEAD', upstream + 'trunk');
  const valid = await check({ base: 'upstream/HEAD' }, request);
  assert.equal(valid.plan.base, 'verified');
  assert.equal(valid.draft.branch, branch);
  git(repo, 'symbolic-ref', upstream + 'HEAD', other);
  git(repo, 'symbolic-ref', upstream + branch, other);
  const changed = await check({ base: 'upstream/HEAD', previous:valid.snapshot }, request);
  assert.equal(changed.plan.base, 'unknown');
  assert.equal(changed.plan.branch, 'remote');
  assert.equal(changed.plan.comparison, 'changed');
  assert.equal(changed.draft.branch, undefined);
  assert.equal((await check({base:'trunk'},request)).draft.branch, undefined);
});

test('occupied worktree, Chinese paths, move and same-path rebuild require fresh evidence', async t => {
  const { repo, home, git, check, declare } = fixture(t);
  const first = path.join(home, '工作树 双端');
  const moved = path.join(home, '迁移 后');
  git(repo, 'worktree', 'add', '--quiet', '-b', branch, first, 'trunk');
  declare(first);
  const occupied = await check({}, { draft: { slug: 'guide' } });
  assert.equal(occupied.plan.branch, 'occupied');
  assert.equal(occupied.draft?.branch, undefined);
  const sibling = await check({}, {}, first);
  assert.equal(sibling.plan.branch, 'current');
  assert.notEqual(sibling.local.git.worktree, occupied.local.git.worktree);
  assert.ok(sibling.snapshot);
  git(repo, 'worktree', 'move', first, moved);
  const changed = await check({ previous: sibling.snapshot }, {}, moved);
  assert.equal(changed.plan.comparison, 'changed');
  assert.equal(changed.plan.branch, 'current');
  git(repo, 'worktree', 'remove', moved);
  // Reclaim the original path and branch so both the checkout and Git directory
  // names can be identical to the first probe, despite a new worktree instance.
  git(repo, 'worktree', 'add', '--quiet', first, branch);
  declare(first);
  const rebuilt = await check({ previous: sibling.snapshot }, {}, first);
  assert.equal(rebuilt.local.git.head, sibling.local.git.head);
  assert.equal(rebuilt.local.git.branch, sibling.local.git.branch);
  assert.equal(rebuilt.plan.comparison, 'changed');
});

test('two concurrent readers agree, another repository with identical SHA, branch and issue cannot reuse', async t => {
  const { repo, create, check } = fixture(t);
  const web = create('web');
  const first = await check();
  assert.equal(first.plan.comparison, 'initial');
  assert.ok(first.snapshot);
  const again = () => check({ previous: first.snapshot }, {}, repo);
  const [a, b] = await Promise.all([again(), again()]);
  for (const session of [a, b]) assert.equal(session.plan.comparison, 'same');
  const other = await check({ previous: first.snapshot }, {}, web);
  assert.equal(other.local.git.head, first.local.git.head);
  assert.equal(other.local.git.branch, first.local.git.branch);
  assert.equal(other.id, first.id);
  assert.equal(other.plan.comparison, 'changed');
});

test('R07 same staged path replaced and an extra staged file both invalidate prior review', async t => {
  const { stage, check } = fixture(t);
  stage('first\n');
  const first = await check({}, { draft });
  assert.equal(first.plan.commit, 'staged');
  assert.equal(first.draft.commit, 'docs(guide): EDU-17 修改说明');
  assert.ok(first.snapshot);
  stage('other\n'); // Same path, same byte length, different blob.
  const replaced = await check({ previous: first.snapshot }, { draft });
  assert.equal(replaced.plan.comparison, 'changed');
  assert.equal(replaced.draft?.commit, undefined);
  const fresh = await check({}, { draft });
  assert.equal(fresh.draft.commit, first.draft.commit);
  stage('extra\n', 'next.md');
  const both = { ...draft, reviewedFiles: [note, 'next.md'] };
  const added = await check({ previous: fresh.snapshot }, { draft: both });
  assert.equal(added.plan.comparison, 'changed');
  assert.equal(added.draft?.commit, undefined);
});

test('partial staging detected without changing the reviewed blob', async t => {
  const { repo, git, stage, write, check } = fixture(t);
  stage('staged\n');
  const blob = git(repo, 'rev-parse', ':' + note);
  const first = await check({}, { draft });
  assert.ok(first.snapshot);
  write(repo, note, 'unstaged change\n');
  const partial = await check({ previous: first.snapshot }, { draft });
  assert.equal(partial.plan.commit, 'partial');
  assert.equal(partial.plan.comparison, 'changed');
  assert.equal(partial.draft?.commit, undefined);
  const fresh = await check({}, { draft });
  assert.equal(fresh.plan.commit, 'partial');
  assert.equal(fresh.draft?.commit, undefined);
  assert.equal(git(repo, 'rev-parse', ':' + note), blob);
});

test('index flags hiding working edits invalidate a staged review', async t => {
  const {repo, git, stage, write, check} = fixture(t);
  stage('staged\n');
  const previous = (await check({}, {draft})).snapshot;
  for (const flag of ['assume-unchanged','skip-worktree']) {
    git(repo,'update-index','--'+flag,'--',note);
    write(repo,note,'hidden '+flag+'\n');
    assert.equal(git(repo,'diff','--name-only','--',note),'');
    const out=await check({previous},{draft});
    assert.equal(out.plan.commit,'review');
    assert.equal(out.plan.comparison,'changed');
    assert.equal(out.draft.commit,undefined);
    assert.equal((await check({},{draft})).draft.commit,undefined);
    git(repo,'update-index','--no-'+flag,'--',note);
  }
});

test('nonstandard commit modes require review even with matching staged paths', async t => {
  const { stage, check } = fixture(t);
  stage('new\n');
  for (const mode of ['all', 'paths', 'amend', 'merge', 'rebase', 'squash']) {
    const out = await check({ mode, ...(mode === 'paths' ? { paths: [note] } : {}) }, { draft });
    assert.equal(out.plan.commit, 'review', mode);
    assert.equal(out.draft?.commit, undefined, mode);
  }
});

test('unresolved merge remains a blocker under ordinary staging semantics', async t => {
  const { repo, git, stage, check } = fixture(t);
  git(repo, 'switch', '-c', 'side');
  stage('side\n');
  git(repo, 'commit', '--quiet', '-m', 'side change');
  git(repo, 'switch', 'trunk');
  stage('trunk\n');
  git(repo, 'commit', '--quiet', '-m', 'trunk change');
  git(repo, 'merge', 'side');
  assert.ok(git(repo, 'ls-files', '-u', '-z'), 'fixture needs actual unresolved stages');
  const out = await check({}, { draft });
  assert.equal(out.plan.commit, 'conflict');
  assert.equal(out.engineering, 'blocked');
  assert.equal(out.draft?.commit, undefined);
});

test('ref namespaces, remote names with slashes, and unapproved remote baselines', async t => {
  const {repo,git,check}=fixture(t);
  const request={draft:{slug:'guide'}};
  for(const ref of ['feature',branch+'/sub',branch.toUpperCase()]){
    git(repo,'branch',ref);
    const out=await check({},request);
    assert.equal(out.plan.branch,'ambiguous');
    assert.equal(out.draft.branch,undefined);
    git(repo,'branch','-d',ref);
  }
  git(repo,'remote','add','team/fork','https://git.example.invalid/fork/api.git');
  git(repo,'update-ref','refs/remotes/team/fork/foreign','HEAD');
  for(const base of ['foreign','team/fork/foreign','refs/remotes/team/fork/foreign']){
    const out=await check({base},request);
    assert.notEqual(out.plan.base,'verified');
    assert.equal(out.draft.branch,undefined);
  }
  git(repo,'update-ref','refs/remotes/team/fork/'+branch,'HEAD');
  assert.equal((await check({},request)).plan.branch,'remote');
  git(repo,'update-ref','refs/remotes/upstream/release','HEAD');
  assert.equal((await check({base:'upstream/release'})).plan.base,'verified');
});

test('same-path edits outside the index and explicit path selection invalidate review',async t=>{
  const {repo,write,check}=fixture(t);
  write(repo,note,'version1\n');
  const first=await check({mode:'all'});
  write(repo,note,'version2\n');
  assert.equal((await check({mode:'all',previous:first.snapshot})).plan.comparison,'changed');
  const paths=await check({mode:'paths',paths:[note]});
  assert.equal((await check({mode:'paths',paths:['other.md'],previous:paths.snapshot})).plan.comparison,'changed');
});

test('recreating a staged deletion is partial even for ignored untracked content',async t=>{
  const {repo,git,write,check}=fixture(t);
  git(repo,'rm','--',note);
  const removed=await check({},{draft});
  assert.equal(removed.plan.commit,'staged');
  write(repo,'.git/info/exclude','/.issue-pilot.json\n/'+note+'\n');
  write(repo,note,'reappeared\n');
  const out=await check({previous:removed.snapshot},{draft});
  assert.equal(out.plan.comparison,'changed');
  assert.equal(out.plan.commit,'partial');
  assert.equal(out.draft.commit,undefined);
});
