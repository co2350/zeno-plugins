# Frontend → backend adaptation

Treat an accepted page as evidence of interactions/constraints, not a finalized service design. Earlier requirements and labelled drafts are also valid inputs; a finished page is not mandatory.

## Existing system before proposed fields

Identify the user action, acceptance cases and actual expected outcomes. Separate Mock routes/fields/statuses from current contracts and confirmed business choices. Inspect existing endpoints/use cases, data sources, validation and tests before proposing a new aggregate API or insisting on new fields, locks, queues or services.

For each requirement consider business rules, authorization and data isolation, persistent state, transaction/concurrency boundaries, idempotency, cross-module orchestration, external side effects, audit and compatibility as relevant. Reuse proven capability. Establish a defect against an applicable requirement, invariant or direct correctness/security evidence; a more customary, stricter or preferred rule alone does not prove a violation. Where a proposed outcome leaves a boundary unspecified, state current behavior and a candidate rule with its compatibility and acceptance consequences, not an agreed obligation or prerequisite. Conversely, existing owner-side code does not excuse a proven defect. Compare a local fix and bounded restructuring by foreseeable total cost, not changed lines; an implementation recommendation is not scope authorization.

## Partial results, timeouts and side effects

Distinguish accepted, queued, committed, externally delivered and business-complete states. One changed status or a successful HTTP response may not prove all linked processing. Reuse existing permitted reads to verify each affected layer; missing evidence remains unresolved. Do not automatically replay writes, refund, compensate, synchronize payments or expand read permissions.

Keep page expectations negotiable where they depend on unconfirmed server semantics. Preserve confirmed goals and hard boundaries; propose the smallest sufficient fact/contract distinction, labelled as a candidate, instead of dictating an exact DTO. Backend ownership and client convenience both yield to actual cross-boundary compatibility evidence.

## Implementation and verification path

Explain existing reuse, true missing capability, affected application/domain/persistence/adapter boundaries and caller actions at the detail supported by available code. Do not force a framework's architecture onto another project. Include representative success, business/state/permission failure, concurrency, timeout/readback and partial-side-effect cases where applicable. Keep the premises of recommendations attached to their tasks and pass/fail expectations: a rule awaiting agreement must not become an unconditional test result. Characterize current behavior and branch proposed acceptance on the eventual decision rather than silently selecting a stricter rule. Preserve logical qualifiers and exception precedence when summarizing behavior: a missing intermediate state does not establish whole-use-case success. Keep every evidenced success precondition in outcome tables and tests. Distinguish supplied test reports from tests actually executed, and page acceptance from real service/end-to-end acceptance.
