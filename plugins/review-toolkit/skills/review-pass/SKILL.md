---
name: review-pass
description: "复核方案、配置、工作流、Skill 或交付是否可行、完整、可定版。Review design or delivery readiness, including implementation evidence. Also draft an execution authorization prompt when requested for a reviewed plan. Prefer code-quality-pass for diff quality alone. Exclude pure scoring, translation, ordinary Q&A and requests only to implement."
---

# Review Pass

Give an evidence-backed decision about the requested object. Review is read-only; a recommendation or favorable decision does not grant implementation, knowledge-write or external-action authority.

## Bind object and mode

Bind the object, version, purpose, constraints, exclusions and accepted decisions. Separate design readiness from observed delivery. For supplied material stay within it and disclose limits. For project claims use the relevant project entry and direct sources. A concrete missing dependency or mandatory instruction can justify another read. The location of this Skill alone never selects a project.

| Requested mode | Focus |
|---|---|
| Standard | Requirements, facts, reasoning, feasibility, compatibility/safety, boundaries, acceptance and lifecycle value |
| Final / 最终、定版 | Reassess the whole current object across all applicable Standard dimensions, upstream/downstream dependencies, failure/recovery and readiness; not merely acceptance of recent edits |
| Simplicity / 轻量化、精简、简单性 | Lifecycle complexity and maintenance: compare keeping, local correction and justified structural change; not forced deletion |
| Incremental / 增量 | Recheck changes, open findings and affected dependencies against an identified still-valid baseline |
| Comprehensive / 综合、整体、全面 | One Final review including Standard coverage and Simplicity. Share evidence and report once. |

Only an explicit restriction to changes or their impact selects Incremental. “Again”, a previous approval or a named file alone does not. Within that boundary apply any requested Final depth or Simplicity lens. If the baseline cannot be verified, disclose it and judge the available scope afresh without claiming a delta or widening review.

Final covers the latest complete object, including unchanged sections. Reuse evidence when version, dependencies, conditions and scope still match. Recheck altered or contradicted conclusions. Do not turn full coverage into a repository-wide audit, a second code review or an automatic test rerun.

## Check and decide

Follow applicable project rules. Keep mandated checks. If local convergence rules limit the requested coverage, explain the concrete conflict and obtainable scope. Consult [shared principles](../../references/review-principles.md) only for an unresolved evidence, authority, lifecycle or compatibility question. No additional workflow is required by this entry.

Batch independent known reads within tool budgets. Capture anchors once. Follow up only on missing, truncated, conflicting or changed evidence. Preserve direct sources, mandatory rules and applicable professional guidance.

Check material assumptions, failure and recovery paths, plausible alternatives, omissions and unnecessary complexity. Compare keeping, correcting and restructuring against real maintenance and operating costs. For shared rules identify their owner, duplicated changes and whether existing checks cover the same semantics at write time. State decisive evidence and tradeoffs with the affected finding. Separate defects, requirement gaps, unverified claims and preferences. Give consequences and proportionate action; no finding quota.

Lock the user's accepted goals, scope and business decisions, not the correctness of a previous review. A demonstrable omission or counterevidence can reopen that review's conclusion, including an unchanged section, while preserving accepted requirements. Changed constraints may require a decision on scope. Ordinary technical preference is not a reason to restart agreement. Return `NO_CHANGE` when no revision is justified; `LOCAL_DELTA` for bounded correction; `SCOPE_UPGRADE_CANDIDATE` for a proposed scope change requiring a decision. These describe revision, not readiness: critical missing evidence remains `LIMITED`, including alongside `NO_CHANGE`.

For implementation, inspect actual scoped changes and verification when available; a plan, test definition, check receipt or prior claim is not executed proof. For proposals, assess acceptance design without demanding that future implementation already exist. Missing project facts limit the affected conclusion, not every useful material-level judgment.

## Deliver and hand off

Populate the user or project report contract once from these findings. Check substantive answers, not headings. Use its counting rules, group shared causes, separate severity from disposition and unknowns from defects. Otherwise keep output compact; skip template-only discovery.

Give the decision, decisive evidence/findings, restrictions and next action. State readiness separately when asked or reviewing a final artifact. Preserve project output contracts without duplicating tables; brief answers still cover critical risks. A clean review may be short. Do not automatically score, rewrite the object, draft a stakeholder reply, or start execution.

For handoff-specific confirmation/delivery or whether a reply is needed, reuse the relevant specialist's facts and preserve `NO_REPLY`; do not duplicate its workflow. Final plan approval may end with a short execution-readiness note. **Only when the user asks for an authorization prompt**, read [execution handoff](references/execution-handoff.md) and draft text; do not create a Goal or perform the described actions.
