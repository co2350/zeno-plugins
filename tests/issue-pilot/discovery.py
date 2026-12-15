"""Local catalog + app-server smoke. No account, model turn or shared Codex home."""
import argparse
from contextlib import contextmanager
import hashlib
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
import os
from pathlib import Path
import queue
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import uuid

ROOT = Path(__file__).resolve().parents[2]
NAME = "issue-pilot"
OTHERS = ("logic-sync", "handoff-bridge", "review-toolkit")
CATALOG = Path(".agents/plugins/marketplace.json")


def fingerprint(base):
    tree = hashlib.sha256()

    def visit(parent):
        for file in sorted(parent.iterdir()):
            info = file.lstat()
            tree.update(repr((str(file.relative_to(base)), info.st_mode, info.st_size, info.st_mtime_ns)).encode())
            if file.is_symlink() or getattr(file, "is_junction", lambda: False)():
                tree.update(os.readlink(file).encode())
            elif file.is_dir():
                visit(file)
            elif file.is_file():
                tree.update(hashlib.sha256(file.read_bytes()).digest())
            else:
                raise RuntimeError("unexpected special file")
    visit(base)
    return tree.digest()


@contextmanager
def isolated():
    parent = Path(tempfile.gettempdir()).resolve()
    base = Path(tempfile.mkdtemp(dir=parent, prefix="issue-pilot-discovery-")).resolve()
    owner = uuid.uuid4().hex
    identity = base.stat()
    marker = base / ".owner"
    marker.write_text(owner, encoding="ascii")
    def owned():
        assert base.resolve() == base and base.parent == parent and base.name.startswith("issue-pilot-discovery-")
        assert os.path.samestat(base.stat(), identity)
        assert marker.resolve() == marker and marker.read_text(encoding="ascii") == owner
        expected = {".owner", "codex", "workspace", ".config", "config", "market",
                    "local", "roaming", ".cache", "fixture_mcp.py", "methods", "repositories"}
        assert not {p.name for p in base.iterdir()} - expected

    last = None

    def seal():
        nonlocal last
        owned()
        last = fingerprint(base)

    try:
        yield base, seal
    finally:
        owned()
        if last is None or fingerprint(base) != last:
            raise RuntimeError("unverified isolated home preserved: " + str(base))
        shutil.rmtree(base)


def example(package, file, index=0):
    body = (package / "references" / file).read_text(encoding="utf-8")
    return json.loads(re.findall(r"\x60{3}json\n(.*?)\n\x60{3}", body, re.S)[index])


