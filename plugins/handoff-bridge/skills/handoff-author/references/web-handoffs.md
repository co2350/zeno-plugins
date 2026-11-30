# Web handoff production

Read only the direction relevant to the request. Preserve the project's actual wire and workflow conventions.

Present source-established wire behavior as fact, not a question asking whether the shown endpoint or encoding exists. Keep genuine new product choices, compatibility conflicts and missing environment evidence distinct.

For consequential writes, include the supported uncertainty in the material itself. For example, a fresh-ID create without a documented idempotency or attempt-correlation guarantee may already have succeeded after a lost response; another create can duplicate the resource, and a list may not identify that attempt. Do not replace this consequence with "ask the backend whether retries are risky". Preserve a supported safe retry path where one exists; this example is neither a universal ban nor a requirement for new infrastructure.

## Backend → frontend

For each affected boundary establish actual method/path, route/query/body placement, wire names/types, required/omitted/default/null meanings, multi-value encoding, response wrapper and pagination termination, enums, permissions/errors, state transitions and side effects. Use serializer/binder settings and a focused contract/source/test extract where they matter; a language type or internal enum alone does not establish its JSON form.

New interfaces or structural changes need the complete affected consumer-facing shape and minimal request/response examples, not just a list of added fields. For a compatible field addition where the old contract is available, include that field and its effects without repeating the whole schema. Treat opaque identifiers/cursors as opaque unless the contract explicitly gives ordering/decoding semantics.

Separate server-owned authoritative facts from optional presentation suggestions. Do not instruct the frontend to reconstruct backend state, amounts, permissions, history or completion from incomplete client clues. Explain empty versus unknown, partial success, conflicts, timeout readback and safe retry only when supported by this use case; no universal retry or rollback mechanism.

State what callers change or retain, what they can prepare now and what later integration actually depends on. Report source implementation, tests, deployment and browser/end-to-end acceptance separately. Swagger/OpenAPI is an evidence source or targeted fallback, not a mandatory second reading if this material is sufficient.

## Frontend → backend

Express page/user goals, actual interactions, acceptance cases, UI constraints and error/partial-result expectations. Identify what page acceptance proved and what remains Mock or untested. A proposed route, DTO, status, lock, version or security mechanism remains a candidate unless confirmed by the appropriate owner.

A useful change request names the frontend observation, not a guessed backend diagnosis. For example, **only if those facts were verified**: “在撤回入口，列表里两条记录都显示‘已提交’，一次撤回成功，另一次被拒。前端不能仅凭这个状态判断该不该显示按钮。请核对现有契约是否已有可用的操作权限；如有，我们直接使用。否则需要能区分这两种情况，字段名和实现方式不限。” This establishes a need to distinguish the cases, not why the server rejected a request. Identifying a skipped item does not establish that retry is appropriate or safe; do not promise retry as part of acceptance without separate evidence. Check what the sender can already verify before asking the backend.

Provide enough for the backend to examine existing reuse, data sources, business rules, authorization, persistence/transactions, side effects, compatibility and verification. Ask targeted questions about material unknowns instead of demanding exact new fields or infrastructure. Frontend convenience does not override server security or business invariants; backend ownership does not override proven consumer compatibility.

A finished page is a supported starting point, not a prerequisite for all handoffs. A well-labelled requirement or draft can be sent for discussion before any DTO exists. Preserve the goal while inviting owner-side proposals that meet it at lower foreseeable lifecycle cost.
