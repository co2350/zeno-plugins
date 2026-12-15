// Keep the older Codex reader's package metadata in sync with plugin.json.
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== '--write')) {
  throw new Error('Usage: node scripts/sync-codex-manifests.cjs [--write]');
}

for (const name of ['review-toolkit', 'handoff-bridge', 'issue-pilot']) {
  const root = path.join(__dirname, '..', 'plugins', name);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
  const { version, description, author, license } = manifest;
  if (manifest.name !== name || !version || !manifest.extensions?.['com.openai']?.interface) {
    throw new Error(name + ': invalid source manifest');
  }
  const expected = JSON.stringify({
    name, version, description, author, license, interface: manifest.extensions['com.openai'].interface
  }, null, 2) + '\n';
  const dir = path.join(root, '.codex-plugin');
  const dest = path.join(dir, 'plugin.json');
  if (args[0] === '--write') {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dest, expected);
  } else if (!fs.existsSync(dest) || fs.readFileSync(dest, 'utf8').replace(/\r\n/g, '\n') !== expected) {
    throw new Error(name + ': compatibility manifest is stale; regenerate with --write');
  }
  console.log(name + ' ' + version);
}