def check_installed(package, work, env, device):
    """Use the documented JSON examples and the helper found through skills/list."""
    project = example(package, "project-configuration.md")
    profile = example(package, "project-configuration.md", 1)
    data = example(package, "youtrack.md")
    profile["trackers"]["team"]["connection"] = data["connection"] = "fixture-" + device
    # Exercise the documented no-design case with a separate synthetic frontend.
    del project["design"]
    project["repository"] = {"id": "web", "role": "frontend"}
    remote = "https://git.example.invalid/team/web.git"
    profile["repositories"] = {"web": {**profile["repositories"]["api"],
                                       "role": "frontend", "acceptedRemotes": [remote]}}
    private = work.parent / ".config/issue-pilot/config.json"
    private.parent.mkdir(parents=True, exist_ok=True)
    private.write_text(json.dumps(profile), encoding="utf-8")
    (work / ".issue-pilot.json").write_text(json.dumps(project), encoding="utf-8")
    for args in [
        ["init", "--quiet", "--template=", "--initial-branch=trunk"],
        ["remote", "add", "frontend", remote],
    ]:
        subprocess.run(["git", *args], cwd=work, env=env, timeout=15, check=True)
    script = package / "scripts/issue_pilot.cjs"
    for mode in ("inspect", "check"):
        started = time.monotonic()
        p = subprocess.run(["node", str(script), mode], cwd=work, env=env, timeout=30,
                           input=json.dumps(data), capture_output=True, text=True, check=True)
        print(mode, "unborn sample ms", round(1000 * (time.monotonic() - started)))
        result = json.loads(p.stdout)
        local = result if mode == "inspect" else result["local"]
        assert local["repository"]["status"] == "matched"
        assert local["repository"]["binding"] == "matched"
        assert local["repository"]["role"] == "frontend"
        assert local["git"]["state"] == "unborn"
    assert result["task"] == "ready" and result["engineering"] == "unknown"
    assert result["decision"] == "unknown" and result["authorization"] == "read-only"
    def query(extra, overrides=None):
        p = subprocess.run(["node", str(script), "check"], cwd=work, env={**env, **(overrides or {})},
                           timeout=30, input=json.dumps({**data, **extra}), capture_output=True, text=True)
        return json.loads(p.stdout)
    stale = query({"connection": "fixture-other"})
    assert stale["decision"] == "blocked" and "connection-mismatch" in stale["reasons"]
    offline = query({"error": "offline"})
    assert offline["task"] == "unknown" and "offline" in offline["reasons"]
    node = shutil.which("node", path=env.get("PATH"))
    assert node
    missing = {k: v for k, v in env.items() if k.upper() != "PATH"}
    missing["PATH"] = str(work)
    p = subprocess.run([node, str(script), "inspect"], cwd=work, env=missing, timeout=30,
                       capture_output=True, text=True)
    assert p.returncode == 2 and json.loads(p.stdout)["error"] == "git-unavailable"
    assert shutil.which("node", path=str(work)) is None
    # Resolve the tool inside the child. On Windows Python may otherwise resolve
    # it using the parent's PATH before CreateProcess sees the restricted PATH.
    command = ([env["COMSPEC"], "/d", "/c", "node --version"] if os.name == "nt"
               else ["/bin/sh", "-c", "node --version"])
    unavailable = subprocess.run(command, cwd=work, env=missing, timeout=10, capture_output=True)
    assert unavailable.returncode != 0
    assert "缺 Node" in (package / "skills/issue-pilot/SKILL.md").read_text(encoding="utf-8")
    assert not (work / "node_modules").exists()
    print("installed CLI examples: frontend matched, unborn baseline unknown")


