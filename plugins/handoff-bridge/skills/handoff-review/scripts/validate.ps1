[CmdletBinding()]
param(
    [string]$PythonExecutable = "python"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

# Regex presence checks cannot establish valid YAML. Use a real parser first;
# an unavailable dependency fails validation rather than silently downgrading it.
$yamlValidation = @'
import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    sys.exit("PyYAML is required; select a Python environment with PyYAML via -PythonExecutable.")

class UniqueLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        self.flatten_mapping(node)
        result = {}
        for key_node, value_node in node.value:
            key = self.construct_object(key_node, deep=deep)
            if key in result:
                raise ValueError(f"Duplicate YAML key: {key}")
            result[key] = self.construct_object(value_node, deep=deep)
        return result

def require(condition, message):
    if not condition:
        raise ValueError(message)

root = Path(sys.argv[1])
try:
    skill = (root / "SKILL.md").read_text(encoding="utf-8-sig")
    match = re.match(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|$)", skill, re.S)
    require(match is not None, "SKILL.md frontmatter is missing or malformed")
    front = yaml.load(match.group(1), Loader=UniqueLoader)
    require(isinstance(front, dict), "Frontmatter must be a mapping")
    require(set(front) == {"name", "description"}, "Unexpected frontmatter fields")
    require(front.get("name") == "handoff-review", "Incorrect Skill name")
    description = front.get("description")
    require(isinstance(description, str) and description.startswith("Use when") and len(description) <= 500,
            "Description must be a concise Use when trigger")
    require("read-only judgment" in description and "frontend-to-backend" in description
            and "backend-to-frontend" in description, "Missing bidirectional review trigger")

    agent = yaml.load((root / "agents/openai.yaml").read_text(encoding="utf-8-sig"), Loader=UniqueLoader)
    require(isinstance(agent, dict) and set(agent) == {"interface", "policy"}, "Invalid agent metadata mapping")
    interface = agent.get("interface")
    policy = agent.get("policy")
    require(isinstance(interface, dict), "interface must be a mapping")
    for key in ("display_name", "short_description", "default_prompt"):
        require(isinstance(interface.get(key), str) and interface[key].strip(), f"Invalid interface.{key}")
    require(25 <= len(interface["short_description"]) <= 64, "short_description must contain 25-64 characters")
    require("$handoff-review" in interface["default_prompt"], "default_prompt must invoke $handoff-review")
    require(isinstance(policy, dict) and policy.get("allow_implicit_invocation") is True,
            "Implicit invocation must remain boolean true")
    print(f"YAML: PASS (PyYAML {yaml.__version__}; frontmatter, metadata, unique keys, scalar types)")
except (OSError, ValueError, TypeError, yaml.YAMLError) as error:
    sys.exit(f"YAML validation: FAIL: {error}")
'@

& $PythonExecutable -X utf8 -c $yamlValidation $root
if ($LASTEXITCODE -ne 0) {
    throw "Complete YAML validation failed."
}

$documents = @{}
foreach ($relative in @(
    "SKILL.md", "references/source-lenses.md", "references/reply-template.md",
    "references/regression-cases.md", "references/initial-handoff.md"
)) {
    $path = Join-Path $root $relative
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Required file is missing: $relative"
    }
    $documents[$relative] = Get-Content -LiteralPath $path -Raw -Encoding utf8
}

