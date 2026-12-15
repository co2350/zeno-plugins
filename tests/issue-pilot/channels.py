"""Build and verify isolated local Gitea/GitHub candidates. 本地双源验证，不发布。"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

TEAM = Path(__file__).resolve().parents[2]
EXISTING = ("handoff-bridge", "logic-sync", "review-toolkit")
CATALOG = ".agents/plugins/marketplace.json"
SYNC = "scripts/sync-codex-manifests.cjs"
VALIDATOR = "scripts/validate-issue-pilot.cjs"
PILOT = "plugins/issue-pilot/"
SHARED = {CATALOG, SYNC, ".gitattributes", "README.md", "UPGRADING.md"}
BASE_FILES = SHARED | {"LICENSE", "NOTICE"}
TESTS = {"tests/issue-pilot/" + name for name in (
    "README.md", "decisions.test.cjs", "preflight.test.cjs", "git-planning.test.cjs",
    "channels.py", "discovery.py", "isolated.cjs", "fixture_mcp.py", "migration.py"
)}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def git(root, *args, data=None):
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith("GIT_")}
    return subprocess.run(
        ["git", "--no-optional-locks", "--no-lazy-fetch", "--no-replace-objects",
         "-c", "core.fsmonitor=false", *args], cwd=root, input=data, env=env,
        capture_output=True, check=True, timeout=30).stdout


def checked_path(root, name):
    parts = name.split("/")
    require(not any(s.lower() in ("", ".", "..", ".git") for s in parts)
            and ":" not in name and "\\" not in name, "invalid relative path")
    file = root.joinpath(*parts)
    require(file.resolve() == file and file.is_file(), "missing or redirected source: " + name)
    return file


def baseline(root):
    # Read actual Git blobs. Checkout-only newline conversions must not mask runtime drift.
    rev, tree = git(root, "rev-parse", "HEAD", "HEAD^{tree}").decode().splitlines()
    objects = {}
    for row in git(root, "ls-tree", "-r", "-z", tree).split(b"\0")[:-1]:
        meta, name = row.decode().split("\t", 1)
        mode, kind, oid = meta.split()
        require((mode, kind) == ("100644", "blob"), "unexpected Git entry: " + name)
        require(name in BASE_FILES or name.startswith(tuple("plugins/" + p + "/" for p in EXISTING)),
                "unreviewed baseline path: " + name)
        objects[name] = oid
    require(BASE_FILES.issubset(objects), "incomplete marketplace baseline")
    rows = git(root, "cat-file", "--batch", data="".join(x + "\n" for x in objects.values()).encode())
    files = {}
    pos = 0
    for path, oid in objects.items():
        end = rows.index(b"\n", pos)
        actual, kind, size = rows[pos:end].decode().split()
        require((actual, kind) == (oid, "blob"), "invalid base object: " + path)
        pos = end + 1 + int(size)
        files[path] = rows[end + 1:pos]
        pos += 1
    require(pos == len(rows), "incomplete Git inventory")
    return (rev, tree), files


def verify_channels(team, public):
    require(team.keys() == public.keys(), "different channel inventories")
    allowed = {"README.md", "UPGRADING.md"}
    for plugin in EXISTING:
        allowed.update("plugins/" + plugin + "/" + file for file in
                       ("README.md", "README.en.md", "UPGRADING.md", "NOTICE", "SOURCE.json"))
    for name, left in team.items():
        right = public[name]
        if name in allowed:
            continue
        if name in (".gitattributes", "LICENSE"):
            left, right = (v.replace(b"\r\n", b"\n") for v in (left, right))
        elif name.endswith("/plugin.json"):
            left, right = json.loads(left), json.loads(right)
            require("email" not in right["author"], "private author email in public manifest")
            if name.split("/")[1] in EXISTING:
                left["author"].pop("email", None)
        require(left == right, "unexpected channel delta: " + name)


def verify_hashes(files):
    counts = {}
    for plugin in (*EXISTING, "issue-pilot"):
        root = "plugins/" + plugin + "/"
        src = json.loads(files[root + "SOURCE.json"])
        manifest = json.loads(files[root + ".codex-plugin/plugin.json"])
        require(manifest["name"] == plugin and src["version"] == manifest["version"],
                "inconsistent package version: " + plugin)
        if plugin == "handoff-bridge":
            groups = [("", src["package_sha256"])]
            groups.extend(("skills/" + skill + "/", info["files"])
                          for skill, info in src["skills"].items())
        elif plugin == "logic-sync":
            groups = [("", src["runtimeByteExact"])]
        elif plugin == "review-toolkit":
            groups = [("", src["files_sha256"]), ("", src["runtime_sha256"])]
        else:
            groups = [("", src["files_sha256"])]
        totals = []
        for prefix, hashes in groups:
            require(hashes, "empty source group: " + root + prefix)
            for name, expected in hashes.items():
                key = root + prefix + name
                require(sha256(files[key]).hexdigest() == expected, "SOURCE mismatch: " + key)
            totals.append(len(hashes))
        counts[plugin] = totals
    return counts


def public_docs(team, original, public):
    # Transfer the candidate entry, version row and two heading prefixes. Never transfer
    # full internal release notes, installation URLs or historical instructions.
    readme = team["README.md"].decode()
    entries = [line for line in readme.splitlines() if line.startswith("- [Issue Pilot]")]
    require(len(entries) == 1, "unexpected Issue Pilot entry")

    rows = [line for line in readme.splitlines() if line.startswith("| issue-pilot |")]
    version = json.loads(team[PILOT + "plugin.json"])["version"]
    require(len(rows) == 1 and rows[0].startswith(f"| issue-pilot | {version} |"),
            "unexpected Issue Pilot version row")

    def update(data):
        text = data.decode().replace("\r\n", "\n")
        marker = "## 使用边界 / Limits"
        anchors = [line for line in text.splitlines() if line.startswith("| logic-sync |")]
        require(len(anchors) == 1 and "| issue-pilot |" not in text, "unexpected package table")
        changes = {
            anchors[0]: anchors[0] + "\n" + rows[0],
            marker: entries[0] + "\n\n" + marker,
            "- 推荐三个安装单元：": "- 市场包含三个现有安装单元和独立的 Issue Pilot 候选。",
            "  Three recommended install units:": "  The catalog includes three existing plugins and an independent Issue Pilot candidate."
        }
        for old, new in changes.items():
            require(text.count(old) == 1, "unexpected README structure")
            text = text.replace(old, new)
        return text.replace("\n", "\r\n" if b"\r\n" in data else "\n").encode()

    require(update(original["README.md"]) == team["README.md"], "unreviewed README changes")
    public["README.md"] = update(public["README.md"])
    previous = original["UPGRADING.md"]
    notes = team["UPGRADING.md"]
    prefix = notes[:-len(previous)].replace(b"\r\n", b"\n")
    require(notes.endswith(previous) and prefix.startswith(b"# Issue Pilot ") and
            prefix.count(b"\n") == 6, "unreviewed upgrade notes")
    public["UPGRADING.md"] = prefix + public["UPGRADING.md"]


def candidates(public_root):
    public_root = public_root.resolve(strict=True)
    team_base, original = baseline(TEAM)
    github_base, public = baseline(public_root)
    require(team_base[0] != github_base[0] and team_base[1] != github_base[1],
            "expected independent base revisions and trees")
    verify_channels(original, public)
    # Channel-specific metadata comes from the clean public baseline. Ignore
    # unrelated working files and refuse any changes to pre-existing plugins.
    for root, snapshot in ((TEAM, original), (public_root, public)):
        for name, data in snapshot.items():
            if name.startswith("plugins/"):
                require(checked_path(root, name).read_bytes() == data, "changed plugin: " + name)

    source = json.loads(checked_path(TEAM, PILOT + "SOURCE.json").read_bytes())
    additions = {PILOT + name for name in source["files_sha256"]} | {PILOT + "SOURCE.json", VALIDATOR} | TESTS
    require(additions.isdisjoint(original), "expected a pre-Issue Pilot baseline")
    team = original.copy()
    for name in SHARED | additions:
        team[name] = checked_path(TEAM, name).read_bytes()
    before, after = (json.loads(snapshot[CATALOG]) for snapshot in (original, team))
    require([p["name"] for p in before["plugins"]] == list(EXISTING) and
            after["plugins"].pop()["name"] == "issue-pilot" and before == after, "catalog drift")
    for name in additions | {CATALOG, SYNC, ".gitattributes"}:
        public[name] = team[name]
    public_docs(team, original, public)
    verify_channels(team, public)
    for files in (team, public):
        verify_hashes(files)
    return (team_base, team), (github_base, public)


def write_new(destination, files):
    # Never overlay or clean an existing directory.
    destination.mkdir()
    for name, data in files.items():
        path = destination / name
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as stream:
            stream.write(data)


def materialize(public_root: Path, destination: Path):
    """Prepare a fresh, untracked public candidate. The caller owns its temporary root."""
    _, (_, public) = candidates(public_root)
    write_new(destination, public)
    return destination


def fingerprint(root):
    entries = {}
    for file in root.rglob("*"):
        require(file.resolve() == file and not file.is_symlink(), "unexpected linked output")
        stat = file.stat()
        digest = None if file.is_dir() else sha256(file.read_bytes()).hexdigest()
        entries[file.relative_to(root).as_posix()] = (digest, stat.st_mtime_ns, stat.st_ino)
    return entries


def validate(root, args):
    commands = [
        ["node", SYNC],
        ["node", VALIDATOR],
        ["node", "plugins/review-toolkit/scripts/validate.cjs", "--yaml-module", args.yaml_module],
        ["pwsh", "-NoProfile", "-NonInteractive", "-File",
         "plugins/handoff-bridge/skills/handoff-review/scripts/validate.ps1",
         "-PythonExecutable", args.python_yaml],
    ]
    for cmd in commands:
        subprocess.run(cmd, cwd=root, env=dict(os.environ, PYTHONDONTWRITEBYTECODE="1"),
                       check=True, timeout=90)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for flag in ("--public-root", "--yaml-module", "--python-yaml"):
        parser.add_argument(flag, type=lambda p: Path(p).resolve(strict=True), required=True)
    args = parser.parse_args()
    channels = candidates(args.public_root)
    parent = Path(tempfile.gettempdir()).resolve()
    home = Path(tempfile.mkdtemp(prefix="issue-pilot-channels-", dir=parent))
    identity = home.stat()
    for name, (_, files) in zip(("gitea", "github"), channels):
        write_new(home / name, files)
    stamp = fingerprint(home)
    try:
        for name, ((commit, tree), files) in zip(("gitea", "github"), channels):
            checks = verify_hashes(files)
            digests = {path: sha256(data).hexdigest() for path, data in files.items()}
            digest = sha256(json.dumps(digests, sort_keys=True).encode()).hexdigest()
            print(name, "base", commit, "tree", tree, "candidate files", len(files),
                  "inventory SHA256", digest, "verified", checks, flush=True)
            validate(home / name, args)
    finally:
        require(home.resolve() == home and home.parent == parent
                and os.path.samestat(home.stat(), identity) and fingerprint(home) == stamp,
                "candidate drift: preserving " + str(home))
        shutil.rmtree(home)


if __name__ == "__main__":
    main()
