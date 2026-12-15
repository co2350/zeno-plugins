'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const MAX = 2 * 1024 * 1024;

// No shell, inherited repository overrides, credential prompts or lazy object downloads.
// This is a local probe for trusted Git installations, not a sandbox for hostile repositories.
function git(cwd, args, missing = [], input, digest = false) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^git_/i.test(key)));
  const r = spawnSync('git', [
    '--no-lazy-fetch', '--no-optional-locks', '--no-replace-objects', '--no-pager',
    '-c', 'core.fsmonitor=false', '-c', 'core.untrackedCache=false',
    '-c', 'core.hooksPath=' + (process.platform === 'win32' ? 'NUL' : '/dev/null'),
    '-c', 'submodule.recurse=false', ...args
  ], { cwd, env: { ...env, LC_ALL:'C', GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1', GIT_LITERAL_PATHSPECS: '1' },
    input, windowsHide: true, timeout: 6000, maxBuffer: MAX });
  if (r.error || r.signal) throw Error('git-unavailable');
  if (missing.includes(r.status)) return null;
  if (r.status === 128 && args[0] === 'rev-parse' && args[1] === '--show-toplevel' &&
      /^fatal: not a git repository\b/i.test(r.stderr.toString('utf8'))) throw Error('not-a-repository');
  if (r.status !== 0) throw Error('git-evidence-incomplete');
  if (digest) return createHash('sha256').update(r.stdout).digest('hex');
  return new TextDecoder('utf-8',{fatal:true}).decode(r.stdout).replace(/\r?\n$/, '');
}

function localFile(root, relative) {
  if (!relative || /[:\\\x00-\x1f]/.test(relative) ||
      relative.split('/').some(p => !p || ['.', '..', '.git'].includes(p.toLowerCase()))) {
    throw Error('invalid-relative-path');
  }
  const file = path.join(root, relative);
  const rel = path.relative(root, fs.realpathSync.native(file));
  if (!rel || rel.startsWith('..' + path.sep) || rel === '..' || path.isAbsolute(rel)) throw Error('outside-root');
  if (!fs.statSync(file).isFile()) throw Error('not-a-file');
  return file;
}

function repoRoot(cwd) {
  return fs.realpathSync.native(git(cwd, ['rev-parse', '--show-toplevel']));
}

