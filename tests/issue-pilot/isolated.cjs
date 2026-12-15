'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash, randomUUID } = require('node:crypto');

// Include the index, refs, objects, untracked files and private configuration.
// Ignore access times. Refuse cleanup if a link or unowned change appears.
function fingerprint(home, allowedLink) {
  const hash = createHash('sha256');
  function visit(dir) {
    for (const name of fs.readdirSync(dir).sort()) {
      const file = path.join(dir, name);
      const stat = fs.lstatSync(file);
      // Only the deliberate in-fixture design junction is permitted. Never follow it.
      if (stat.isSymbolicLink()) {
        assert.ok(allowedLink && file === path.join(home, allowedLink));
        assert.equal(fs.realpathSync.native(file), path.join(home, '.config'));
        hash.update(JSON.stringify([file, fs.readlinkSync(file), stat.mtimeMs]));
        continue;
      }
      assert.ok(stat.isDirectory() || stat.isFile(), 'unexpected link or special file');
      hash.update(JSON.stringify([path.relative(home, file), stat.mode, stat.size, stat.mtimeMs]));
      if (stat.isDirectory()) visit(file);
      else hash.update(fs.readFileSync(file));
    }
  }
  visit(home);
  return hash.digest('hex');
}

function isolated(t, prefix, allowedLink = null) {
  const temp = fs.realpathSync.native(os.tmpdir());
  const home = fs.mkdtempSync(path.join(temp, prefix));
  const marker = path.join(home, '.fixture');
  const owner = randomUUID();
  fs.writeFileSync(marker, owner, { flag: 'wx' });
  let stamp = fingerprint(home, allowedLink);
  function verify() {
    assert.equal(fs.realpathSync.native(home), home);
    assert.equal(path.dirname(home), temp);
    assert.equal(fingerprint(home, allowedLink), stamp, 'unexpected change to the isolated fixture');
    assert.equal(fs.readFileSync(marker, 'utf8'), owner);
  }
  t.after(() => {
    verify();
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 3 });
  });
  function mutate(action) {
    verify();
    try { return action(); }
    finally { stamp = fingerprint(home, allowedLink); }
  }
  return { home, verify, mutate };
}

module.exports = { isolated };
