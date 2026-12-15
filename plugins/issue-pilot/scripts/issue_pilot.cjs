'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const G = require('./git_context.cjs');
const T = require('./task_context.cjs');
const {applyPlan} = require('./git_plan.cjs');

function read(resolve, code) {
  try {
    const file = resolve();
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > 65536) throw Error(code);
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch { throw Error(code); }
}

const schema = require('../schemas/project.schema.json');
// Only the closed objects and scalar constraints in this bundled schema are supported.
function matches(value, rule) {
  if (rule.$ref === '#/$defs/key') return matches(value, schema.$defs.key);
  if ('const' in rule) return value === rule.const;
  if (rule.enum) return rule.enum.includes(value);
  if (rule.type === 'string') return typeof value === 'string' &&
    value.length >= (rule.minLength ?? 0) && (!rule.pattern || new RegExp(rule.pattern).test(value));
  return rule.type === 'object' && value !== null && typeof value === 'object' && !Array.isArray(value) &&
    rule.required.every(k => Object.hasOwn(value, k)) &&
    Object.entries(value).every(([k, v]) => Object.hasOwn(rule.properties, k) && matches(v, rule.properties[k]));
}

function binding(config, mapping, role) {
  const fields = { project:config.project, role, instance:config.tracker.instance, projectKey:config.tracker.projectKey };
  if (Object.entries(fields).some(([k,v]) => Object.hasOwn(mapping,k) && mapping[k] !== v)) return 'mismatch';
  return Object.keys(fields).every(k => Object.hasOwn(mapping,k)) ? 'matched' : 'unverified';
}

function inspect(cwd, profilePath, approval) {
  const root = G.repoRoot(cwd);
  const git = G.identity(root);
  const missing = { git, repository: { status: 'unconfigured' }, tracker: {}, design: { status: 'unknown' } };
  if (!fs.existsSync(path.join(root, '.issue-pilot.json'))) return { local: missing };
  const config = read(() => G.localFile(root, '.issue-pilot.json'), 'invalid-project-config');
  if (!matches(config, schema)) throw Error('invalid-project-config');
  if (!fs.existsSync(profilePath)) return { local: missing };
  const profile = read(() => profilePath, 'invalid-profile');
  if (profile?.schemaVersion !== 1) throw Error('invalid-profile');
  const mapping = profile.repositories?.[config.repository.id];
  const source = profile.trackers?.[config.tracker.instance];
  if ((mapping && (!Array.isArray(mapping.acceptedRemotes) || !mapping.acceptedRemotes.every(T.remoteKey))) ||
      (source && (!matches(source.connection,schema.$defs.key) || !T.baseUrl(source.expectedBaseUrl)))) {
    throw Error('invalid-profile');
  }
  const repository = { ...config.repository, ...G.remoteNames(root, mapping?.acceptedRemotes, T.remoteKey) };
  const local = { project: config.project, tracker: {}, repository, git, design: { status: 'unknown' } };
  if (repository.status === 'matched') {
    repository.binding = binding(config,mapping,config.repository.role);
    if (repository.binding === 'mismatch') return { local, config };
    local.tracker = { ...config.tracker, connection: source?.connection ?? null, base: T.baseUrl(source?.expectedBaseUrl) };
    try { git.changes = G.changes(root); }
    catch (error) {
      git.limited = true;
      git.reason = ['filter-configured','missing-blob','submodule-review-needed'].includes(error.message)
        ? error.message : 'git-evidence-incomplete';
    }
    const design = config.design && profile.repositories?.[config.design.repository];
    local.design = design && binding(config,design,'design') === 'mismatch'
      ? {status:'mismatch'} : G.designEvidence(config.design,design,approval,T.remoteKey);
    // Only the matched repository's private mapping may vouch for equivalent URLs.
    return { root, local, config, aliases:mapping.acceptedRemotes.map(T.remoteKey) };
  }
  return { local, config };
}

function run(cwd, profile, input) {
  const { root, local, config, aliases } = inspect(cwd, profile, input?.approval);
  if (!input) return local;
  const result = T.evaluate(local, input, aliases);
  if (input.draft) result.draft = T.draft(input, config, result,
    name => G.git(cwd, ['check-ref-format','--branch',name], [1,128]) === name);
  if (input.plan || input.draft) applyPlan(root,input,result);
  return result;
}

if (require.main === module) {
  try {
    const [mode, ...rest] = process.argv.slice(2);
    if (!['inspect','check'].includes(mode) || rest.length) throw Error('usage');
    const data = mode === 'check' ? fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '') : null;
    if (data !== null && (!data || data.length > 262144)) throw Error('input-size');
    const input = data === null ? null : JSON.parse(data);
    if (data !== null && (!input || typeof input !== 'object' || Array.isArray(input))) throw Error('input');
    const profile = path.join(os.homedir(), '.config', 'issue-pilot', 'config.json');
    console.log(JSON.stringify(run(process.cwd(), profile, input)));
  } catch (failure) {
    // Do not print configuration, git error streams, input or remote credentials.
    const codes = ['invalid-project-config','invalid-profile','not-a-repository','git-unavailable',
      'git-evidence-incomplete','head-unreadable'];
    const error = codes.includes(failure.message) ? failure.message : 'invalid-input';
    console.log(JSON.stringify({ decision: 'unknown', error }));
    process.exitCode = 2;
  }
}

module.exports = { run };
