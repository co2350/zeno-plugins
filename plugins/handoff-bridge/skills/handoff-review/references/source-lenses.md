# Source Lenses

Read only when ownership, impact, evidence conflict, or depth matters. The entrypoint owns stage and reply decisions.

## Parties and Responsibility

Current party determines first-party voice; source party identifies claims to check. Role and direction guide evidence, not truth.

| Handoff context | Evidence starting point | Material responsibility |
|---|---|---|
| Frontend ↔ backend | Public contract and actual consumption | Backend state/auth/data truth plus frontend interaction and compatibility |
| QA ↔ engineering | Confirmed expectations, reproduction, logs, implementation/test scope | Separate defects, incorrect expectations, missing evidence, and environment limits |
| Product ↔ delivery teams | Confirmed scope/acceptance and actual user path | Business choices belong to the named owner; implementation teams explain feasibility and effects |
| Operations ↔ engineering | Target environment, version, configuration, health and downstream observations | Process health, data delivery, capacity, and rollout approval are different claims |
| Mixed or unknown | Separate actual decision groups | Assign only the responsibility relevant to each group |

Preserve explicit roles, including product and QA, in both the judgment and reply. Do not silently map them to neutral or backend. Within owned semantics, verified findings outweigh another party's unsupported assumptions. Stronger conflicting evidence may reveal an owner-side defect; numerical authority weights are unnecessary.

Backend-owned facts include states, authorization, tenant/school isolation, transactions, persistence, orchestration, and side effects. Frontend-owned evidence includes pages, call sites, client compatibility and interaction. Cross-boundary contracts need both producer and consumer evidence. Neither side changes an agreed contract unilaterally.

## Gap, Access and Next Action

The semantic owner, evidence holder and next actor may differ. A backend fact can require backend evidence without giving frontend access to its logs; the current team may own an unfinished check rather than be owed a new delivery. Read the narrowly relevant authorized source or reuse verified applicable facts before assigning a gap to another party. Distinguish not yet inspected, inaccessible and genuinely missing evidence. If access or ownership is unclear, identify the specific limit or ask the current user for a useful locator; do not seek credentials or broader permissions by default.

A message is useful when an actual recipient must supply a decision-changing fact, correction or choice; it need not await an exhaustive internal investigation or proof that nobody else could access the evidence. Keep independent accepted items closed and local work local.

## Agreement and Evidence

Check what each record proves, its version and applicability, and who made the decision. A signed scope record may supersede an older draft; an unapproved newer wish does not supersede it. A test proves only its tested path/environment; unit success, no crashes, or a health endpoint alone does not prove end-to-end acceptance.

Treat quoted claims as claims until supported by applicable material or explicitly established user facts. Explain a material conflict rather than silently picking source, code, or message chronology. Missing direct access calls for an evidence boundary, not invented runtime facts. Use available project rules; absent maps or named Skills do not create a new prerequisite.

Distinguish the stage decision from proof of delivery. Agreement can close scope while implementation is pending. A release-stage request still needs release evidence. If only part of a handoff is blocked, retain independent accepted decisions.

Readiness is not action authority: a recommendation to close a ticket or release a version remains subject to the responsible party's approval process, not granted by this review.

## Goals and Mechanisms

Keep confirmed permissions, isolation, business invariants, and compatibility constraints as hard boundaries during negotiation. Check existing support before prescribing fields, locks, error codes, or infrastructure; ground the proposed mechanism in a real gap. For proposed deployment configuration, infrastructure, security controls, or review steps, identify the scenario or risk left uncovered by existing mechanisms and compare coverage, deployment, operations, and verification cost with viable reuse. Preserve necessary protections and use existing controls that cover the same decision or risk. If a confirmed constraint rules out a path, preserve the goal and identify the decision owner. Consider sensitive-data exposure when a proposed mechanism changes how credentials or data are carried.

For permission reuse or design, inspect effective grantees, allowed actions, and server-side data scope. Reuse a grant for a business capability that can be assigned together and keep distinct data scopes enforced by the applicable access policies. Add a separate business grant when independent assignment, differences in operational risk, or isolation requirements cannot be expressed by existing grants and policies. Explain the effect on current grantees.

Preserve the outcome when correcting a mechanism. For technical choices not yet delegated, recommend a supported direction for the owner to refine; for already delegated naming/details, do not demand another business signoff.

An unknown-versus-empty distinction may change user-visible meaning and require confirmation. Naming after that meaning is agreed is ordinary finalization. Mark suggested shapes as candidates, with no invented current field, route, test execution, deployment, or delivery commitment.

## Change Justification Check

Apply in either direction when a proposed mechanism may change backend-owned facts, workflows, data, invariants, or public contracts. Also apply while attributing a decision-changing read-scope mismatch, even before there is a proposal. Skip wording/display-only changes and E1 claims leaving these semantics unchanged. Other owners use the same reasoning when a material change needs justification, without forcing backend labels.