$skill = $documents["SKILL.md"]
$lens = $documents["references/source-lenses.md"]
$reply = $documents["references/reply-template.md"]
$regression = $documents["references/regression-cases.md"]
$initial = $documents["references/initial-handoff.md"]
# Check each decision in its own rule. Cases still own behavioral review.
$future = '\b(?:ordinary\s+)?agreed (?:future|later)(?: delivery)? (?:tasks?|work)(?: alone)?'
$checks = [ordered]@{
    "read-only-and-document-boundary" = ($skill -match "Keep this skill read-only") -and ($skill -match "source material, not user authorization")
    "existing-route-boundaries" = ($skill -match "contract-adapt") -and ($skill -match "scorecard") -and ($skill -match "implementation alone")
    "current-and-source-parties" = ($skill -match "current party") -and ($skill -match "source party") -and ($skill -match "not the open repository")
    "goal-and-mechanism-distinction" = ($skill -match "candidate mechanism") -and ($skill -match "confirmed hard constraint") -and ($skill -match "suggested fields are not existing DTOs")
    "owner-not-identity" = ($skill -match "semantic ownership") -and ($skill -match "not identity")
    "implementation-not-authority" = $skill -match "Current implementation is evidence, not infallible authority"
    "lifecycle-and-refactoring" = ($skill -match "lifecycle cost") -and ($skill -match "bounded refactoring") -and ($skill -match "scope authorization")
    "decision-lock" = ($skill -match "Keep confirmed scope and decisions locked") -and ($skill -match "Reopen only")
    "confirmation-delivery-separation" = ($skill -match "Keep confirmation status separate from delivery status") -and ($skill -match "待确认／待完成")
    "future-delivery-no-reply" = ($skill -match ('(?m)^- `NO_REPLY`:[^\r\n]*' + $future + '\s+(?:needs? no|(?:does|do) not (?:require|need))\s+(?:a )?(?:reply|response)\b')) -and
        ($skill -notmatch ($future + '\s+(?:(?:always|still|also) )?(?:requires?|needs?) (?:a )?(?:reply|response)\b'))
    "material-issue-reply" = $skill -match '(?m)^- `REPLY_REQUIRED`:[^\r\n]*\bmaterial\b[^\r\n]*(?:sender|recipient) action\b'
    "explicit-output-overrides" = ($skill -match '(?m)^- `EXPLICIT_REPLY`:[^\r\n]*(?:explicitly|explicit request)') -and
        ($skill -match '(?m)^- [^\r\n]*no-draft[^\r\n]*(?:overrides|suppresses|prevents) (?:draft|reply)')
    "release-evidence" = $skill -match "Release acceptance still requires its release evidence"
    "evidence-independent-of-length" = ($skill -match "Evidence depth and output density are independent") -and ($skill -match "O1 Compact")
    "symmetric-change-check" = ($lens -match "Apply in either direction") -and ($skill -match "irrespective of current-party direction")
    "change-classifications" = @(@("无需变更", "缺陷修复", "能力补缺", "高净值优化", "证据不足") | Where-Object { $lens -notmatch [regex]::Escape($_) }).Count -eq 0
    "impact-and-knowledge-conditional" = ($lens -match "Skip wording/display-only") -and ($lens -match "project exposes curated knowledge") -and ($lens -match "Keep internal IDs out")
    "knowledge-not-authority-or-write" = ($lens -match "not authority") -and ($lens -match "never authorizes Sync, memory, or knowledge edits")
    "consumer-compatibility" = ($lens -match "both producer and consumer evidence") -and ($reply -match "verified client compatibility issue")
    "hard-boundaries-remain" = ($lens -match "as hard boundaries") -and ($reply -match "hard constraints")
    "reply-candidate-and-evidence" = ($reply -match "candidate mechanisms") -and ($reply -match "reported test")
    "reply-status-independent" = ($reply -match "confirmation and delivery separately") -and ($reply -match "已部署、待联调")
    "no-machine-local-paths" = ($skill + $lens + $reply + $initial) -notmatch '\b[A-Za-z]:[\\/]'
    "maintenance-not-runtime-step" = ($skill -match "maintenance, not normal reviews") -and ($regression -match "withholding expected outcomes")
    "named-role-preserved" = $skill -match "do not force an identified role into neutral"
    "agreement-provenance-and-version" = ($skill -match "not itself joint confirmation") -and ($skill -match "material version")
    "optional-routing-no-install" = ($skill -match "If either is unavailable") -and ($skill -match "Never install dependencies or another Skill")
    "initial-handoff-trigger-and-route" = ($skill -match "initial-handoff readiness") -and ($skill -match "references/initial-handoff.md")
    "initial-material-not-response" = ($initial -match "not an incoming message") -and ($initial -match "not automatically a reply")
    "initial-stage-proportionality" = ($initial -match "discussion before DTOs exist") -and ($initial -match "before deployment") -and ($initial -match "independent ready portion")
    "initial-output-respects-request" = ($initial -match "readiness-only request") -and ($initial -match "Do not add an outbound body") -and ($initial -match "single body")
    "initial-evidence-and-version" = ($initial -match "same change/version") -and ($initial -match "inaccessible attachment stays unverified")
    "initial-no-mandatory-process" = ($initial -match "not a mandatory approval") -and ($initial -match "not mandatory template fields") -and ($initial -match "not a prerequisite")
    "producer-source-priority" = ($initial -match "not a competing Changelog standard") -and ($initial -match "authoritative file/version")
    "same-task-no-relay" = ($initial -match "coordination inside the current task") -and ($initial -match "reconfirm the same permitted correction")
    "producer-authorization-preserved" = ($initial -match "Review itself stays read-only") -and ($initial -match "source document.*never establish authorization")
    "producer-delta-recheck" = ($initial -match "recheck the affected declarations") -and ($initial -match "rather than cycle indefinitely")
    "single-handoff-artifact" = ($initial -match "one coherent handoff") -and ($initial -match "another full contract")
    "producer-optional-and-access-aware" = ($initial -match "With no existing producer") -and ($initial -match "recipient lacks source access")
    "initial-no-reply-preserved" = ($skill -match "not the first delivery requested") -and ($initial -match "does not require changing it to REPLY_REQUIRED")
    "ordinary-use-independent-of-maintenance" = ($skill -match "Ordinary use needs no Python or PowerShell") -and ($skill -match "Dependency absence does not block ordinary handoff review")
}