function identity(root) {
  const dirs = git(root,['rev-parse','--path-format=absolute','--git-common-dir','--git-dir']).split('\n');
  if (dirs.length !== 2 || dirs.some(d=>!path.isAbsolute(d))) throw Error('git-evidence-incomplete');
  const branch = git(root, ['symbolic-ref', '--quiet', 'HEAD'], [1])?.replace(/^refs\/heads\//,'') ?? null;
  const head = git(root, ['rev-parse', '--verify', '--quiet', 'HEAD^{commit}'], [1]);
  if (!head && (!branch || git(root, ['show-ref', '--verify', '--quiet', 'refs/heads/' + branch], [1]) !== null)) {
    throw Error('head-unreadable');
  }
  return {
    worktree: createHash('sha256').update(JSON.stringify(dirs)).digest('hex'),
    state: head ? (branch ? 'branch' : 'detached') : 'unborn', branch, head
  };
}

// git remote get-url is local and expands insteadOf. Never return raw URLs.
function remoteNames(root, expected, normalize) {
  if (!Array.isArray(expected) || !expected.length) return { status: 'unconfigured' };
  const keys = expected.map(normalize);
  if (keys.some(k => !k)) return { status: 'unknown' };
  const names = git(root, ['remote']).split('\n').filter(Boolean);
  const matches = [];
  let incomplete = false;
  for (const name of names) {
    if (!/^[a-z0-9][a-z0-9._/-]*$/i.test(name)) return { status: 'unknown' };
    const read = push => git(root, ['remote', 'get-url', '--all', ...push, name]).split('\n').map(normalize);
    const fetch = read([]);
    if (fetch.length !== 1 || !fetch[0]) incomplete = true;
    if (fetch.length === 1 && fetch[0] && keys.includes(fetch[0])) {
      const push = read(['--push']);
      matches.push({ name, key: fetch[0], pushSame: push.length === 1 && push[0] === fetch[0] });
    }
  }
  if (matches.length === 1) return { status: 'matched', ...matches[0] };
  return { status: matches.length ? 'ambiguous' : !names.length || incomplete ? 'unknown' : 'mismatch' };
}

function changes(root) {
  // A clean filter can be invoked even by status. Skip worktree inspection in this case.
  if (git(root, ['config', '--name-only', '--get-regexp', '^filter\\..*\\.(clean|process)$'], [1]) !== null) {
    throw Error('filter-configured');
  }
  const status = git(root, ['status', '--porcelain=v1', '-z', '--no-renames', '--ignore-submodules=all', '--untracked-files=normal']);
  const raw = git(root, ['diff', '--cached', '--no-ext-diff', '--no-textconv', '--no-renames',
    '--ignore-submodules=none', '--raw', '--no-abbrev', '-z', '--']).split('\0');
  const staged = [], reappeared = [], objects = new Set();
  let unmerged = false;
  for (let i = 0; i < raw.length - 1; i += 2) {
    const [oldMode, newMode, from, to, state] = raw[i].split(' ');
    if (oldMode === ':160000' || newMode === '160000') throw Error('submodule-review-needed');
    if (state === 'U') unmerged = true;
    staged.push(raw[i + 1]);
    if (state === 'D' && fs.lstatSync(path.join(root,raw[i+1]),{throwIfNoEntry:false})) {
      reappeared.push(raw[i+1]);
    }
    for (const oid of [from, to]) if (!/^0+$/.test(oid)) objects.add(oid);
  }
  if (objects.size) {
    const types = git(root, ['cat-file', '--batch-check=%(objecttype)'], [], [...objects].join('\n') + '\n').split('\n');
    if (types.length !== objects.size || types.some(t => t !== 'blob')) throw Error('missing-blob');
  }
  const unstaged = status.split('\0').filter(row => row && ![' ', '?'].includes(row[1])).map(row => row.slice(3));
  const stagedSet = new Set(staged);
  // A clean porcelain Y column does not prove that Git examined the working
  // copy. Bound argv on Windows and require manual review of oversized sets.
  const hidden = staged.length > 0 && (staged.join('\0').length > 12000 ||
    git(root,['ls-files','-v','-z','--',...staged]).split('\0')
      .some(row=>/^[a-zS] /.test(row) && stagedSet.has(row.slice(2))));
  const partial = [...new Set([...reappeared,...unstaged.filter(file => stagedSet.has(file))])];
  const index = createHash('sha256').update(raw.join('\0')).digest('hex');
  return { dirty: !!status, staged, unmerged, partial, unstaged, hidden, index };
}

function designEvidence(config, mapping, approval, normalize) {
  if (!config) return { status: 'not-declared' };
  const entry = config.entry;
  const evidence = { repository: config.repository, entry, status: 'unavailable' };
  if (typeof mapping?.path !== 'string' || !path.isAbsolute(mapping.path) || /^[\\/]{2}/.test(mapping.path)) return evidence;
  try {
    const root = repoRoot(mapping.path);
    if (root !== fs.realpathSync.native(mapping.path)) return evidence;
    const remote = remoteNames(root, mapping.acceptedRemotes, normalize);
    if (remote.status !== 'matched') return { ...evidence, status: remote.status };
    const file = localFile(root, entry);
    if (repoRoot(path.dirname(file)) !== root) return evidence;
    const { head } = identity(root);
    evidence.head = head;
    const tracked = git(root, ['ls-files', '-z', '--', entry]);
    if (!tracked || !head) return { ...evidence, status: tracked ? 'unborn' : 'untracked' };
    if (tracked !== entry + '\0') return { ...evidence, status: 'conflict' };
    if (changes(root).unmerged) return { ...evidence, status: 'conflict' };
    // Compare the actual entry to a fixed, approved commit, never to a floating tag.
    const sha = approval?.sha;
    if (approval?.error != null || typeof sha !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(sha) ||
        !approval.source?.trim() || !approval.section?.trim() ||
        approval.repository !== config.repository || approval.entry !== entry) {
      return { ...evidence, status: 'approval-missing' };
    }
    if (git(root, ['rev-parse', '--verify', sha + '^{commit}']) !== sha) return evidence;
    const tree = git(root, ['ls-tree', '-z', sha, '--', entry]);
    if (!/^100(644|755) blob /.test(tree)) return evidence;
    const oid = tree.split(' ')[2].split('\t')[0];
    if (git(root, ['cat-file', '-t', oid]) !== 'blob') return evidence;
    const current = git(root, ['hash-object', '--no-filters', '--', file]);
    const dirty = git(root, ['status', '--porcelain=v1', '-z', '--ignore-submodules=all', '--', entry]);
    return { ...evidence, sha, section: approval.section, source: approval.source,
      status: dirty || current !== oid ? 'verify-version' : 'matched' };
  } catch { return evidence; }
}

module.exports = { git, localFile, repoRoot, identity, remoteNames, changes, designEvidence };