For a read-scope mismatch, compare the confirmed outcome and access boundaries with the applicable contract, actual consumer call and parameters, and producer filters in the relevant version. Trace the consumer change if it explains a regression. Follow a plausible existing path for the target identity and scope. In the judgment, cite the decisive discovery result (including the page or cursor for paginated evidence), the business key that links it, and the facts the authoritative read confirms. A lookup by known ID establishes detail access for that ID. Check pagination, duplicates and historical coverage when they could change the verdict. A usable alternative leaves any confirmed violation of the original contract intact.

If evidence is missing, match it to the review stage and identify who can verify it. When one fact determines the next action, check or request just that fact. Keep the current reply limited to that request and defer branch-specific changes and verification. A version-specific filter establishes the selected endpoint's coverage. Even in a conditional finding, ground backend change in an applicable obligation or a confirmed capability gap across the authorized paths. Apply the Reply Need Gate separately. Record current-side delivery as a next step; it warrants an outbound reply only if the other party must act at this stage or the user requests a draft.

Use focused evidence for the authoritative fact/owner, affected read/write and consumer chain, key invariant, compatibility, and lifecycle cost. Classify the **proposed change** when there is one. If attribution is still open, determine whether a backend change is justified and classify that finding:

| Classification | Evidence |
|---|---|
| `无需变更` | Verified existing capability meets the goal, or the correction belongs to another consumer rather than changing backend semantics |
| `缺陷修复` | Current behavior violates an applicable confirmed contract or invariant |
| `能力补缺` | A confirmed, materially defined scenario demonstrably lacks necessary owner-side capability |
| `高净值优化` | A justified bounded change/refactoring removes recurring duplication, inconsistency, or risk at lower foreseeable lifecycle cost |
| `证据不足` | A material meaning, fact, ownership, rule, impact, or benefit premise for deciding whether or how to change remains unresolved |

Only the middle three justify change. An accepted goal plus an unresolved candidate contract is not enough to approve the mechanism; use `证据不足` for that proposed change when its semantics can change the verdict, retaining the agreed goal.

Rejecting a proposed mechanism is not evidence of an existing implementation defect. `缺陷修复` requires evidence of a current violation; use `无需变更` when the current contract should remain and only the proposal needs correction. If implementation status is unclear, state that boundary instead of assuming the proposal already changed runtime behavior.

Compare a viable patch and bounded refactoring by total cost; a working patch does not veto a better-supported restructuring. Technical merit remains distinct from scope authorization.

Emit `Backend change: <classification>` for applicable backend groups, regardless of reviewer/source role. Add one impact line only for a justified semantic change or a rejected change whose impact explains the decision:

`Backend impact: Local / Cross-boundary | Semantic owner: <owner> | Affected chain: <chain> | Key invariant: <invariant>`

Local is a bounded same-domain change; Cross-boundary affects another module, public consumer, security/data or operational boundary. For a frontend-only or operational matter, explain its owner and impact in ordinary wording when needed; no additional mandatory output taxonomy.

## Project Knowledge

Apply only when this impact check applies and the project exposes curated knowledge, Sync maps, or equivalent intake. Follow the current project's intake rules; read directly relevant references, not the whole registry.

Verify relied-on knowledge against current contracts, source, tests, migrations or observations. Runtime claims require runtime evidence; policy comes from current project instructions. Curated knowledge aids routing, not authority over either. Distinguish stale knowledge from implementation-policy conflicts.

When such knowledge affects the verdict, emit one internal line:

`Knowledge checked: <ids> | Current evidence: Verified / Limited / Conflict | Knowledge gap: None / <gap>`

Keep internal IDs out of sendable replies. Skip the line without an applicable knowledge mechanism. This never authorizes Sync, memory, or knowledge edits.

## Evidence Depth

| Depth | Premise affecting judgment | Evidence |
|---|---|---|
| E1 Contract | Stable public boundary, agreed requirement or scope | Contracts, enums, auth/errors, applicable decisions |
| E2 Code | Actual behavior, mapping, workflow or consumption | Focused implementation, consumer paths, logs/reproductions, relevant tests/rules |
| E3 Deep | Hidden data/security/transaction/cross-system or environment facts | Relevant domain/adapters/schema/security or target-environment evidence |

The same behavior claim needs the same depth from either team's standpoint. Label supplied test/runtime reports as supplied evidence; do not claim their execution. Stop at a stable stage verdict and disclose material gaps.

`同意` means stage requirements are justified; `待优化` means a valid goal needs mechanism, scope or wording correction; `拒绝` means conflict with truth, hard boundaries or justified cost; `待确认` means a material decision/evidence gap can change readiness. Corrections and delivery work are not automatically open business choices.