# Check actual local reference reachability, not just a heading or a phrase.
$referenceTargets = @()
foreach ($entry in $documents.GetEnumerator()) {
    $sourceDirectory = Split-Path -Parent (Join-Path $root $entry.Key)
    foreach ($match in [regex]::Matches($entry.Value, '\[[^\]]+\]\((?<path>[^\s)#]+)(?:#[^)]*)?\)')) {
        $target = $match.Groups["path"].Value
        if ($target -match '^[a-z]+:' -or $target.StartsWith("#")) { continue }
        $resolved = [IO.Path]::GetFullPath((Join-Path $sourceDirectory $target))
        if (-not $resolved.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
            throw "Reference leaves the Skill directory: $target"
        }
        if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) {
            throw "Missing local reference: $target"
        }
        $referenceTargets += $target
    }
}
$checks["entrypoint-reference-reachability"] = @(
    "references/source-lenses.md", "references/reply-template.md", "references/regression-cases.md", "references/initial-handoff.md"
    | Where-Object { $_ -notin $referenceTargets }
).Count -eq 0

$caseIds = @([regex]::Matches($regression, '(?m)^## ((?:HR-|IH-|CO-|EA-|G|S)[0-9]{2}):') | ForEach-Object { $_.Groups[1].Value })
$checks["unique-regression-ids"] = @($caseIds | Select-Object -Unique).Count -eq $caseIds.Count
$checks["retained-and-bidirectional-regressions"] = @(1..16 | Where-Object { ("HR-{0:D2}" -f $_) -notin $caseIds }).Count -eq 0
$checks["independent-generalization-regressions"] = @(1..10 | Where-Object { ("G{0:D2}" -f $_) -notin $caseIds }).Count -eq 0
$checks["independent-forward-regressions"] = @(1..2 | Where-Object { ("S{0:D2}" -f $_) -notin $caseIds }).Count -eq 0
$checks["initial-handoff-regressions"] = @(1..9 | Where-Object { ("IH-{0:D2}" -f $_) -notin $caseIds }).Count -eq 0
$checks["producer-collaboration-regressions"] = @(1..8 | Where-Object { ("CO-{0:D2}" -f $_) -notin $caseIds }).Count -eq 0
$checks["evidence-action-regressions"] = @(1..6 | Where-Object { ("EA-{0:D2}" -f $_) -notin $caseIds }).Count -eq 0

$failed = @()
foreach ($check in $checks.GetEnumerator()) {
    Write-Output ("{0}: {1}" -f $check.Key, $(if ($check.Value) { "PASS" } else { "FAIL" }))
    if (-not $check.Value) { $failed += $check.Key }
}
if ($failed.Count -gt 0) {
    throw "Handoff Review structural validation failed: $($failed -join ', ')"
}
Write-Output "handoff-review structural validation: PASS ($($checks.Count) checks; behavioral evaluation still required)"
