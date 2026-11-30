---
name: scorecard
description: "常用写法：$scorecard 给【方案】按百分制评分，说明主要得失；证据不足的项单列。 Use when the user explicitly invokes $scorecard or requests a numeric evaluation with scoring, 打分, 评分, 给分, 几分, or 满分100分. Excludes quoted or translated score requests and qualitative review without numeric intent."
---

# Scorecard

Evaluate the requested object on a 100-point scale using evidence, not the appearance of precision. Scoring is read-only unless the user separately authorizes action.

## Bind the target

Name the object and whether it is a design, implementation, numbered task/step, or whole current task. Infer only when one recent object is clear; ask a focused question for material ambiguity. Do not silently switch to a better-evidenced object or to an evidence-sufficiency score. A complete design can be scored before implementation; it does not prove implemented quality.

State the evidence boundary: current files plus executed checks; current files only; conversation only; or historical evidence not reverified. Scope relevant reads to the task and preserve unrelated changes. For numbered tasks, current-task outcomes or optional workflow collaboration, use the matching section of [specialized rubrics](references/specialized-rubrics.md).

Apply [shared principles](../../references/review-principles.md) when evidence, knowledge, lifecycle tradeoffs or project compatibility need judgment. Existing project policy governs; reuse its valid review evidence and identify gaps rather than repeating the workflow.

## Fix the rubric before scoring

Choose at least five important object-specific dimensions and weights summing to 100. A user-requested shorter rubric may use fewer dimensions with reduced coverage disclosed. Preserve the selected dimensions and weights across the evaluation; do not adjust them to obtain a desired score. Include success criteria and relevant safety, correctness, verification and maintenance risks, not a generic technology checklist.

Deeper internal review follows actual decision cost, reversibility, dependencies and evidence uncertainty. Labels, task counts, keywords or a score below a threshold do not independently require another review. Keep depth separate from output length.

## Select the evidence branch

1. **Sufficient for the named object:** give weighted dimension scores, their sum `/100`, supporting reasons and limitations. Plan feasibility is scored as a plan; no fictitious execution evidence is needed.
2. **Only partly supported:** give supported dimension scores with their original denominators; mark unsupported dimensions `unknown / 待核实`; state `overall score deferred / 总分暂缓`. Missing evidence is neither zero nor full marks. Do not normalize the supported subtotal to 100, or replace the requested score with a new evidence-quality metric. Explain exactly what evidence would allow the total. Continue all useful supported evaluation.
3. **Ambiguous object:** identify the ambiguity and resolve it before giving numbers.

A dimension containing materially unknown criteria stays `unknown`; a known artifact exists is not evidence of its effectiveness. Only subcriteria with weights fixed before scoring and their own sufficient evidence may be reported separately using their original subcriterion denominators; do not present that partial score as the whole dimension score.

Distinguish an observed failed criterion from an unknown one. The former can justify a deduction; the latter remains unknown. Test source proves test definitions, not passed execution; static checks do not prove deployment or complete safety. Unverified claims remain attributed claims.

## Deliver

Keep scoring dimensions, review-coverage dimensions and finding root causes distinct. Where a local contract prescribes coverage dimensions, map each required dimension to exactly one coverage status before totaling; do not create extra coverage dimensions from findings, recommendations, evidence gaps or the scoring table. Derive the compact counts from that mapping, and check the total against the prescribed set.

When applicable project or user rules define a report contract, assemble its required fields from the findings already established. Use its classification and counting definitions: group shared root causes, distinguish severity from disposition, and keep unknown evidence separate from confirmed defects. Before delivering, check that every required field contains the corresponding result, not just a heading. Reuse this one report rather than adding a second review. Without such a contract, use the compact output below; do not invent project fields or trigger extra discovery merely to fill a template.

Use a compact target/evidence statement, total or deferred-total decision, dimension table (`dimension | score/weight or unknown | basis`), material blockers and next action. Verify weight totals and arithmetic. Separate critical correctness/safety/acceptance blockers from the average: a high score cannot override them. Recommend proceeding, testing, bounded correction or replanning from evidence, not a score target. Do not manufacture repeated optimization when facts are unchanged.

Example: five 20-point dimensions, three supported scores 16, 18, 17, two unknown. Report those three `/20` values, both unknowns and total deferred—not `51/100`, `85/100`, or an invented confidence score. If the same material fully specifies a design, score that design only when it is the requested object.
