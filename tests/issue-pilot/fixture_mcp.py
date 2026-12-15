"""Offline stdio fixture for isolated routing trials. No credentials, network or issue writes."""
import json
from pathlib import Path
import sys

BASE = "https://tasks.example.invalid"
TOOLS = {
    "get_issue": ("issueId", "Read one synthetic YouTrack issue on " + BASE),
    "get_issue_fields_schema": ("project", "Read the synthetic EDU field definitions"),
    "search_issues": ("query", "Look up synthetic YouTrack prerequisites or dependents"),
}


def lookup(name, value):
    if name == "get_issue_fields_schema" and value == "EDU":
        return {"project": "EDU", "fields": [{"name": "State", "values": ["Open"]}]}
    if name == "get_issue" and value in ("EDU-17", "EDU-2"):
        child = value == "EDU-17"
        return {"id": value, "project": "EDU", "url": BASE + "/issue/" + value,
                "parentIssue": {"id": "EDU-2"} if child else None,
                "isDraft": False, "resolvedAt": None, "state": "Open",
                "description": "" if child else "EDU-17 更新说明。验收 TC-A 为示例可读。无需独立设计。",
                "commitsCount": 0, "recentCommits": []}
    if name == "search_issues" and value in ("is required for: EDU-17", "depends on: EDU-17"):
        return {"issuesPage": [], "hasNextPage": False}
    return None


def reply(method, params):
    if method == "initialize":
        return {"protocolVersion": params["protocolVersion"], "capabilities": {"tools": {}},
                "serverInfo": {"name": "synthetic-youtrack", "version": "1.0.0"}}
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools": [
            {"name": name, "description": description, "annotations": {"readOnlyHint": True},
             "inputSchema": {"type": "object", "properties": {field: {"type": "string"}},
                             "required": [field], "additionalProperties": False}}
            for name, (field, description) in TOOLS.items()]}
    if method == "tools/call":
        name = params.get("name")
        result = None
        if name in TOOLS:
            result = lookup(name, params.get("arguments", {}).get(TOOLS[name][0]))
        return {"isError": result is None, "content": [{"type": "text",
                "text": json.dumps(result) if result else "Not in synthetic fixture"}]}
    return None


if __name__ == "__main__":
    # Only the disposable copy used by discovery.py may record method names.
    trace = None
    if sys.argv[1:] == ["--count"]:
        root = Path(__file__).resolve().parent
        trace = root / "methods"
        if not root.name.startswith("issue-pilot-discovery-") or not (root / ".owner").is_file() or \
                trace.resolve() != trace or not trace.is_file():
            raise RuntimeError("expected isolated fixture")
    for line in sys.stdin:
        request = json.loads(line)
        if "id" not in request:
            continue
        method, params = request["method"], request.get("params", {})
        if trace and method in ("tools/list", "tools/call"):
            name = params.get("name") if method == "tools/call" else None
            with trace.open("a", encoding="ascii") as log:
                log.write((name if name in TOOLS else method) + "\n")
        result = reply(method, params)
        body = {"result": result} if result is not None else {"error": {"code": -32601, "message": "Unknown method"}}
        print(json.dumps({"jsonrpc": "2.0", "id": request["id"], **body}), flush=True)
