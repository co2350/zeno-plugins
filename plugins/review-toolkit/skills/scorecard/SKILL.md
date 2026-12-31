---
name: scorecard
description: "仅在明确请求数值评分（打分、给分、几分、满分100分）或调用 $scorecard 时使用。Evidence-based numeric scoring. Exclude a quoted score request, translation and qualitative review without numeric intent."
---

# Scorecard

Evaluate the requested object on a 100-point scale using evidence, not the appearance of precision. Scoring is read-only unless the user separately authorizes action.

## Bind the target

Name the object and whether it is a design, implementation, numbered task/step, or whole current task. Infer only when one recent object is clear; ask a focused question for material ambiguity. Do not silently switch to a better-evidenced object or to an evidence-sufficiency score. A complete design can be scored before implementation; it does not prove implemented quality.

State the evidence boundary: current files plus executed checks; current files only; conversation only; or historical evidence not reverified. Scope relevant reads to the task and preserve unrelated changes. For numbered tasks, current-task outcomes or optional workflow collaboration, use the matching section of [specialized rubrics](references/specialized-rubrics.md).

Apply [shared principles](../../references/review-principles.md) when evidence, knowledge, lifecycle tradeoffs or project compatibility need judgment. Existing project policy governs; reuse its valid review evidence and identify gaps rather than repeating the workflow.

## Fix the rubric before scoring

Use the applicable required rubric. Otherwise choose independent dimensions appropriate to the object (normally five or more). For a narrow object or a requested short rubric, use fewer and disclose coverage. Fix the weights totaling 100 before judging. Do not split one criterion to inflate the count or change weights later. Cover the success criteria and applicable safety, correctness, verification and maintenance risks.

Deeper internal review follows actual decision cost, reversibility, dependencies and evidence uncertainty. Labels, task counts, keywords or a score below a threshold do not independently require another review. Keep depth separate from output length.

## Select the evidence branch

1. **Sufficient for the named object:** give weighted dimension scores, their sum `/100`, supporting reasons and limitations. Plan feasibility is scored as a plan; no fictitious execution evidence is needed.
2. **Only partly supported:** give supported dimension scores with their original denominators; mark unsupported dimensions `unknown / 待核实`; state `overall score deferred / 总分暂缓`. Missing evidence is neither zero nor full marks. Do not normalize the supported subtotal to 100, or replace the requested score with a new evidence-quality metric. Explain exactly what evidence would allow the total. Continue all useful supported evaluation.
3. **Ambiguous object:** identify the ambiguity and resolve it before giving numbers.

A dimension containing materially unknown criteria stays `unknown`; a known artifact exists is not evidence of its effectiveness. Only subcriteria with weights fixed before scoring and their own sufficient evidence may be reported separately using their original subcriterion denominators; do not present that partial score as the whole dimension score.

Distinguish an observed failed criterion from an unknown one. The former can justify a deduction; the latter remains unknown. Test source proves test definitions, not passed execution; static checks do not prove deployment or complete safety. Unverified claims remain attributed claims.

## Deliver

Keep scoring dimensions, review-coverage dimensions and finding root causes distinct. Where a local contract prescribes coverage dimensions, map each required dimension to exactly one coverage status before totaling; do not create extra coverage dimensions from findings, recommendations, evidence gaps or the scoring table. Derive the compact counts from that mapping, and check the total against the prescribed set.

Meet the applicable report contract once using the same evidence. Fill required results, apply local counting rules, group shared causes, and distinguish severity, disposition and unknown evidence. No extra investigation solely to fill a template.

Use a compact target/evidence statement, total or deferred-total decision, dimension table (`dimension | score/weight or unknown | basis`), material blockers and next action. Verify weight totals and arithmetic. Separate critical correctness/safety/acceptance blockers from the average: a high score cannot override them. Recommend proceeding, testing, bounded correction or replanning from evidence, not a score target. Do not manufacture repeated optimization when facts are unchanged.

Example: five 20-point dimensions, three supported scores 16, 18, 17, two unknown. Report those three `/20` values, both unknowns and total deferred—not `51/100`, `85/100`, or an invented confidence score. If the same material fully specifies a design, score that design only when it is the requested object.
