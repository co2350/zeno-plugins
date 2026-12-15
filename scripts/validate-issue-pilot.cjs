'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const market = path.join(__dirname, '..');
const root = path.join(market, 'plugins/issue-pilot');
const args = process.argv.slice(2);
assert.ok(!args.length || (args.length === 1 && args[0] === '--write'), 'expected [--write]');
const read = file => fs.readFileSync(path.join(root, file));
const json = file => JSON.parse(read(file));
const manifest = json('plugin.json');
const { name, version, description, author, license } = manifest;
assert.equal(name, 'issue-pilot');
assert.match(version, /^\d+\.\d+\.\d+(?:-rc\.\d+)?$/);
const ui = manifest.extensions['com.openai'].interface;
assert.deepEqual(Object.keys(manifest).sort(),
  ['$schema','author','description','extensions','keywords','license','name','version']);
assert.deepEqual(manifest.extensions, {'com.openai':{interface:ui}});
assert.deepEqual(json('.codex-plugin/plugin.json'), {name,version,description,author,license,interface:ui});
assert.deepEqual(ui.capabilities,['Read']);
const catalog = JSON.parse(fs.readFileSync(path.join(market,'.agents/plugins/marketplace.json')));
assert.equal(catalog.name, 'zeno-plugins');
assert.deepEqual(catalog.plugins.filter(p => p.name === name), [
  {name,source:{source:'local',path:'./plugins/issue-pilot'},
    policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'},category:'Developer Tools'}
]);

const expected = [
  '.codex-plugin/plugin.json','LICENSE','NOTICE','README.en.md','README.md','UPGRADING.md',
  'assets/icon.svg','plugin.json','references/git-workflow.md','references/project-configuration.md',
  'references/youtrack.md','schemas/project.schema.json','scripts/git_context.cjs',
  'scripts/issue_pilot.cjs','scripts/task_context.cjs','scripts/git_plan.cjs','skills/issue-pilot/SKILL.md',
  'skills/issue-pilot/agents/openai.yaml'
];
function list(dir = '') {
  return fs.readdirSync(path.join(root, dir),{withFileTypes:true}).flatMap(entry => {
    const file = path.posix.join(dir,entry.name);
    assert.ok(entry.isFile() || entry.isDirectory(), 'unexpected link ' + file);
    return entry.isDirectory() ? list(file) : [file];
  });
}
assert.deepEqual(list().filter(f => f !== 'SOURCE.json').sort(), expected.sort());
const files = {};
for (const file of expected) {
  const data = read(file);
  assert.ok(data.length, file);
  files[file] = createHash('sha256').update(data).digest('hex');
  if (!file.endsWith('.md')) continue;
  const body = data.toString();
  for (const [, ref] of body.matchAll(/\]\(([^)]+)\)/g)) {
    assert.ok(expected.includes(path.posix.join(path.posix.dirname(file),ref)), file + ' link ' + ref);
  }
  for (const [, sample] of body.matchAll(/\x60{3}json\r?\n([\s\S]*?)\x60{3}/g)) JSON.parse(sample);
}
const source = {name,version,files_sha256:files};
if (args[0] === '--write') fs.writeFileSync(path.join(root,'SOURCE.json'),JSON.stringify(source,null,2) + '\n');
assert.deepEqual(json('SOURCE.json'),source);
console.log(name,version,'catalog, manifests, examples, links and',expected.length,'file hashes OK');
