---
name: code-quality-pass
description: "复核实现质量、当前改动或暂存区，优化可读性、复用和维护成本。Use for implementation quality, refactoring, intent comments, a task diff, 强兜底 or 深度质量复核. For overall plan or delivery readiness prefer review-pass. Exclude explanations and pure translation. Review alone grants no edits."
---

# Code Quality Pass

Improve the requested implementation's lifecycle quality while preserving intended behavior and authority. A justified no-op is valid; fewer lines or a smaller diff is not the objective.

## Bind the judgment before reviewing

Identify the artifact, stage and requirements. Reviewing a plan against source does not turn the current implementation into the target. Ask whether the target satisfies each applicable requirement. Reviewing a topic is not evidence that the target passed.

Connect each judgment to its evidence and limitation. Reuse that mapping in the final answer. A supported defect remains a finding even if other evidence is missing. Static evidence can settle a design question; execution or deployment claims require observed proof. Apply local status definitions and make consequential ambiguity explicit.

## Scope and permission

Choose evidence scope from the artifact being reviewed, not from this skill's installation path or the incidental working directory. Loading review guidance is not a request to audit that guidance or its repository.
- **Supplied material only:** assess the given behavior, maintenance cost and safety assumptions. State the static limit. Only a concrete dependency, project claim or mandatory instruction warrants targeted outside evidence. Do not search a repository or history solely due to a snippet or Skill path.
- **Supplied snippet/material, no project dependency:** evaluate the given behavior, maintenance cost and safety assumptions directly, then report findings or a justified no-op with the static-evidence limit. Do not open a project/diff/ancestor search or consult historical memory solely because a code snippet or a skill path is present. A concrete missing dependency, project claim or mandatory host instruction can still require a targeted read; name that need rather than expanding scope speculatively.
- **Project/files/diff:** use the named project and its applicable rules and knowledge. For an explicitly staged request inspect `git diff --cached`; otherwise inspect only the current task's diff or named files. Separate unrelated dirty work and preserve it. Missing mandated instructions must be read; where known, batch independent required reads. Never infer that absent evidence means absent rules.

These routes preserve all applicable host/project discovery, safety and knowledge checks. Without a repository, disclose the supplied-material boundary rather than forcing Git setup. Do not stage, commit or widen scope from a quality request.

Read-only means recommendations only. Apply changes only within existing specific edit authorization; ordinary authorized fixes and retests need no repeated permission. Broad restructuring or changed public behavior needs matching authority. Project quality workflow governs levels, safety and output. Reuse its valid evidence once, supplement missing applicable checks, and state exact conflicts rather than silently overriding the project or claiming an unavailable enhancement.

## Acquire evidence without duplicate work

Acquire scoped independent source, rule and knowledge inputs together when tool budgets and authorization allow. Preserve real dependencies. Capture useful line anchors while reading and reuse complete current material. Follow up on missing windows, conflicts or evidence affecting the decision. No blanket repository reads or second pass for citations. Post-edit readback and required checks still apply.

## Select depth

- **Standard:** default scoped review; fix authorized clear issues or explain no-op. Small diffs still deserve a proportionate check.
- **Strong:** explicit depth, demonstrated smells or multiple independent complexity signals. Consider simplicity, readability, maintainability, reuse and intent comments in the same pass. Separate value from execution. Use local disposition definitions and any read-only exception. Otherwise distinguish applied changes, worthwhile but unexecuted recommendations and evidenced no-ops. Never relabel a deferred local improvement as a no-op or imply execution in a read-only review.
- **Refactor-level:** structural execution requires explicit applicable approval. Strong analysis may recommend it but does not authorize the rewrite.

Technology labels, file count or advisory gate warnings alone do not select Strong. No mandatory second full review or five-column table for a simple Standard no-op.

## Examine the actual quality problem

Check responsibilities, dependencies, errors, state, testability, persistence and relevant isolation in both modes. Use direct evidence and required project, host and specialist rules. Consult [shared principles](../../references/review-principles.md) only to resolve a specific evidence, authority or lifecycle gap. Reuse current principles. A review label does not prescribe an architecture or require extra sources.

Compare keeping the current design, local correction and structural refactoring when a real quality issue warrants alternatives. Prefer the option with credible maintenance, correctness and operational benefit at the agreed scale. A small patch that leaves repeated drift may be worse than an authorized structural fix; a framework without evidenced need may be worse than explicit code. State tradeoffs and verification, not a line-count preference.

Evaluate stable semantics, not superficial similarity: queries, refunds and cancellation may share field shapes but not retry, compensation or terminal-state meaning. Extract a common owner when stable repeated rules are demonstrably drifting; retain distinct boundaries where meanings differ. One caller alone neither justifies nor forbids an abstraction—its actual responsibility and complexity must justify it.

Remove accidental indirection, obsolete code or avoidable nesting only when behavior stays clear. Use meaningful names and comments for non-obvious intent, compatibility and failure boundaries; avoid comments that restate syntax. Preserve necessary explicit safety checks, recovery and tests. Do not deduplicate away authorization, data isolation, transaction semantics or error distinctions.

## Change and verify

Build the report from the judgments already made. Populate the applicable contract's required fields with actual results. Where it requires coverage counts, give each prescribed dimension one supported state, derive the totals, and distinguish dimension counts from independent root findings. Make attribution reconstructable with compact groups: FINDING dimensions and their roots; LIMITED/N/A dimensions and reasons; PASS dimensions and brief artifact-level support. Checking a topic or obeying read-only permission is not that support. Without a local coverage contract, keep the answer compact rather than inventing dimensions, tables or persistent records.

Check consistency once. Each PASS needs artifact evidence, limits stay attached to claims, counts follow the local contract, and recommendations, edits and executed checks remain distinct. Resolve contradictions or state precise gaps. Report once, even when delivery should stop.

Before an authorized edit, identify the owned files and expected behavior. Apply justified candidates, then inspect the resulting diff/read back and run risk-matched existing checks. Preserve public contracts, persistence behavior and project boundaries. Do not weaken assertions or safety to obtain green tests, add dependencies without permission, or reformat unrelated code. If verification fails, distinguish current change, environment and pre-existing failure; do not report success from test source alone.

On an unchanged repeat, inspect the previous result and current facts; reuse valid evidence and avoid manufacturing another refactor. Report selected depth, scoped evidence, material candidate dispositions, actual edits/no-op, executed verification, limits and next action. Claims of preserved behavior must match the available evidence, not merely absence of an observed failure.