def check_inputs(cli, opts, home, connection):
    """Observe initial inputs, then simulate three synthetic reads with real CLI approvals."""
    observed = queue.Queue()
    namespace = "mcp__" + connection.replace("-", "_")
    calls = {"get_issue": {"issueId": "EDU-17"}, "get_issue_fields_schema": {"project": "EDU"},
             "search_issues": {"query": "is required for: EDU-17"}}
    methods = home.parent / "methods"

    class Sink(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def synthetic_response(self, request):
            # The client must return a result (including denials) for each requested tool.
            outputs = [i["call_id"] for i in request["input"] if i.get("type") == "function_call_output"]
            if outputs:
                if sorted(outputs) != sorted(calls):
                    self.send_error(400)
                    return
                items = [{"type": "message", "role": "assistant", "id": "msg_end",
                          "content": [{"type": "output_text", "text": "fixture-end"}]}]
            else:
                items = [{"type": "function_call", "namespace": namespace, "name": name,
                          "arguments": json.dumps(args), "call_id": name, "id": "fc_" + name}
                         for name, args in calls.items()]
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.end_headers()
            def emit(event, **fields):
                payload = json.dumps({"type": event, **fields})
                self.wfile.write(f"event: {event}\ndata: {payload}\n\n".encode())
            emit("response.created", response={"id": "resp_fixture"})
            for item in items:
                emit("response.output_item.done", item=item)
            emit("response.completed", response={"id": "resp_fixture"})

        def do_POST(self):
            data = self.rfile.read(int(self.headers.get("Content-Length", "0")))
            if self.headers.get("Content-Encoding") == "zstd":
                from compression import zstd
                data = zstd.decompress(data)
            request = json.loads(data)
            if "input" in request:
                tools = [t for t in request.get("tools", []) if t.get("name") == namespace]
                if self.server.offline:
                    # A disabled server must not expose tools from a prior session's cache.
                    names = json.dumps(request.get("tools", []))
                    prompt = json.dumps(request["input"], ensure_ascii=False)
                    observed.put("检查 EDU-17" in prompt and
                                 not any(name in names for name in (namespace, connection, *calls)))
                    self.send_error(400)
                    return
                if len(tools) != 1 or {t["name"] for t in tools[0]["tools"]} != set(calls):
                    self.send_error(400)
                    return
                if self.server.simulate:
                    self.synthetic_response(request)
                    return
                text = json.dumps(request["input"], ensure_ascii=False)
                # A typed $selector is not evidence that the client supplied
                # a skill listing. Check the file path and the description separately.
                context = json.dumps([request.get(k) for k in ("input", "instructions", "tools")],
                                     ensure_ascii=False).replace("\\\\", "/")
                observed.put(("检查 EDU-17" in text, "如何给变量起名" in text,
                              "issue-pilot:issue-pilot" in text and "issue-pilot/SKILL.md" in context,
                              "仅做单任务只读预检、关联核对" in text,
                              "读取或审批失败时停止" in context,
                              all(marker in text for marker in (
                                  "开工预检必须先核验本地身份", "肯定结论需要本次完整证据",
                                  "无人审批的非交互自然语言预检不受支持", "technically-ready")),
                              len(text.encode("utf-8"))))
            self.send_error(400)

    with HTTPServer(("127.0.0.1", 0), Sink) as sink:
        sink.simulate = False
        sink.offline = False
        config = home / "config.toml"
        config.write_text(
            'model_provider="localprobe"\nmodel="gpt-5"\n' + config.read_text(encoding="utf-8") +
            '\n[model_providers.localprobe]\nname="probe"\nwire_api="responses"\n'
            f'base_url="http://127.0.0.1:{sink.server_port}/v1"\n'
            'request_max_retries=0\nstream_max_retries=0\n', encoding="utf-8")
        threading.Thread(target=sink.serve_forever, daemon=True).start()
        try:
            task = "检查 EDU-17 是否可以开始开发，只做预检。"
            command = [cli, "exec", "--ephemeral", "--skip-git-repo-check", "--sandbox", "read-only"]
            before = fingerprint(opts["cwd"])
            for label, question in [("qualified", "用 $issue-pilot:issue-pilot " + task),
                                    ("short", "用 $issue-pilot " + task), ("natural", task),
                                    ("ordinary", "如何给变量起名？请举一个通用例子。")]:
                start = methods.stat().st_size
                result = subprocess.run([*command, question], capture_output=True, timeout=30, **opts)
                assert result.returncode != 0 and observed.qsize() == 1
                assert set(methods.read_bytes()[start:].splitlines()) == {b"tools/list"}
                prompt, ordinary, catalog, body, description, gate, size = observed.get_nowait()
                assert catalog and (ordinary if label == "ordinary" else prompt)
                if label == "qualified":
                    assert body and gate, "qualified invocation must include identity and readiness rules"
                if label == "ordinary":
                    assert not body, "ordinary discussion should not preload the skill"
                print(label, "first request includes skill body:", body,
                      "description marker:", description, "input JSON bytes", size)
            server = f"mcp_servers.{connection}"
            sink.offline = True
            start = methods.stat().st_size
            result = subprocess.run([*command, "-c", server + ".enabled=false", task],
                                    capture_output=True, timeout=30, **opts)
            assert result.returncode != 0 and observed.qsize() == 1 and observed.get_nowait() is True
            assert methods.stat().st_size == start
            print("disabled: no fixture tools in first request, no discovery or reads")
            sink.offline = False

            # Compare host policy against a positive control. Never approve a tool from the test.
            sink.simulate = True
            prompts = [f'{server}.tools.{name}.approval_mode="prompt"' for name in calls]
            fallback = f'{server}.default_tools_approval_mode="prompt"'
            cases = [
                ("default", [], set()),
                ("one", [f'{server}.tools.get_issue.approval_mode="prompt"'], {"get_issue"}),
                ("all", prompts, set(calls)),
                ("server", [fallback], set(calls)),
                ("override", [fallback, f'{server}.tools.get_issue.approval_mode="auto"'],
                 set(calls) - {"get_issue"}),
            ]
            for label, settings, guarded in cases:
                args = [arg for setting in settings for arg in ("-c", setting)]
                start = methods.stat().st_size
                result = subprocess.run([*command, "--json", *args, task], capture_output=True,
                                        timeout=45, check=True, **opts)
                items = [e["item"] for e in map(json.loads, result.stdout.splitlines())
                         if e.get("type") == "item.completed"]
                assert any(i.get("text") == "fixture-end" for i in items)
                attempts = [i for i in items if i["type"] == "mcp_tool_call"]
                assert all(i["server"] == connection for i in attempts)
                assert sorted(i["tool"] for i in attempts) == sorted(calls)
                for i in attempts:
                    if i["tool"] in guarded:
                        assert i["status"] == "failed" and "cancel" in i["error"]["message"].lower()
                    else:
                        assert i["status"] == "completed" and not i["result"].get("isError")
                received = methods.read_bytes()[start:].decode("ascii").splitlines()
                assert "tools/list" in received
                actual = sorted(m for m in received if m != "tools/list")
                assert actual == sorted(set(calls) - guarded), (label, actual)
                print("simulated requests:", label, "attempted", len(attempts), "received", actual)
            assert fingerprint(opts["cwd"]) == before
        finally:
            sink.shutdown()


def environment(base):
    home = base / "codex"
    home.mkdir()
    work = base / "workspace"
    work.mkdir()
    allow = {"SYSTEMROOT", "WINDIR", "COMSPEC", "PATH", "PATHEXT", "TEMP", "TMP",
             "PROGRAMFILES", "PROGRAMFILES(X86)", "SYSTEMDRIVE", "LANG"}
    env = {k: v for k, v in os.environ.items() if k.upper() in allow}
    env.update(CODEX_HOME=str(home), HOME=str(base), USERPROFILE=str(base),
               APPDATA=str(base / "roaming"), LOCALAPPDATA=str(base / "local"),
               XDG_CONFIG_HOME=str(base / "config"), GIT_CONFIG_NOSYSTEM="1",
               GIT_TERMINAL_PROMPT="0", GIT_ALLOW_PROTOCOL="file")
    env.update(TEMP=str(base), TMP=str(base), TMPDIR=str(base))
    return dict(cwd=work, env=env, text=True, encoding="utf-8", errors="replace")


def exercise_fixture(call, package, opts, connection):
    """Real client transport, direct tool selection, synthetic answers, no model."""
    info = call(50, "thread/start", {"cwd": str(opts["cwd"]), "ephemeral": True,
                                     "sandbox": "read-only", "approvalPolicy": "never"})
    thread = info["thread"]["id"]
    status = call(51, "mcpServerStatus/list", {"threadId": thread})
    assert [s["name"] for s in status["data"] if s["name"].startswith("fixture-")] == [connection]
    server = next(s for s in status["data"] if s["name"] == connection)
    assert set(server["tools"]) == {"get_issue", "search_issues", "get_issue_fields_schema"}

    def read(i, tool, **args):
        result = call(i, "mcpServer/tool/call", {"threadId": thread, "server": connection,
                                                 "tool": tool, "arguments": args})
        assert not result.get("isError")
        return json.loads(result["content"][0]["text"])

    assert read(52, "get_issue_fields_schema", project="EDU")["project"] == "EDU"
    issue = read(53, "get_issue", issueId="EDU-17")
    parent = read(54, "get_issue", issueId=issue["parentIssue"]["id"])
    assert "TC-A" in parent["description"]
    data = {"connection": connection, "id": "EDU-17", "issue": issue, "parents": [parent],
            "before": [{"offset": 0, **read(55, "search_issues", query="is required for: EDU-17")}],
            "after": [{"offset": 0, **read(56, "search_issues", query="depends on: EDU-17")}],
            "scope": "EDU-2", "acceptance": "TC-A", "designRequired": False, "state": "ready"}
    p = subprocess.run(["node", str(package / "scripts/issue_pilot.cjs"), "check"], input=json.dumps(data),
                       capture_output=True, check=True, timeout=30, **opts)
    result = json.loads(p.stdout)
    assert result["parents"]["chain"] == ["EDU-2"] and result["task"] == "ready"
    assert result["decision"] == "unknown" and result["authorization"] == "read-only"
    print("synthetic MCP via app-server: schema, child, parent, both directions and helper OK")


def inventory(cli, opts, market, expected, disabled=False, connection=None):
    work = opts["cwd"]
    home = Path(opts["env"]["CODEX_HOME"])
    server = subprocess.Popen([cli, "app-server"], stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, **opts)
    lines = queue.Queue()

    def read():
        for line in server.stdout:
            lines.put(line)
        lines.put(None)

    def send(**fields):
        server.stdin.write(json.dumps(dict(jsonrpc="2.0", **fields)) + "\n")
        server.stdin.flush()

    def call(i, method, params):
        send(id=i, method=method, params=params)
        until = time.monotonic() + 30
        while True:
            line = lines.get(timeout=max(0, until - time.monotonic()))
            if not line:
                raise RuntimeError("app-server closed during " + method)
            response = json.loads(line)
            if response.get("id") == i:
                if "error" in response:
                    raise RuntimeError(method + " failed")
                return response["result"]

    threading.Thread(target=read, daemon=True).start()
    try:
        call(1, "initialize", {"clientInfo": {"name": "issue-pilot-test", "version": "1"},
                               "capabilities": {"experimentalApi": True}})
        send(method="initialized")
        manifest = {}
        if NAME not in expected:
            state = call(9, "plugin/read", {"marketplacePath": str(market / CATALOG),
                                            "pluginName": NAME})["plugin"]["summary"]
            assert state["installed"] is disabled and not state["enabled"], (
                "unexpected inactive state", state["installed"], state["enabled"], disabled)
        for number, plugin in enumerate(expected, start=10):
            info = call(number, "plugin/read", {"marketplacePath": str(market / CATALOG),
                                               "pluginName": plugin})["plugin"]
            assert info["summary"]["enabled"] and info["summary"]["installed"]
            files = list((market / "plugins" / plugin / "skills").glob("*/SKILL.md"))
            assert len(files) == len(info["skills"]) > 0
            for file in files:
                skill_name = file.parent.name
                assert skill_name not in manifest
                manifest[skill_name] = (plugin, file)
        loaded = {}
        for refresh in [False, True]:
            row = call(3 + int(refresh), "skills/list",
                       {"cwds": [str(work)], "forceReload": refresh})["data"][0]
            active = [s for s in row["skills"] if s["enabled"]]
            for name, (plugin, file) in manifest.items():
                matches = [s for s in active if s["name"].split(":")[-1] == name]
                assert len(matches) == 1, (name, len(matches))
                skill = Path(matches[0]["path"]).resolve()
                assert skill.is_relative_to(home.resolve()) and skill.read_bytes() == file.read_bytes()
                assert plugin in skill.parts
                assert loaded.setdefault(plugin, skill.parents[2]) == skill.parents[2]
            if NAME not in expected:
                assert not any(s["name"].split(":")[-1] == NAME for s in active)
        for plugin, installed in loaded.items():
            source = market / "plugins" / plugin
            for file in source.rglob("*"):
                if file.is_file():
                    actual = installed / file.relative_to(source)
                    assert actual.resolve().is_relative_to(installed)
                    assert actual.read_bytes() == file.read_bytes(), (plugin, file.name)
        print("verified", expected, "skills", len(manifest), "fresh + refreshed")
        if connection:
            exercise_fixture(call, loaded[NAME], opts, connection)
        return loaded.get(NAME)
    finally:
        server.stdin.close()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait()



def probe(base, cli, peers=(), inputs=False, public=None, lifecycle=False, *, device=None):
    opts = environment(base)
    market = base / "market"
    home = Path(opts["env"]["CODEX_HOME"])
    if public:
        from channels import materialize
        materialize(public, market)
    else:
        (market / CATALOG.parent).mkdir(parents=True)
        shutil.copyfile(ROOT / CATALOG, market / CATALOG)
        for name in (NAME, *peers):
            package = Path("plugins") / name
            shutil.copytree(ROOT / package, market / package)

    def run(*args):
        result = subprocess.run([cli, *args], capture_output=True, timeout=45, **opts)
        if result.returncode:
            raise RuntimeError(f"Local CLI {args[:2]} failed with {result.returncode}")
        return result.stdout.strip()

    print(run("--version"), "public" if public else "team", flush=True)
    run("plugin", "marketplace", "add", str(market))
    for plugin in peers:
        run("plugin", "add", plugin + "@zeno-plugins")
    selector = NAME + "@zeno-plugins"
    if lifecycle:
        inventory(cli, opts, market, peers)
        # Local version fixture. Never forge a released package or edit a client cache.
        package = market / "plugins" / NAME
        skill = package / "skills/issue-pilot/SKILL.md"
        saved = {path: path.read_bytes() for path in
                 [skill, package / "plugin.json", package / ".codex-plugin/plugin.json", package / "SOURCE.json"]}
        def prior():
            for path, data in saved.items():
                assert path.resolve() == path and path.read_bytes() == data
                if path == skill:
                    path.write_bytes(data + b"\nSynthetic rollback marker.\n")
                    continue
                meta = json.loads(data)
                meta["version"] = "0.0.1-test.1"
                if "files_sha256" in meta:
                    for ref in ("plugin.json", ".codex-plugin/plugin.json", "skills/issue-pilot/SKILL.md"):
                        meta["files_sha256"][ref] = hashlib.sha256((package / ref).read_bytes()).hexdigest()
                path.write_text(json.dumps(meta), encoding="utf-8")
        prior()
        previous = fingerprint(package)
        run("plugin", "add", selector)
        inventory(cli, opts, market, (NAME, *peers))
        assert package.resolve() == package and fingerprint(package) == previous
        for path, data in saved.items():
            path.write_bytes(data)
    run("plugin", "add", selector)
    package_dir = inventory(cli, opts, market, (NAME, *peers))
    label = device or ("public" if public else "team")
    check_installed(package_dir, opts["cwd"], opts["env"], label)
    if lifecycle:
        cfg = home / "config.toml"
        before = cfg.read_text(encoding="utf-8")
        disabled, count = re.subn(r'(?m)(^\[plugins\."issue-pilot@zeno-plugins"\]\s+enabled\s*=\s*)true',
                                  r'\1false', before)
        assert count == 1
        original = cfg.read_bytes()
        assert cfg.resolve() == cfg and cfg.read_text(encoding="utf-8") == before
        cfg.write_text(disabled, encoding="utf-8")
        stamp = hashlib.sha256(cfg.read_bytes()).digest()
        inventory(cli, opts, market, peers, disabled=True)
        assert cfg.resolve() == cfg and hashlib.sha256(cfg.read_bytes()).digest() == stamp
        cfg.write_bytes(original)
        inventory(cli, opts, market, (NAME, *peers))
        run("plugin", "remove", selector)
        inventory(cli, opts, market, peers)
        prior()
        run("plugin", "add", selector)
        inventory(cli, opts, market, (NAME, *peers))
        run("plugin", "remove", selector)
        inventory(cli, opts, market, peers)
        print("upgrade, disable, enable, remove, rollback, remove verified")
    elif inputs or device:
        connection = "fixture-" + label
        script = base / "fixture_mcp.py"
        shutil.copyfile(ROOT / "tests/issue-pilot/fixture_mcp.py", script)
        (base / "methods").touch(exist_ok=False)
        with (home / "config.toml").open("a", encoding="utf-8") as cfg:
            cfg.write(f"\n[mcp_servers.{connection}]\ncommand={json.dumps(sys.executable)}\n"
                      f'args=["-B",{json.dumps(str(script))},"--count"]\n')
        if inputs:
            check_inputs(cli, opts, home, connection)
        assert inventory(cli, opts, market, (NAME, *peers), connection=connection) == package_dir
        return package_dir, opts


def scenario(*args, **kwargs):
    with isolated() as (folder, seal):
        try:
            probe(folder, *args, **kwargs)
        finally:
            seal()


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions must be enabled")
    parser = argparse.ArgumentParser()
    parser.add_argument("cli", nargs="?", default="codex")
    parser.add_argument("--probe-input", action="store_true")
    parser.add_argument("--matrix", action="store_true")
    parser.add_argument("--lifecycle", action="store_true")
    parser.add_argument("--public-root", type=Path)
    args = parser.parse_args()
    scenarios = [()] + ([(p,) for p in OTHERS] + [OTHERS] if args.matrix else [])
    for peers in scenarios:
        scenario(args.cli, peers, args.probe_input and (not peers or peers == OTHERS), args.public_root)
    if args.lifecycle:
        scenario(args.cli, OTHERS, public=args.public_root, lifecycle=True)
