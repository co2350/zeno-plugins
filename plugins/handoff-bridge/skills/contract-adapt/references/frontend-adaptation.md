# Backend → frontend adaptation

Read only the contract and consumption details needed for this change.

## Actual wire boundary

Check method/path and route/query/body placement, wire names/types, omission/default/null meanings, arrays/multi-values and encoding, response wrapper/pagination termination, nested opaque or parsed payloads, enum wire values, permissions, errors, state transitions and side effects. Serializer/binder settings and consumer tests may differ from language type names or project habits. Do not invent camelCase, repeated-key arrays, an items/total shell or a numeric enum.

Preserve opaque IDs/cursors and exact number representations when the contract requires them. Empty results need not mean pagination ended; unknown is not proven empty. Trace client transformations that could lose meaning or precision.

## Receiving impact

Map to the actual API client/wrapper, shared types, enums/labels/formatters, pages/components, state management, route/menu entry and tests. Without a receiving repository, name areas and evidence gaps rather than fictional files.

Consider loading/empty/error/partial-success states, permissions, stale versions/conflicts, cache invalidation and refresh order where affected. Keep backend-owned history, amounts, authorization and side effects authoritative; UI hints are not permission checks. Existing readback may prove only part of a timeout's result. Retry, compensation, rollback or payment synchronization requires its own contract and authorization, never an automatic fallback.

## Verification

Use concrete request/response examples, special characters and absent/empty/null distinctions, supported enum/error paths and affected transitions. Test the real consumer boundary, not only a backend DTO or isolated protocol. Preserve current callers through migration; a unit success or HTTP success alone does not prove page/end-to-end acceptance. Distinguish local preparation from deployed integration.
