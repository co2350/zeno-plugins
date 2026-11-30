# Reply Guidance

Read only when producing a REPLY_REQUIRED or EXPLICIT_REPLY response.

## Voice and Commitment

Write from the party represented by the user to the actual recipient(s), or neutrally if requested. Product, QA, or operations retain their own voice; repository location does not choose it. Include decisions and next actions, not the investigation narrative or internal knowledge IDs.

Draft only the matters selected by the entrypoint gate. In a review-then-reply task, complete necessary available checks first; for an explicitly limited wording task, preserve unknowns without adding investigation. If a check is blocked, explain the dependency to the current user before treating it as a request to another party. Local unfinished work is not an external obligation. A user-requested status reply may mention that work only at its evidenced state, with no invented start or completion.

Facts need evidence and commitments need authorization. A suggested action, a reported test, and a verified completed delivery are distinct. Correct the current team's proposal when warranted; ownership does not excuse defects or client incompatibility.

## Response Shape

Use only relevant parts, retaining useful source numbering:

1. Agreed outcome and confirmed constraints.
2. Existing support, a concrete gap, or the candidate mechanism needing correction.
3. One preferred, evidence-backed path and its responsible party.
4. A material open decision or evidence gap, with an owner.
5. Confirmation and delivery separately, followed by the actual next action.

When the reply asks for a change, read just the sendable paragraph: could the recipient, without the chat, tell what prompted the request, why it matters, and assess an alternative? If not, carry over the decisive observation and consequence from the review. If evidence is missing, narrow the request to the unresolved point rather than writing a confident diagnosis. This is not a reason to send a reply or append the internal review.

After agreement, an explicit reply can simply confirm scope and pending delivery; no invented additional signoff. For a correction, state what to change instead of dressing every action as a new business decision.

### Frontend to Backend

> 我们同意避免重复提交和并发覆盖的目标。依据现有契约与测试说明，当前保护已覆盖本用例，建议复用。版本字段或锁只是候选机制；若有未覆盖场景，请给出具体证据，再共同确认必要调整。本轮不把候选字段当作既有契约或接入前提。

Use those facts only when supported. Preserve backend-owned state/security/transaction evidence while stating real frontend consumption needs.

### Backend to Frontend

> 我们认可页面区分“未记录”与“明确没有”的需求。这项事实由后端表达，前端无需重建业务规则。建议统一语义；具体结构由后端结合兼容要求提出并共同确认。当前仍是方案，正式契约与验证待交付。

A verified client compatibility issue can invalidate the backend proposal. Correct it in first person; do not blame the consumer.

For QA, product, or operations, use the same concise shape but name the actual expectation, reproduction, business decision or environment evidence. Keep independent accepted items intact while stating the specific acceptance blocker.

## Status Wording

| Status/evidence | Wording |
|---|---|
| Scope closed, implementation pending | `已确认、待开发；待确认：无。` |
| Naming delegated, meaning agreed | `语义已确认，字段名实施时定稿，正式契约待交付。` |
| Current support evidenced | `当前已支持…（依据相应材料）；部署状态另列。` |
| Candidate only | `建议／候选…；尚非正式契约。` |
| Confirmed defect | `现有行为与已确认规则不一致，按缺陷修复处理。` |
| Open material premise | `待确认：<具体语义、证据或选择>；责任方：<party>。` |
| Current-side check/work pending | `先核对／处理 <具体事项>；本轮暂不生成对外回复。` This is not a confirmed NO_REPLY closure. |
| Release proof missing | `范围确认保持有效；目标环境证据待补，发布验收未确认通过。` |

Report support, deployment, integration and acceptance independently. `已部署、待联调` requires target-environment deployment evidence. Missing delivery is not a new scope choice; a sender's completion claim alone is not acceptance.

## Self-Check

Current-party voice is correct; facts/goals/hard constraints/candidate mechanisms are distinguishable; agreed scope is not reopened by routine delivery; owner findings and consumer constraints are evidence-backed; no invented tests, fields, decisions or commitments. NO_REPLY has no sendable draft, and an explicit no-draft request is honored. A gap was not automatically assigned to the recipient; explicit drafting did not bypass required checks, repeated applicable evidence or turn a planned action into a claimed ongoing one.
