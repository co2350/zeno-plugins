// Read-only package structure validation. Requires an existing `yaml` parser;
// pass --yaml-module PATH when it is not resolvable locally. Installs nothing.
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
function option(name) { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; }
const yaml = require(option('--yaml-module') || 'yaml');
const root = path.resolve(__dirname, '..');
const allowed = new Set(['review-pass', 'code-quality-pass', 'scorecard', 'change-impact', 'test-value-review']);
const requested = option('--skills');
const selected = requested ? requested.split(',') : [...allowed];
function assert(condition, message) { if (!condition) throw new Error(message); }
function parse(text, file) {
  const doc = yaml.parseDocument(text, { uniqueKeys: true });
  assert(doc.errors.length === 0, file + ': ' + doc.errors.map(e => e.message).join('; '));
  const value = doc.toJS({ maxAliasCount: 20 });
  assert(value && typeof value === 'object' && !Array.isArray(value), file + ': mapping required');
  return value;
}
for (const name of selected) {
  assert(allowed.has(name), 'Unknown skill');
  const dir = path.join(root, 'skills', name);
  const file = path.join(dir, 'SKILL.md');
  const text = fs.readFileSync(file, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  assert(match, name + ': frontmatter missing');
  const metadata = parse(match[1], file);
  assert(metadata.name === name, name + ': name mismatch');
  assert(typeof metadata.description === 'string' && metadata.description.length > 0 && metadata.description.length <= 1024, name + ': description invalid');
  const agentFile = path.join(dir, 'agents', 'openai.yaml');
  const agent = parse(fs.readFileSync(agentFile, 'utf8'), agentFile);
  assert(typeof agent.interface?.display_name === 'string', name + ': display name missing');
  assert(typeof agent.interface?.short_description === 'string', name + ': short description missing');
  assert(agent.policy?.allow_implicit_invocation === true, name + ': implicit invocation metadata missing');
}
// All local Markdown reference targets must remain inside the package and exist.
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    assert(!entry.isSymbolicLink(), 'Symlinks are not package resources');
    if (entry.isDirectory()) walk(file);
    else if (entry.name.endsWith('.md')) {
      const text = fs.readFileSync(file, 'utf8');
      for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
        const href = match[1];
        if (/^(?:https?:|mailto:|#)/.test(href)) continue;
        const target = path.resolve(path.dirname(file), href.split('#')[0]);
        const rel = path.relative(root, target);
        assert(rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel), 'Reference escapes package');
        assert(fs.existsSync(target), 'Missing reference: ' + href);
      }
    }
  }
}
walk(root);
// Verify the distributed method and supporting resources against the release manifest.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'SOURCE.json'), 'utf8'));
assert(manifest.version === JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8')).version, 'Release version mismatch');
const crypto = require('node:crypto');
for (const [file, expected] of Object.entries(manifest.files_sha256)) {
  const bytes = fs.readFileSync(path.join(root, file));
  assert(crypto.createHash('sha256').update(bytes).digest('hex') === expected, 'Release fingerprint mismatch: ' + file);
}
console.log(JSON.stringify({ status: 'PASS', skills: selected, yaml: 'full parser', limits: 'Structure only; not behavior, discovery, packaging or live activation proof' }));
