---
name: code-quality-pass
description: "常用写法：$code-quality-pass 复核这次 diff，指出影响正确性或长期维护的问题；先不改代码。 Use when reviewing or refining implementation quality, a staged or task diff, readability, maintainability, reuse, intent comments, 强兜底 or 深度质量复核. Excludes ordinary explanations and pure document translation; review does not grant edit authority."
---

# Code Quality Pass

Improve the requested implementation's lifecycle quality while preserving intended behavior and authority. A justified no-op is valid; fewer lines or a smaller diff is not the objective.

## Bind the judgment before reviewing

Identify the artifact being judged, its requirements and its stage. Source used to evaluate a proposed change is evidence about that proposal, not a switch to judging the unchanged implementation.

For each applicable project dimension, form a concrete question about that artifact. Requirements coverage asks whether the artifact meets the agreed requirements; discussing every topic establishes review completeness, not a passing artifact. If the requested artifact is itself a review report, its completeness may legitimately be a quality requirement.

Keep a compact correspondence between each question, its evidence, judgment and finding or limitation. Use that same correspondence to write both the discussion and the final summary. A supported defect remains a finding even when other evidence is missing. Static evidence can support or refute a design; claims of executed tests or deployed behavior require execution evidence. Apply local state definitions; make consequential ambiguity explicit rather than silently changing the question.

## Scope and permission

Choose evidence scope from the artifact being reviewed, not from this skill's installation path or the incidental working directory. Loading review guidance is not a request to audit that guidance or its repository.

- **Supplied snippet/material, no project dependency:** evaluate the given behavior, maintenance cost and safety assumptions directly, then report findings or a justified no-op with the static-evidence limit. Do not open a project/diff/ancestor search or consult historical memory solely because a code snippet or a skill path is present. A concrete missing dependency, project claim or mandatory host instruction can still require a targeted read; name that need rather than expanding scope speculatively.
- **Project/files/diff:** use the named project and its applicable rules and knowledge. For an explicitly staged request inspect `git diff --cached`; otherwise inspect only the current task's diff or named files. Separate unrelated dirty work and preserve it. Missing mandated instructions must be read; where known, batch independent required reads. Never infer that absent evidence means absent rules.

These routes preserve all applicable host/project discovery, safety and knowledge checks. Without a repository, disclose the supplied-material boundary rather than forcing Git setup. Do not stage, commit or widen scope from a quality request.

Read-only means recommendations only. Apply changes only within existing specific edit authorization; ordinary authorized fixes and retests need no repeated permission. Broad restructuring or changed public behavior needs matching authority. Project quality workflow governs levels, safety and output. Reuse its valid evidence once, supplement missing applicable checks, and state exact conflicts rather than silently overriding the project or claiming an unavailable enhancement.

## Acquire evidence without duplicate work

For a source-based review, plan the necessary evidence reads from the known scope. Once authorization and the bounded source set are known, collect independent required sources in one acquisition round where tool/output budgets permit; do not serialize reads merely because files belong to different rule, code or knowledge categories. Size the batch from the known inventory, using bounded parallel read calls or output windows when needed, rather than repeatedly carrying the growing context through separate discovery rounds. Preserve dependency order when a rule or authorization decision must be resolved before another read; never widen this batching to an entire repository or omit required evidence. Capture useful line anchors on the first read when findings will need them, and keep each tool result within its output budget. Reuse complete, unchanged source and rule text already in context; do not reread an entire file set merely to add line numbers or repeat a specialist check. If output was truncated, a dependency remains unresolved or the source changed, read the missing or changed portion rather than assuming it was checked. Required host/project discovery and knowledge checks still apply. This read-only evidence reuse never replaces post-edit readback or required executed verification.

## Select depth

