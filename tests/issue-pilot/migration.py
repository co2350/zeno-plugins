"""Exercise two separate CLI installations and personal mappings on one machine."""
import argparse
from contextlib import contextmanager
import json
import os
from pathlib import Path
import stat
import subprocess

from discovery import OTHERS, example, fingerprint, isolated, probe


def seed(repo, remote, entry, contents, env):
    """Identical local histories make a reused SHA insufficient to identify a checkout."""
    repo.mkdir(parents=True)
    fixed = "2001-01-01T00:00:00Z"

    def git(*args):
        return subprocess.run(
            ["git", "-c", "user.name=Fixture", "-c", "user.email=test@example.invalid",
             "-c", "core.autocrlf=false", *args], cwd=repo, check=True, capture_output=True,
            env={**env, "GIT_AUTHOR_DATE": fixed, "GIT_COMMITTER_DATE": fixed},
            timeout=20, text=True).stdout.strip()

    git("init", "--quiet", "--template=", "--initial-branch=trunk")
    git("remote", "add", "origin", remote)
    (repo / entry).parent.mkdir(parents=True, exist_ok=True)
    (repo / entry).write_bytes(contents)
    try:
        git("add", "--", entry)
        git("commit", "--quiet", "-m", "Synthetic migration baseline")
    finally:
        # Windows Git creates read-only loose objects. Only normalize our own new files,
        # before taking the first fingerprint. Never change shared objects or links.
        if os.name == "nt":
            for obj in (repo / ".git/objects").glob("[0-9a-f][0-9a-f]/*"):
                info = obj.lstat()
                assert obj.resolve() == obj and stat.S_ISREG(info.st_mode) and info.st_nlink == 1
                assert len(obj.name) in (38, 62) and all(c in "0123456789abcdef" for c in obj.name)
                obj.chmod(stat.S_IWRITE)
    return git("rev-parse", "HEAD")


class Device:
    def __init__(self, base, cli, label, public):
        self.base = base
        self.package, self.opts = probe(base, cli, OTHERS, public=public, device=label)
        self.connection = "fixture-" + label
        self.profile = base / ".config/issue-pilot/config.json"
        personal = json.loads(self.profile.read_bytes())
        assert personal["trackers"]["team"]["connection"] == self.connection
        self.web = self.opts["cwd"]
        self.api = base / "repositories" / label / "应用 后端"
        self.design = base / "repositories" / "design" / label
        project = example(self.package, "project-configuration.md")
        mappings = example(self.package, "project-configuration.md", 1)["repositories"]
        assert project["design"]["entry"] == "requirements/README.md"
        self.entry = self.design / project["design"]["entry"]
        self.api_sha = seed(self.api, mappings["api"]["acceptedRemotes"][0], ".issue-pilot.json",
                            json.dumps(project, sort_keys=True).encode(), self.opts["env"])
        self.design_sha = seed(self.design, mappings["book"]["acceptedRemotes"][0],
                               project["design"]["entry"], b"Approved requirement A\n", self.opts["env"])
        # The frontend profile alone must not bind the newly arrived backend.
        initial = self.run(self.api)
        assert initial["repository"]["status"] == "unconfigured" and not initial["tracker"]
        mappings["book"]["path"] = str(self.design)
        personal["repositories"].update(mappings)
        self.profile.write_bytes(json.dumps(personal).encode())
        for repo, role in [(self.api, "backend"), (self.web, "frontend")]:
            info = self.run(repo)
            assert info["repository"]["role"] == role and info["repository"]["binding"] == "matched"
            assert info["tracker"]["connection"] == self.connection
        methods = (base / "methods").read_text(encoding="ascii").splitlines()
        assert sorted(m for m in methods if m != "tools/list") == [
            "get_issue", "get_issue", "get_issue_fields_schema", "search_issues", "search_issues"]

    def run(self, repo, data=None):
        paths = [self.base / name for name in ("repositories", "workspace", ".config")]
        before = [fingerprint(p) for p in paths]
        mode = "inspect" if data is None else "check"
        result = subprocess.run(["node", str(self.package / "scripts/issue_pilot.cjs"), mode],
                                input=json.dumps(data), timeout=40, capture_output=True,
                                check=True, **{**self.opts, "cwd": repo})
        assert [fingerprint(p) for p in paths] == before
        assert not result.stderr
        return json.loads(result.stdout)

    def check(self, previous=None, connection=None):
        data = example(self.package, "youtrack.md")
        plan = {"base": "trunk", "branch": "feature/EDU-17-guide"}
        if previous:
            plan["previous"] = previous
        data.update(connection=connection or self.connection, designRequired=True, plan=plan,
                    approval={"repository": "book", "entry": self.entry.relative_to(self.design).as_posix(),
                              "sha": self.design_sha, "section": "A", "source": "synthetic review"})
        result = self.run(self.api, data)
        assert result["authorization"] == "read-only"
        return result


@contextmanager
def installation(cli, label, public=None):
    with isolated() as (base, seal):
        try:
            device = Device(base, cli, label, public)
        finally:
            seal()
        yield device, seal


def migrate(first, second, public):
    with installation(first, "alpha") as (a, _):
        original = fingerprint(a.base)
        with installation(second, "beta", public) as (b, seal_b):
            before = fingerprint(b.base)
            assert a.base != b.base and a.package != b.package and a.design != b.design
            assert a.connection != b.connection
            assert a.api_sha == b.api_sha and a.design_sha == b.design_sha
            for left, right in [(a.web, b.web), (a.api, b.api)]:
                assert (left / ".issue-pilot.json").read_bytes() == (right / ".issue-pilot.json").read_bytes()
            old = a.check()
            assert old["decision"] == "technically-ready" and old["local"]["design"]["status"] == "matched"
            assert old["plan"]["comparison"] == "initial" and old["snapshot"]
            stale = b.check(connection=a.connection)
            assert stale["decision"] == "blocked" and "connection-mismatch" in stale["reasons"]
            new = b.check(old["snapshot"])
            assert new["decision"] == "technically-ready" and new["local"]["design"]["status"] == "matched"
            assert new["plan"]["comparison"] == "changed" and new["snapshot"] != old["snapshot"]
            assert old["local"]["git"]["worktree"] != new["local"]["git"]["worktree"]
            assert b.check(new["snapshot"])["plan"]["comparison"] == "same"
            assert fingerprint(a.base) == original and fingerprint(b.base) == before
            assert b.entry.resolve() == b.entry and b.entry.stat().st_nlink == 1
            b.entry.write_bytes(b"Unapproved change only on B\n")
            seal_b()
            changed = b.check()
            assert changed["local"]["design"]["status"] == "verify-version"
            assert changed["decision"] != "technically-ready"
        assert not b.base.exists() and fingerprint(a.base) == original
        restored = a.check(old["snapshot"])
        assert restored["decision"] == "technically-ready" and restored["plan"]["comparison"] == "same"
        assert restored["local"]["design"]["status"] == "matched"
    assert not a.base.exists()
    print("two CLI homes: identical histories, stale connection rejected, snapshots and design isolated")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions must be enabled")
    parser = argparse.ArgumentParser()
    parser.add_argument("first")
    parser.add_argument("second")
    parser.add_argument("--public-root", type=Path)
    args = parser.parse_args()
    migrate(args.first, args.second, args.public_root)