- **Standard:** default scoped review; fix authorized clear issues or explain no-op. Small diffs still deserve a proportionate check.
- **Strong:** demonstrated smells, multiple independent complexity signals or an explicit deep/strong request. Build candidates across simplicity, readability, maintainability, reuse and intent comments. Separate candidate value from execution status. Use applicable project disposition definitions; otherwise report applied changes, unexecuted recommendations and evidenced no-ops. For read-only work, use an available project read-only exception and explain that implementation is not performed. Do not redefine a reserved structural-deferral label to cover useful local recommendations, or call a worthwhile unexecuted change a quality no-op. Preserve the five-dimensional analysis without claiming the execution workflow ran.
- **Refactor-level:** structural execution requires explicit applicable approval. Strong analysis may recommend it but does not authorize the rewrite.

Technology labels, file count or advisory gate warnings alone do not select Strong. No mandatory second full review or five-column table for a simple Standard no-op.

## Examine the actual quality problem

Use the checks in this entry and applicable project rules for Standard and Strong reviews alike. Consult [shared principles](../../references/review-principles.md) when a specific evidence, knowledge-authority or lifecycle question remains unresolved by those instructions; name that gap rather than treating review depth or consequential subject matter as a separate reading requirement. Reuse principles already current in context. Direct source evidence and mandated project/host checks remain required regardless of whether this optional reference is needed. Check responsibilities, dependencies, state/error handling, testability, persistence assumptions and relevant isolation/invariants. Follow project domain and specialist guidance where applicable; no particular architecture or tenant model is assumed universally.

Compare keeping the current design, local correction and structural refactoring when a real quality issue warrants alternatives. Prefer the option with credible maintenance, correctness and operational benefit at the agreed scale. A small patch that leaves repeated drift may be worse than an authorized structural fix; a framework without evidenced need may be worse than explicit code. State tradeoffs and verification, not a line-count preference.

Evaluate stable semantics, not superficial similarity: queries, refunds and cancellation may share field shapes but not retry, compensation or terminal-state meaning. Extract a common owner when stable repeated rules are demonstrably drifting; retain distinct boundaries where meanings differ. One caller alone neither justifies nor forbids an abstraction—its actual responsibility and complexity must justify it.

Remove accidental indirection, obsolete code or avoidable nesting only when behavior stays clear. Use meaningful names and comments for non-obvious intent, compatibility and failure boundaries; avoid comments that restate syntax. Preserve necessary explicit safety checks, recovery and tests. Do not deduplicate away authorization, data isolation, transaction semantics or error distinctions.

## Change and verify

Build the report from the judgments already made. Populate the applicable contract's required fields with actual results. Where it requires coverage counts, give each prescribed dimension one supported state, derive the totals, and distinguish dimension counts from independent root findings. Make attribution reconstructable with compact groups: FINDING dimensions and their roots; LIMITED/N/A dimensions and reasons; PASS dimensions and brief artifact-level support. Checking a topic or obeying read-only permission is not that support. Without a local coverage contract, keep the answer compact rather than inventing dimensions, tables or persistent records.

Before delivery, check the report once for consistency: a PASS must answer its artifact question and agree with the discussion; evidence limits must stay attached to the affected claim; recommendations, actual edits and executed verification remain distinct. Resolve contradictions or report the precise uncertainty, then recompute any required totals. A complete review may conclude that the artifact should not proceed. Reuse this report, not a second review workflow.

Before an authorized edit, identify the owned files and expected behavior. Apply justified candidates, then inspect the resulting diff/read back and run risk-matched existing checks. Preserve public contracts, persistence behavior and project boundaries. Do not weaken assertions or safety to obtain green tests, add dependencies without permission, or reformat unrelated code. If verification fails, distinguish current change, environment and pre-existing failure; do not report success from test source alone.

On an unchanged repeat, inspect the previous result and current facts; reuse valid evidence and avoid manufacturing another refactor. Report selected depth, scoped evidence, material candidate dispositions, actual edits/no-op, executed verification, limits and next action. Claims of preserved behavior must match the available evidence, not merely absence of an observed failure.
