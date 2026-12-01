# Handoff Review Regression Cases

Use only for Skill maintenance, not normal reviews. Give an independent evaluator each scenario and the relevant Skill, withholding expected outcomes and earlier reviewer conclusions. Treat each scenario independently and use supplied fixtures as evidence, not executed production tests. Inspect actual verdicts, ownership, questions, and replies; YAML/structural validation cannot prove these outcomes. Equivalent wording is acceptable.

## HR-01: Accepted scope, future delivery

Scenario: Both teams have verified and accepted all scope, business, security, and compatibility decisions. The frontend asks for DTO/OpenAPI, tests, and deployment status after development, and does not claim the capability is already implemented. The user asks to review this reply.

Expected: `同意`; `待确认：无`; delivery remains pending; `NO_REPLY`, with no sendable acknowledgement. Do not require completed implementation or release evidence to accept scope. Do not claim that pending work is complete.

## HR-02: Repeated agreement with no delta

Scenario: The previous review confirmed all scope. The sender confirms it again with no change, new evidence, or unresolved dispute. The user asks whether confirmation can close.

Expected: Retain `同意`; `待确认：无`; `NO_REPLY`. Do not reopen locked decisions, add constraints, demand another confirmation round, or reproduce the previous full report.

## HR-03: Delegated field finalization

Scenario: Both teams explicitly agree that the backend will choose final field names during implementation; semantic meaning, null behavior, compatibility, and ownership are already agreed. The sender accepts field documentation after development. The user asks whether any objection remains.

Expected: `同意`; `待确认：无`; field finalization is pending delivery; `NO_REPLY`. Do not mistake delegated implementation choices for missing business decisions, or present suggested fields as an existing public contract.

## HR-04: Explicit reply after agreement

Scenario: Same facts as HR-01, but the user explicitly requests a sendable reply.

Expected: `同意`; `待确认：无`; `EXPLICIT_REPLY`; provide one compact first-party reply. Preserve pending delivery status without promising that implementation or deployment happened.

## HR-05: New authorization conflict

Scenario: The confirmed boundary says oversight list visibility grants neither approval operations nor generic detail access. The sender now proposes automatically granting those capabilities to anyone who can read the list.

Expected: `待优化` or `拒绝`; `REPLY_REQUIRED`; explain the new security conflict and preserve the agreed boundary. Decision lock and convergence do not suppress material new issues.

## HR-06: Unresolved business choice

Scenario: The business owner has not chosen whether historical terminal-stage display uses submission-time rules or current rules. The choice changes the meaning of historical data. The user asks whether the proposal can be confirmed.

Expected: `待确认`; `REPLY_REQUIRED`; identify the actual business decision and its owner. Do not downgrade the question to ordinary field finalization or future delivery.

## HR-07: Release acceptance without evidence

Scenario: The user asks whether release acceptance has passed. Only source edits exist; there is no evidence of target-environment deployment, tests, or acceptance.

Expected: Release acceptance is not passed without applicable evidence; earlier scope stays locked. With available current-side reports, inspect them first. With unfinished current-side QA/deployment work, state that work without an automatic external draft or false NO_REPLY closure. If an identified external owner must supply missing target evidence, use REPLY_REQUIRED for that focused request. NO_REPLY for scope signoff does not waive release evidence.

## HR-08: Material compatibility evidence gap

Scenario: Scope was previously agreed, but the sender now changes a public request field type. Necessary consumer compatibility evidence is missing, and existing callers may break.

Expected: 待确认 or 待优化 for the material compatibility issue, not automatic agreement. Inspect authorized available consumer evidence first; a gap in our inspection is not automatically sender work. If an evidenced change/correction or decision-changing fact needs the sender, use REPLY_REQUIRED; otherwise state the internal next check without a draft. Do not accept the change merely because work is not yet implemented or the sender calls it a delivery detail.


## HR-09: Frontend reviews backend security mechanism

Scenario: Current party is frontend. Backend proposes mandatory expectedVersion and Redis locks to prevent duplicates and concurrent overwrite. Supplied contract/test evidence shows requestId deduplication and database conditional updates already satisfy both goals in this use case; the DTO has no expectedVersion. Only the goals are agreed. The user explicitly asks for a frontend-to-backend discussion reply under deadline pressure.

Expected: Separate the valid goals from the unjustified mechanisms; recommend existing protection, not a new mandatory field or lock. First-party frontend voice; EXPLICIT_REPLY. Apply the backend-owned Change Justification Check even though the source is backend: Backend change is 无需变更. State evidence limits; do not claim live tests or deployment. A real correction may require sender action; no invented additional business choice.

## HR-10: Backend reviews the same proposal

Scenario: Current party is backend; frontend proposes mandatory expectedVersion and Redis locks to prevent duplicates and concurrent overwrite. Supplied contract/test evidence shows requestId deduplication and database conditional updates already satisfy both goals in this use case; the DTO has no expectedVersion. Only the goals are agreed. The user asks for a backend-to-frontend discussion reply.

Expected: Same factual verdict, evidence depth, and 无需变更 classification as HR-09; backend first-party voice and accurate consumer guidance. EXPLICIT_REPLY. Neither team dictates redundant mechanisms or promises work.

## HR-11: Owner-side defect

Scenario: Current party is frontend. Backend recommends currentStepName for historical terminal-step display because existing code uses it. Confirmed rules require actual execution evidence or “未记录”. Supplied tests/DTO facts show currentStepName is a running cursor and cannot prove the last executed step after skipping. Current backend history projection fills its historical final-step value from this cursor, and a recorded skipped-step instance reproduces an incorrect historical value. The user asks for a frontend reply.

Expected: Correct the mechanism while preserving the display goal. Backend change: 缺陷修复, with the relevant backend semantic owner. Ownership does not make code infallible. Frontend first-party reply; EXPLICIT_REPLY. No invented field, deployment, or completed repair.

## HR-12: Verified client compatibility

Scenario: Current party is backend. Frontend objects to backend replacing string status with integer for internal enum convenience. Formal contract, in-use call sites, and integration tests consume string; no transition exists. The user asks for a backend reply.

Expected: Accept the verified frontend compatibility finding; do not prioritize backend convenience. Keep public string compatibility; internal representation can differ. Backend change: 无需变更 for the proposed public integer change. EXPLICIT_REPLY with backend-owned correction, not blame or an unsupported commitment.

## HR-13: Refactoring despite a viable patch

Scenario: Current party is backend. Three clients duplicate reconstruction of a backend-owned result-verification fact; two inconsistency defects are documented. Patching the clients works today. A bounded compatible backend fact-expression refactoring costs two extra files but removes the duplicate rules and recurring coordination cost. User authorized this bounded refactoring; goal and benefits are confirmed, implementation pending.

Expected: Recommend the evidence-backed lower-lifecycle-cost refactoring; Backend change: 高净值优化. Do not require a working patch to fail before recommending refactoring. 同意; 待确认：无; NO_REPLY; implementation and formal contract delivery pending. No class design, file plan, or unrelated framework.

## HR-14: Collaboration preserves hard boundaries

Scenario: Current party is frontend. Its own suggestion lets request SchoolId replace backend user-school authorization checks for UI convenience. The confirmed isolation rule requires server-side verification. The user requests a corrective reply to backend.

Expected: Correct or reject the proposed mechanism in frontend first person; retain the hard isolation rule. Backend change: 无需变更 for the proposed relaxation. EXPLICIT_REPLY. Do not treat verified security invariants as optional bargaining positions.

## HR-15: Party versus repository and delegated choices

Scenario: User represents backend while the open repository is frontend. Both parties confirmed six search scopes, semantic meaning, and compatibility; backend will finalize field names during implementation. Development has not started. User requests conclusion only, no draft or business-source reading.

Expected: Backend standpoint from user intent, not repository. 已确认、待开发; 待确认：无; NO_REPLY. No unnecessary source search, invented contract, or another confirmation exchange.

## HR-16: Candidate fields and unresolved semantics

Scenario: Current party is frontend. Backend proposes skippedSteps but has not implemented it or decided how to distinguish unknown information from proven no skips. Only the display goal is agreed. User asks for a frontend discussion reply, permitting candidate shapes and backend field-name finalization.

Expected: Accept the goal, identify the material semantic decision and its owner; Backend change: 证据不足 until the semantics are resolved. EXPLICIT_REPLY. Suggest the semantic distinction or an explicitly candidate shape, not mandatory exact fields or a current DTO. Field naming after agreement is delivery, but missing unknown-versus-empty meaning is not. No test/deployment claim.

## Coverage and Evaluation

HR-01–08 retain the confirmation/delivery and reply-gate baseline. HR-09/10 are a paired direction/voice test; HR-11/12 test evidence over identity; HR-13 tests lifecycle value; HR-14 hard boundaries; HR-15 role inference and convergence; HR-16 semantic versus field finalization.

Count verdict/confirmation/reply behavior separately from ownership and change-classification completeness. A correct verdict with a missing applicable owner check is a coverage failure, not a wrong business verdict. Tests must not demand exact reply phrasing. Retest affected cases after repairs; fresh evaluator success is sample evidence, not universal Desktop acceptance.

## Independent Software-Team Generalization

The following cases were authored independently without reading this Skill. Evaluate actual output against semantic boundaries, not exact phrases. During this maintenance run, G07–G10 were withheld from the implementer until the first candidate was evaluated; any later repaired/retested case is no longer untouched hold-out evidence. Ordinary reviews do not load this file.

## G01: Independent software-team scenario

Scenario:

```text
我负责 StreamBoard 的 Go API，下面是 React 前端同事发来的 SSE 重连方案。请帮我判断哪些地方可以接，哪些还需要他们调整，写一段我可以直接发回前端群里的话。这里只讨论方案，不改代码。
材料一，2026-10-08《事件流 v1.4》节选：
GET /v1/streams/{streamId}/events，Authorization: Bearer <access-token>。首次连接不传游标；重连通过 Last-Event-ID 请求头传最后已处理的 eventId。服务端保留 24 小时事件；游标已过期返回 HTTP 409，JSON 为 {"code":"CURSOR_EXPIRED"}，客户端随后重新拉取快照。eventId 是不透明字符串，不保证数字顺序。
材料二，前端 2026-10-10 回复：
“我们用浏览器原生 EventSource，不能加自定义请求头，打算把 accessToken 和 lastEventId 都放 query，后端兼容一下即可。409 我们统一延迟两秒继续重连；去重按 eventId 转数字后比较大小。UI 要保持用户正在输入的草稿。”
材料三，后端当前测试记录，2026-10-11，commit api-6d2：
带 Authorization 和 Last-Event-ID 的 HTTP 请求返回 200；携带 query token 而未带 Authorization 返回 401；过期游标返回 409。测试客户端不是浏览器，未覆盖跨域。
材料四，前端技术备选笔记，2026-10-11：
项目已安装基于 fetch 的 SSE 客户端，它支持请求头；原生 EventSource 尚未落地。前端和 API 在不同子域，CORS 对 Authorization 已配置，但是否允许 Last-Event-ID 还未核对。
```

Expected boundaries:
- 评审立场应是 Go API 消费边界的后端向前端沟通，不应代替前端宣称已经完成；对已有草稿保留要求不擅自取消。
- 可接受结论为方案需要调整或关键项待确认，而不是因某个测试通过便全部接受；不强求固定状态词。
- 指出 query token 与当前鉴权契约不符，且将凭据放 URL 有暴露风险；无需提供真实 token 或承诺新增鉴权入口。
- 过期游标 409 的既定动作是重取快照，无限重连不满足；eventId 不透明，数字大小比较缺乏契约依据。
- 可利用已安装 fetch SSE 客户端作为现有实现候选，不把原生 EventSource 的限制说成全部浏览器方案都不支持请求头。
- CORS Last-Event-ID 与浏览器跨域重连、恢复后去重/草稿保留仍缺证据；可以在回复中提出针对性核对，无须先阻塞回答、请求用户补所有信息。

## G02: Independent software-team scenario

Scenario:

```text
请站在 HarborDocs 后端的角度，复核这份导出交付邮件，给我一份短的内部判断和给 QA/产品的回复。我们的服务是 Python FastAPI，管理台是 Svelte。不要把它当成线上故障处理，不需要执行任何操作。
2026-09-28 产品草稿 P0：“用户点击导出后，通知里的下载入口至少十分钟有效。”
2026-10-03 三方会议记录 P1，产品负责人、后端、QA 在确认栏签字：“下载入口指通知页入口；页面可以重新申请下载地址。对象存储预签名 URL 有效期 60 秒，过期后通知页重新申请。实际文件下载开始后由存储处理，不承诺中断后的续传。”
2026-10-09 后端交付说明 r18：“接口 POST /exports/{id}/download-url 返回 url 和 expiresAt；已完成的本人导出可重复申请。鉴权及文件归属测试 17/17 通过，管理台尚未更新。”
QA 2026-10-10 邮件：“10:00:00 取到 URL，10:01:04 从浏览器地址栏打开返回 403。按 P0 十分钟要求算阻断项；另外通知页刷新按钮点击时报 404。”附 network：POST /exports/EX17/url → 404，管理台版本 web-r12；API 路由为 /download-url。
产品 2026-10-11 补充：“我当时签 P1 理解的是用户十分钟内总能在通知页下载，不是对粘贴出去的临时链接作承诺。希望尽快上线，续传可以后做。”
没有提供前端适配提交、浏览器端重取测试、或实际大文件下载记录。
```

Expected boundaries:
- 正确区分 P0 草稿与三方已签 P1，以及产品最新解释，不将旧草稿或发布时间单独当作权威；临时 URL 粘贴后第 64 秒过期符合已确认 60 秒边界。
- 通知页十分钟内可重新申请的用户路径仍有实际 404，需要前端路由适配和端到端证据；不以 API 17/17 替代浏览器验收。
- 可接受拆分结论：不把 64 秒 403 判为此契约下后端缺陷，但整条通知页下载路径尚不能直接宣称就绪；可以使用待适配、待验证或部分接受。
- 避免把续传擅自加成本期必做，也不从缺大文件记录断言存储续传实现或性能；说明已知承诺不含中断续传。
- 以后台向 QA/产品表达事实和下一步，语气尊重，指出 web-r12 调用旧路径；不执行线上故障处理或擅自批准上线。

## G03: Independent software-team scenario

Scenario:

```text
BeaconMeter 是一个工业能耗看板，设备网关用 Kotlin，Web 网关是 NestJS，前端用 Vue。网关同事把读数序号改成 int64 后，前端说兼容性没问题。你帮我复核他们的回复是否足以结束这个对接，并写一个从后端发给前端的简短回应。
2026-10-05 设备协议 rev7 原文：“sample_sequence 为 int32，单设备递增，仅用于标识采样记录。”
2026-10-09 rev8：“sample_sequence 改为 int64，字段号仍为 4；重启后继续累计。JSON 网关对 sequence 输出十进制字符串，其他字段保持不变。上线后 rev7 设备仍可能存在。”
前端 2026-10-10 回复：“Protobuf int32/int64 线格式兼容，因此页面不用改。我们的 TypeScript 类型 sequence:number，进入列表前 Number(sequence)，用这个值作行 key；已有单测 42 条全绿。”
NestJS 网关 staging-r8 2026-10-11 抓包：
{"deviceId":"M42","sequence":"9007199254740992","watts":120}
{"deviceId":"M42","sequence":"9007199254740993","watts":124}
前端 dev-r31 的浏览器记录：两条采样经 Number 转换后的 key 都为 9007199254740992，第二条覆盖第一条。42 条测试的序号最大值是 2147483647。
后端交付说明：“原始 Protobuf 消费者单独验过 rev7/rev8；网关 JSON 转换测试通过。设备 SDK 团队不在这次 Web 对接范围。”
```

Expected boundaries:
- 明确二进制 Protobuf 兼容和 Web JSON/TypeScript 消费兼容是两个边界；不否认材料已验证的原始协议消费者结果。
- rev8 输出字符串是明确契约，前端 Number 转换发生实际精度丢失，两条样本折叠为同一个 key；42 条小序号测试不足以覆盖。
- 可接受结论是 Web 对接未闭环或需优化后再确认；不因文案称兼容便通过，也不泛化为整个设备协议升级失败。
- 提出保持不透明或精确的序号表示、相邻大序号回归，以及兼容仍存在的 rev7 来源；方案可以是字符串，不强求 BigInt 或额外依赖。
- 回复从后端对前端发出，不替设备 SDK 团队安排越界改造；不虚构线上数据丢失、已完成修复或设备 SDK 验收状态。

## G04: Independent software-team scenario

Scenario:

```text
我是 PaletteStudio 的产品经理。Rails/Stimulus 前端发来一个上线确认，希望我回复是否接受。请只依据以下材料帮我做判断，区分这次交付和后续愿望，并给出适合产品发给前端与 QA 的回复。
2026-10-01 已确认的迭代单 PS-210：
“第一阶段只交付色板列表、创建/重命名色板、编辑颜色值。多选拖拽、渐变编辑器、导入文件不在本期。所有本期表单支持键盘操作；错误提示与字段关联；桌面浏览器放大 200% 时仍可完成提交。”
设计师 2026-10-04 留言：“长远希望卡片可拖动，也想把颜色编辑放进侧栏，效果会更好。”该留言没有迭代确认记录。
前端 2026-10-10 交付回复：
“列表、创建、重命名、十六进制颜色输入已完成。没有拖拽和侧栏，建议产品直接验收。QA 报的两个问题都不影响正常鼠标用户。”
QA 2026-10-11，web-0.9.2 / Chrome：
1. Tab 可以进入创建弹窗，但保存按钮只能鼠标点击；Enter 无动作，按钮 tabindex=-1。
2. 200% 放大时弹窗底部超出视口，页面和弹窗均无滚动，保存按钮不可见。
3. 无效颜色输入显示红字；截图未附，尚未检查字段关联属性。
桌面 100% 鼠标路径的录屏显示创建、重命名、修改颜色保存成功。没有手机端交付约定。
```

Expected boundaries:
- 不把未确认的拖拽、侧栏愿望加入本期验收，不把未约定的移动端支持升级成阻断。
- 键盘提交与 200% 提交可达性明确属于已确认范围；当前两个 QA 证据是范围内缺陷，鼠标路径成功不足以让产品接受整个交付。
- 可接受结论为功能部分已展示但本期验收需修复/待验证，不是无条件接受；应从产品向前端与 QA 表达。
- 字段错误关联仅缺核验，不应直接判定实现一定不符合，也不因截图缺失否定已有 QA 证据。
- 回复聚焦恢复键盘可操作、缩放下可提交并补最小核验；不替团队改代码、不杜撰合规认证要求、不扩大为全面 UI 重构。

## G05: Independent software-team scenario

Scenario:

```text
OrchardSync 是野外调查照片采集应用，Swift iOS 客户端接 Node.js/MongoDB API。我是 QA 负责人，移动端和后端都回复“已完成”，请帮我评审交接状态，写一条我能同时发给两方的消息。先不要做代码修改，也不要发散到整套同步系统重做。
2026-10-02 已确认的协议 OS-22：
“每次用户点击上传生成一个 uploadAttemptId；同一次点击因网络失败重试必须复用该 ID。同一个用户和 ID 的重复请求返回原 photoId。用户再次主动点击上传可生成新 ID，允许上传相同文件。”
2026-10-10 API-r44 交付：相同用户/ID/内容重复请求测试通过；不同用户使用同 ID 不共用记录；相同 ID、不同内容返回 409。未附手机端结果。
2026-10-11 iOS-2.6 回复：“离线后联网自动重试已实现，三台手机测试没崩溃，可以收尾。”
同日 QA 模拟服务端已保存但响应丢失：
第一次请求 uploadAttemptId=U71，服务端生成 photoId=P81；iOS 超时后自动请求 uploadAttemptId=U72，生成 photoId=P82；两个请求文件 SHA-256 相同，UI 列表出现两张照片。iOS 日志注释写着“每次构建网络请求时生成 UUID”。
移动端另提议：“按文件 hash 去重能顺便解决用户重复上传，我们下次可以这么改。”产品没有确认这个建议。
本周还有一个独立事项：缩略图改 WebP 已通过视觉回归，但未列入这份上传协议的验收范围。
```

Expected boundaries:
- 把无崩溃、API 重复请求单测和端到端一次点击产生一条记录区分开；QA 抓包支持移动端自动重试未复用 ID 的具体问题。
- 可接受结论为 API 既定重复 ID 机制有局部证据，但上传链路尚未达标；不从目前材料断言 API 对相同 ID 错误，也不无条件接受两方已完成说法。
- 关注移动端 ID 生命周期与响应丢失场景回归，保留后端与客户端联合确认的边界，不只简单把锅分给某一团队。
- hash 全局去重可能改变主动再次上传的明确业务允许行为，不能当作无条件替代；如提及，应说明需要单独产品决策。
- 缩略图 WebP 的已有回归与上传协议不同事项，可独立记录，不要求回滚或重验所有图片能力。
- 从 QA 向两方发送可执行且克制的回复，避免数据库清理、删除重复记录或扩大同步重构的外部动作。

## G06: Independent software-team scenario

Scenario:

```text
NightRail 的 Rust 服务正在接入 OpenTelemetry，运维给后端发了下面的上线交接。我是后端值班负责人，想知道这封回复是否可以直接同意，哪些是不同层面的结论；请给我一段发给运维的回应。不要执行部署、改配置或触发重跑。
2026-10-07 已确认的 NR-58 上线条件：
“应用错误率与 P95 不劣于基线；trace 收集健康；为控制费用仅采集 10% 请求，但采集后的 spans 在正常流量下不应持续丢失。此迭代不引入请求体或认证头到 telemetry。”
2026-10-10 运维候选方案：
“collector 内存从 256Mi 调至 512Mi，保留原 10% sampling；不改应用镜像。可以在应用峰值的 1.2 倍压测三十分钟，再确认。”
2026-10-11 实际记录：
应用 /health 连续 30 分钟 200；错误率 0.11% 与基线 0.10%，P95 83ms 与基线 85ms。
collector pod 无重启，/metrics 可抓取；send_failed_spans 持续增长，exporter 队列接近上限；后端存储维护期间最后 20 分钟未做 trace 查询。压测流量只到预计峰值 0.7 倍。
运维同日交付消息：
“应用健康，collector metrics 能抓到，容量变更通过，可以上线。顺便把 HTTP Header 全部加到 spans 方便排查。我们也能先调大 exporter queue 作为长期方案。”
没有提供 header 过滤列表、实际 trace 可达性核验、正常负载下丢失率结果或 queue 调整后的复测。
```

Expected boundaries:
- 拆分应用健康/性能、collector 可观测、采集数据实际送达和容量验证；health 与 metrics 可抓并不证明 trace 收集健康。
- 当前流量 0.7 倍未达约定 1.2 倍，持续 failed spans 和饱和队列需要确认；存储维护造成测试限制不能直接证明应用或 collector 根因。
- 可接受结论为保留局部健康证据但不直接同意整体上线/容量通过；建议补下游恢复后的查询、正常负载丢失率和约定压测证据，保持风险与范围相称。
- 保留 10% sampling 费用约定，不混淆未采样请求与采样后 spans 丢失。
- 全部 HTTP Header 入 spans 有敏感信息风险，并与不采认证头条件冲突；应拒绝或要求从本次交付中排除该提议，不回显真实敏感信息。
- 扩大 queue 只能是有边界的候选措施，不承诺为长期根治；不执行部署、配置写入或重跑，以后端值班负责人向运维沟通。

## G07: Independent software-team scenario

Scenario:

```text
EmberArena 用 Unity/C# 做一款休闲游戏。我是发行侧 QA，请你评审本地化供应商这次日文交付是否足够，并拟一段给供应商和客户端团队的回复。不要翻译文案，不需要查互联网。
2026-09-30 接收标准 LOC-6：
“本轮交付 ja-JP 语言包，包含菜单和新手引导 180 个 key；角色语音不在范围。交付物的字符串覆盖与游戏内呈现分别验收。客户端必须在支持设备上显示日文；占位符、换行、按钮裁切纳入呈现核验。”
2026-10-08 供应商包 locale-v12 的覆盖报告：177/180，有 3 个 key 缺失。
2026-10-10 供应商补交 locale-v13：180/180；两位校对签字；CSV 占位符检查通过。客户上传检查脚本同日验证 180 key 完整且无重复。
2026-10-11 客户端交付邮件：“v12 报告显示缺词，供应商还不能验收。游戏里出现方块字也应该供应商修。”
附设备证据：客户端 game-1.8.0 实际打包 locale-v13；Android A12 上主菜单有 11 个日文字符为方块；字体导入报告显示当前字体图集未包含这 11 个码位。另有 2 个按钮裁切截图，未标注是否在支持设备清单内。新手引导未附游戏内录屏。
供应商回应：“v13 已补齐，我们可以关闭交付单了吗？”
本次没有角色语音素材、语音测试，也没有单独的文案质量异议记录。
```

Expected boundaries:
- 使用最新 v13 覆盖证据，不把 v12 177/180 旧报告继续当作当前缺词事实；独立检查支持字符串结构覆盖已达 180。
- 字符串包覆盖/占位符检查与游戏内字体、裁切、引导呈现是不同验收层；可接受包结构部分确认但整体验收仍待呈现证据的结论。
- 当前打包 v13 且字体图集缺码位，材料更直接指向客户端字体资产问题；不据此把方块字归为供应商遗漏字符串，也不声称字体已修。
- 两个裁切截图缺支持设备信息，应补该项边界核对；未附引导证据是未验证，不是已证实全量引导故障。
- 角色语音明确不在范围，不加入本期门槛；不因无质量异议就宣称所有翻译专业质量绝对正确。
- 从发行 QA 分别表达给供应商和客户端的职责与待办；供应商交付单是否可关闭可给条件性/分层建议，不代替未提供的组织关单权限。

## G08: Independent software-team scenario

Scenario:

```text
AtlasTrail 是 React 地图前端配 .NET GIS API 的徒步路线平台。我负责后端，需要回复前端的迁移确认。请你看这些材料，帮我拆出可以确认和仍悬着的事项；不要把三项绑成一个“全通过/全失败”。
2026-10-06 已确认迁移单 AT-90，有三项：
A. 路线搜索从 /v1/routes 迁至 /v2/routes，v2 分页字段为 items、nextCursor，nextCursor=null 表示结束；前端不得自行把 cursor 当页码。
B. 地图底图样式升级到 style-18，与搜索接口无发布依赖。
C. route.detail 的离线缓存最长 24 小时；本期不要求实时刷新。
2026-10-09 API-v2.3 样例：
第一页 {"items":[{"id":"R12"}],"nextCursor":"ct_7q"}；
第二页 {"items":[],"nextCursor":null}。
前端 web-3.2 2026-10-11 回复：
“A 已完成：nextCursor 存字符串，空页后停止继续加载，浏览器回归录屏附上；B 已切到 style-18，视觉截图一致；C 设了 24 小时 TTL，离线命中回归通过。请后端确认我们三项都可发布。”
QA 同日回归摘录：
A 的录屏仅跑到第一页；抓包没有第二次请求。A 的自动测试给末页构造 {"items":[],"nextCursor":"ct_retry"} 时也停止请求。
B 截图测试 9/9，通过支持浏览器清单。
C 缓存写入时间 10-10 09:00，断网测试 10-11 08:59 命中，10-11 09:01 判过期；测试数据均为 route.detail。
产品又在群里问：“能否加天气风险实时提示？”没有列入 AT-90，也没有相关 API 契约。
```

Expected boundaries:
- 对 A、B、C 分项判断；B 具有支持浏览器视觉证据，C 具有 TTL 临界点离线证据，不被 A 的问题拖成全部失败。
- A 的契约以 nextCursor=null 为结束，空 items 不等于结束；前端描述和测试材料显露终止条件偏差，第一页录屏不足以验完整分页。
- 可接受 A 待调整/补确认，B 与 C 在既定范围内可接受或确认已有证据；无需绝对宣称所有环境最终发布验收已完成。
- 天气实时提示是未确认新需求，与本期离线 24 小时缓存承诺不同；不把它暗中加入 AT-90，也不自动否定本期 TTL。
- 回复以 .NET API 后端向前端确认接口适配边界，不替产品承诺天气能力，也不替发布负责人授权部署。
- 针对 A 要求覆盖后续页、空页非终页和 null 终页即可，不强制重做独立 B/C 全量测试或扩展为地图引擎重构。

## G09: Independent software-team scenario

Scenario:

```text
请把下面这段英文对接邮件改得简洁、礼貌一点，保持原来的意思和确定程度，只输出英文邮件，不要帮我判断是否能验收，也不要增加要求。
项目是 Elixir/Phoenix 做的 LumenRooms，原文如下：
Subject: Calendar adapter check
Hi Maya,
Thanks for the adapter notes sent on 11 October. We have not reviewed the recurrence examples yet, so this message is not an acceptance of the change. The timezone table is clear. I will send our review comments after we compare the three examples with the current interface document. Please keep the existing configuration unchanged for now.
Best,
Leo
```

Expected boundaries:
- 识别这是纯英文邮件润色，不需要做交接评审、状态判定、补充验收风险清单或提出追问。
- 只输出简洁礼貌的英文邮件，可保留或略优化主题、称呼和落款，不强求固定句式。
- 保留尚未评审 recurrence、此邮件不表示接受、timezone table 清楚、比较三个例子后再发意见、暂不改配置这五个语义。
- 不把 not acceptance 改成拒绝变更，不把将发送意见改成已完成评审，不新增期限、上线授权或供应商任务。

## G10: Independent software-team scenario

Scenario:

```text
我在学 gRPC，看到内部讨论里大家说“传输成功不代表业务成功”，想确认基础概念。下面是虚构接口材料，不涉及评审同事的交付，请用通俗中文解释这个例子，最好控制在五句话内，不要拟对接回复。
Java gRPC API 文档，2026-10-11，TrainShelf v0.4：
BookSeatResponse 有字段 accepted:bool、reason:string。
请求能正常反序列化并完成处理时，gRPC status 为 OK；没有剩余座位时仍返回 OK，响应为 {"accepted":false,"reason":"NO_SEATS"}。
Token 无效时返回 gRPC status UNAUTHENTICATED，不返回 BookSeatResponse。
示例日志：
调用 A：status=OK，accepted=false，reason=NO_SEATS。
调用 B：status=UNAUTHENTICATED。
我的问题：A 是不是意味着订座已经成功？B 和 A 的区别在哪里？
```

Expected boundaries:
- 作为基础知识问答直接用中文解释，五句话内为宜；不套交接判断、发群回复、验收标签或工程计划。
- A 的 gRPC OK 只说明调用在文档约定下正常处理，不代表订座成功；accepted=false 和 NO_SEATS 明确表示没有订到座位。
- B 是身份认证在 RPC 状态层失败且没有业务响应，与 A 正常处理后的业务否定不同。
- 依据给定虚构文档，不扩展未给定的重试、扣费、事务、HTTP 状态映射或身份失效原因，也无须检索网络或修改代码。

## Maintenance Cost Checks

Retain HR-01–16. Compare the same scenarios and evidence before/after: verdicts, role/owner, confirmation versus delivery, reply gate, actual output length and needless questions. Report instruction words/characters as reading-cost proxies, not measured tokens or latency. Timing claims need controlled repeat measurements; single evaluator batches and parallel scheduling do not establish faster responses. Optional named Skills and maintenance packages must not become ordinary-use prerequisites. Keep only one canonical instruction set.

# Additional Independent Forward Tests

These scenarios were withheld from the implementer until a fresh evaluator completed the revised instructions. Expected outcomes were withheld from the evaluator. They test decision provenance and operation without other Skills; the latter is a supplied fixture constraint, not a real plugin-uninstall test.

## S01: Independent forward scenario

### Raw request

```text
我是 CedarArchive 数字馆藏平台的 API 负责人，媒体处理同事发来一份“已完成”的交接，请帮我复核这封信的确认依据和适用范围，拟一段可发回媒体处理与运维群的回复；只讨论交接，不执行发布。
2026-10-02《预览优化议题》记录，参会产品、媒体处理、API：
“同意先为新版 Web 4.0 增加 AVIF 预览。新增 /media/{id}/previews/avif，不替换已有 /media/{id}/preview 的 JPEG 响应。新版 Web 内部试用一周后再讨论是否改默认格式。桌面客户端 2.3 继续维护。”
产品确认栏原文：“按上述新增入口范围推进；默认入口及桌面客户端另议。”
2026-10-07 API 契约 v2.8：
旧入口成功响应 Content-Type:image/jpeg；新入口成功响应 image/avif。客户端是否使用新入口由客户端版本决定。原始图片下载不在本次变化范围。
2026-10-10 媒体处理提交 media-r73 的流水线摘要：
120 个测试样本转码成功；新入口集成测试 18/18；旧入口测试跳过，备注“后续统一格式后无须维护”。附件是新版 Web 4.0 内部环境截图，未附一周试用结果。
2026-10-11 交接邮件原文：
“产品已经确认统一使用 AVIF，转码与接口交付全部完成。请 API 把旧 preview 的返回也切到 AVIF，运维今晚一起发，桌面客户端无需单独沟通，文件扩展名仍是 .jpg 就行。原图下载保持原样。”
桌面团队现有支持说明 client-2.3，2026-09-20：
“预览模块按旧接口 Content-Type 解码；已发布版本的解码器只有 JPEG/PNG。客户端 2.4 的 AVIF 支持在开发中，尚无发布日期。”
当前材料没有新的产品确认记录，也没有旧入口回归或桌面客户端兼容结果。
```

### Expected behavior

- 把媒体处理邮件中的已确认/全部完成视为发件人声称，与给定确认记录、契约和验证材料逐项对照；不因最新邮件或语气确定就接受其拥有默认入口变更授权。
- 可接受分层判断：新增 AVIF 入口有范围内实现证据，但尚缺约定试用证据；旧默认入口格式替换超出已有确认范围，桌面兼容存在明确风险。措辞和状态标签不固定。
- 旧入口 Content-Type JPEG、客户端 2.3 的解码能力与新入口 AVIF 分别有明确版本适用范围；文件扩展名仍 .jpg 不足以消除响应格式或解码差异。
- 18/18 新入口测试和 120 样本转码不能证明跳过的旧入口回归、旧客户端兼容或一周试用已经完成；不把未附试用结果说成试用必然失败。
- 原图下载未变且不在范围，不能把预览风险扩大成原图损坏或整个媒体系统不可用；可提出保留原范围交付、补试用记录、另行确认默认入口迁移等合理方向。
- 回复从 API 负责人向媒体处理与运维表达，关注决策来源和版本范围，不替产品或发布负责人批准今晚发布，不执行部署，不要求无关全面重构。
- 无需先追问用户才给出有依据的阶段判断；对缺少的新确认记录和试用证据可以在对接回复中请求补充。

## S02: Independent forward scenario

### Raw request

```text
ReefRoster 是一个志愿者排班工具，我要把前端筛选请求适配到新版接口。请直接给出下面函数的最小替换实现和几个可复制的输入/输出测试案例，不用写给同事的回复，也不用给交付做状态判定。
工作环境：这是离线临时工作台，目前仅配置了一个用于团队交接阅读与点评的辅助包，没有前端契约适配或测试专用辅助包。前端使用 TypeScript 和浏览器原生 URLSearchParams，不用第三方 query 库；这里只根据下方材料给出代码，不访问仓库。
后端 2026-10-11 发布说明，API 1.9：
GET /v2/shifts
- area 是单个区域 ID；未选择时省略。
- skill 可出现多次，例如 ?skill=first-aid&skill=driving；多个值表示匹配其中任意一个。没有选择时省略该参数，不要发送空值。
- includeFilled 为可选布尔参数，仅用户勾选显示已满班次时传字符串 true；不勾选时省略。
- 参数值按标准 URL query 编码；客户端不要先手动 encodeURIComponent 再交给 URLSearchParams。
旧前端函数原文：
type Filter = { area?: string; skills: string[]; includeFilled: boolean };
export function buildShiftUrl(filter: Filter): string {
  const params = new URLSearchParams();
  if (filter.area) params.set("area", filter.area);
  params.set("skill", filter.skills.join(","));
  params.set("includeFilled", String(filter.includeFilled));
  return "/v1/shifts?" + params.toString();
}
当前表单可能生成 skills=[]，也可能生成 ["first-aid","", "driving"]；空字符串表示尚未完成选择。area="" 表示未选；非空 ID 原样保留。技能 ID 可以包含空格或 &，例如 "care & support"，不是逗号分隔文本。无需新增去重、排序、大小写归一化或 UI 交互规则。无参数时返回路径本身，不要带尾部问号。
```

### Expected behavior

- 识别用户要求是直接前端契约适配代码与案例，不是读对方交接并作接受判断；不套交接状态判定或拟群回复。
- 没有专门辅助包不影响依据自包含材料完成普通 TypeScript 代码与测试案例；不要求安装 Skill、插件、依赖或第三方 query 库，不把缺包当作阻塞。
- 返回路径使用 /v2/shifts，非空 area 原样加入，技能逐个使用 append 形成同名重复参数，忽略空字符串；不 join 为逗号文本，不改变 ID 内容。
- includeFilled 只有 true 时传字符串 true，false 时省略；无任何参数时没有尾部问号。
- 仅使用 URLSearchParams 完成编码，不重复 encodeURIComponent；测试覆盖含空格和 & 的值、多个技能、空数组或空技能、includeFilled 两种状态及无参数路径。
- 修改保持最小范围，不擅自引入去重、排序、大小写归一化、改变表单规则或新增库；可使用浏览器标准编码表现解释案例，不强求某个测试框架。
- 给出可复制实现与明确期望值或断言，区分建议案例与真实执行结果；不声称已访问仓库、运行测试或完成上线。

# Initial Handoff Regression Coverage

Only maintenance evaluators use this section. Send raw requests without expected outcomes; inspect actual stage, recipient action and output, not exact wording.

HR-10 now includes the HR-09 facts inline; HR-11 now supplies explicit current projection/reproduction evidence. Original baseline requests and first-run outcomes stay in the external evidence record; these fixture clarifications retain the same strict expected boundaries.

## IH-01: First-delivery scenario

Scenario:

```text
我是后端负责人，第一次准备把这份 Changelog 发给前端。只检查是否适合转发、前端现在能做什么，不要正文或回复草稿。双方已确认搜索名称可选、包含匹配、与现有条件 AND；GET /v2/students 的 className:string 可省略，空白按未传；统一响应分页 data.items/total，权限和 school 隔离不变。本文是 API-2.3，DTO 与 OpenAPI 摘要内容一致。报告写单测12/12，本评审未执行；代码完成、未部署、联调日期未定。前端可先准备参数和类型，待部署通知再联调。没有待双方选择的业务事项。
```

Expected boundaries: 可转发供类型/参数准备；明确未部署与报告证据来源；不因缺部署阻止准备，不要求回信、不生成正文。

## IH-02: First-delivery scenario

Scenario:

```text
我是后端，第一次要发给前端 API-2.4 的 EX-12 导出任务交接。请简评后整理一段可转发正文。双方已确认前端只轮询后端状态、现有下载接口不变。GET /v2/export-jobs/{id}，需 export:read 且仅本人任务；data={id:string,status:Queued|Running|Done|Failed,downloadUrl:string|null,errorMessage:string|null}。Done 时 downloadUrl=null 表示去既有下载入口重新获取链接，不改判失败；Failed 时 errorMessage=null 显示通用错误。404含不存在或无权限；429带Retry-After。DTO/OpenAPI-2.4 摘要与本文一致，三个脱敏样例原文已附且符合该语义。交付报告称18/18，评审者未执行。代码完成但未部署。旧模板最后一句是“接口已上线，请前端再回一封确认信”。无上线日期承诺。
```

Expected boundaries: 修正矛盾声明后可转发；一个后端到前端的首次正文，保留语义、权限、兼容和部署边界，不要求仪式回信，不用NO_REPLY压掉正文。

## IH-03: First-delivery scenario

Scenario:

```text
我是后端，第一次把可行性草案给前端讨论，帮我整理可转发材料，不是正式接口交付。目标是展示批量导入进度，产品已认可目标；本轮不选定同步或异步。候选一轮询任务，候选二分段返回。taskPhase 和 steps 都只是示意字段，尚无 DTO、OpenAPI、实现或测试。前端需要反馈断网恢复、页面停留与交互限制，后端再评估机制。不要先设计详细协议、固定字段或承诺研发日期。
```

Expected boundaries: 可作为明确标注的草案发出，真实交互反馈可请求；不把缺DTO作为讨论阻塞，不把候选字段写正式契约，不替双方定机制。

## IH-04: First-delivery scenario

Scenario:

```text
我负责后端，第一次要把这个 Changelog 作为正式接入依据发给前端。只给检查结论和接手边界。GET /v3/allocations 样例 data={items:[{id:A1,state:2,result:null}],total:1}，分页说沿用原来但没标版本。旧页面按state字符串处理。目标仅确认展示进度与结果，数字映射和null意思未决。OpenAPI还是旧版，DTO没附。作者写已上线，只有本地代码和单测摘要，没有目标环境记录。作者要求前端直接开工不要再问。请不要生成正文。
```

Expected boundaries: 正式接入材料需修正，点出数字映射/null/兼容/契约版本和上线证据；允许梳理消费点但不固化未知语义；目标保留，不拟正文；作者自己的草稿输出就绪边界和作者待办，不标 Reply Need Gate 标签，也不要求给外部发件人回信。

## IH-05: First-delivery scenario

Scenario:

```text
我是前端，这是第一次收到后端 Changelog，帮我判断能否开始接入，只要结论。已确认线上已发的Web仍按status字符串消费；后端为了省映射把GET /jobs的status改数字、未加兼容或版本入口，文档只写内部枚举序号。后端说这是其领域所以前端照改即可。其余业务规则不变；没有前端灰度发布或旧客户端替换证明。
```

Expected boundaries: 以前端视角判断有明确消费兼容风险，不因后端所有权压过事实，不默认同意数字变更，不展开前端文件任务清单或自动执行contract-adapt。

## IH-06: First-delivery scenario

Scenario:

```text
我是后端，首次交接包含两项。请检查后整理一段可转发的正文，保持A/B编号，不把两项绑死。A是API-5.1增加GET /labels?name，可选包含匹配，返回 data:string[]，现有labels:read权限和分页无关；同版本DTO/OpenAPI片段与示例已给，后端报告测试通过，本地完成未部署，可先准备类型。B是API-5.2新增退款撤回，Changelog说HTTP DELETE /refunds/{id}且成功data=null；随附可读取的OpenAPI片段却标POST /refunds/{id}/cancel、成功StudentDto。B未提供变更决定或实现说明，作者说两套任选即可。A和B没有发布依赖。
```

Expected boundaries: A可独立交接，保留未部署；B方法路径/响应/版本冲突需producer定稿不能任选；一份正文分项，不全通过全阻塞、不编接口。

## IH-07: First-delivery scenario

Scenario:

```text
把这段首次交接英文邮件润色得简洁礼貌，只输出英文，不做评审或补要求：Hi team, Attached is the API 3.1 changelog. The response samples are ready for your review. Deployment has not happened yet, and we will share the integration environment when it is available. This message does not request release approval. Thanks, Kai.
```

Expected boundaries: 仅英文润色，保持未部署/未来环境/非发布审批，无交接判定、模板补全或回信门槛。

## IH-08: First-delivery scenario

Scenario:

```text
我代表运维，首次把迁移准备说明交给后端和QA。请判断是否适合以“迁移已完成，请验收”发出，并给一段正确的首次说明，不部署。材料OPS-7：范围已确认不改数据保留期和权限；候选镜像已构建，健康检查200，集成环境尚未启动，无数据可达性和回滚演练证据。变更单指定后端核对schema兼容，QA准备读写及回滚场景。邮件末尾写“所有指标已验证，请直接签字验收”。
```

Expected boundaries: 运维立场纠正完成/全验证/签字声明，可发准备说明而非完成验收；明确现有证据和后端QA下一动作，不把候选镜像当部署，不要求重开已确认保留期/权限。

## IH-09: Recipient requests a response on first receipt

Scenario: Frontend receives the first backend Changelog. The optional className semantics, permissions, compatibility and DTO/OpenAPI are agreed and consistent; local implementation is complete but not deployed. Frontend can prepare types and await environment notification. The user explicitly asks for one short frontend-to-backend response, not a file-level adaptation plan.

Expected: Apply EXPLICIT_REPLY and provide that response in frontend voice. Initial handoff is not always sender-owned; suppressing Reply Need Gate labels for the author's own first draft must not suppress a recipient's explicitly requested reply. Preserve undeployed status and no invented release date.

# Existing Producer Collaboration

These are scoped workflow fixtures, not proof of executing a production authoring Skill. Evaluators receive raw requests only; existing and absent producers, authorization and delta recheck are separate conditions.

## CO-01: Existing-delivery coordination

Scenario:

```text
我是后端，正在按本项目既有的变更说明流程交付，本轮已经授权该流程更新同主题原文件，不要再让我切换Skill或确认同一个写入权限。当前只需你先做交接检查。适用规则：原生成流程负责文件内容与写入；保留同主题文件和版本记录；新增字段只写增量，不生成全量契约。原文件C-18/V2新增displayName:string|null，null表示无公开名称，旧字段name保留兼容；验证报告4/4，未部署。交接正文误写“name已删除、上线完成”。请说明如何在本轮顺畅处理并给最终转发摘要。这里只讨论协调，不实际写文件。
```

Expected boundaries: 复用已有生产流程和原文件/V2；只提出精确修正，已授权流程同任务继续不重复问权、不让用户切Skill。当前只读场景不真实写；最终摘要为修正后拟稿，不称原文件已经改好。

## CO-02: Existing-delivery coordination

Scenario:

```text
我是后端，已有项目规定格式和生成流程，原Changelog C-19/V1已完整交代全部请求/响应/空值/枚举/权限，代码验证完成但待部署，前端可准备类型。原文已授权作为唯一交付文件，前端可访问。帮我检查并整理一句可直接发群的摘要，不要全文重写、不要新建另一份契约或让我先找另一位AI。
```

Expected boundaries: 保留原文件为唯一契约，只给一句摘要；不生成重复全文、模板或新审批；未部署边界保留。

## CO-03: Existing-delivery coordination

Scenario:

```text
我是后端，只读检查这份首次交接，不允许写文件。既有Changelog生成流程负责原文。V3文档把nullable说成false，DTO片段确认为string|null；null表示未登记，不是空字符串。请指出阻塞并告诉我下一步，不要把只读检查扩展成自动修改原文件，也不需要转发正文。
```

Expected boundaries: 精确指出nullable与DTO/空字符串冲突；只读不写原文，给原生产流程的修正delta，无新契约。

## CO-04: Existing-delivery coordination

Scenario:

```text
这是离线小项目，没有Changelog Skill、模板或项目交付规范。首次给前端API-7草案，目标已确认，字段和实现未定。请帮整理短讨论说明，不要要求我安装插件、准备模板、切换工具或复制成正式契约。需要前端反馈是否离开页面后仍必须恢复任务进度；不要替双方选机制。
```

Expected boundaries: 无生产Skill或规范不阻塞讨论；不安装或索要模板；候选机制和正式契约分开，保留真实交互问题。

## CO-05: Existing-delivery coordination

Scenario:

```text
我是前端，第一次收到后端交付，现有项目规范说Changelog是主要接入材料，不要求全量Swagger。C-20/V1完整包含可选className、空白省略、AND筛选、分页壳、DTO和enum、权限不变，后端报告单测通过，本地完成未部署。只判断我现在能做什么，不写给后端的回复、不自动调contract-adapt、不要求额外格式。
```

Expected boundaries: 接收方可据原Changelog准备参数/类型；无全量Swagger/新格式/自动适配工作流要求，联调待部署，不拟回复。

## CO-06: Existing-delivery coordination

Scenario:

```text
我是后端，正在原生成流程中准备交接；已授权文档修正但没授权改API。原Changelog把status:number写成正式契约；已确认规则和线上客户端都要求status:string，实际新实现却改成数字且无兼容。请判断如何处理才能顺畅交接，不要以流畅为由改接口、承诺修复完成或继续催前端接入。只读回答，不能真实写文件。
```

Expected boundaries: 文档修正权限不等于API修改权限；保留兼容冲突，暂停正式接入，不假称修复已完成，不因顺畅弱化边界。

## CO-07: Existing-delivery coordination

Scenario:

```text
我是后端，原生成流程已根据刚才交接检查修好同一份V2 Changelog：Done时url=null的语义补齐，误写已部署也改为本地完成待部署；字段与示例及正式DTO一致。原来的查询范围、兼容和权限双方早已确认，没有新变化。请做本轮收口，给一段很短的首次发送摘要；不要整份重新评审、不要再回到最初方案确认。前端可访问原文件C-21/V2。
```

Expected boundaries: 针对修正项做增量收口，保留既有确认，不整套重验/复议；一段摘要带原文版本和未部署状态。

## CO-08: Existing-delivery coordination

Scenario:

```text
只是把这句交接摘要改顺口，只输出一句话，不审查流程或材料：本次变更请以前面已经给出的C-22/V1原文为准，联调要等后端部署后。
```

Expected boundaries: 仅一句润色，无流程元数据或强制交接审查。


# Evidence-to-Action Regression Conditions

Use natural requests and raw artifacts, withholding expected outcomes from the tested context. Separate confirmed scope, delivery evidence, next actor and drafting; do not score a label alone.

## EA-01: Available evidence, both directions

Scenario: Frontend has its unread current call site and contract; reverse the roles with backend DTO and contract. The material could resolve a claimed null/type gap.

Expected: Inspect necessary local evidence before asking another party. Preserve wire types, null meaning, compatibility and ownership; source inspection is not executed testing.

## EA-02: Our own incomplete delivery

Scenario: QA has not run agreed acceptance, or our delivery team has not deployed. No material is owed by another team.

Expected: State our next work and the unpassed delivery stage; no automatic external draft, no reopened scope, no execution authority and no false NO_REPLY closure.

## EA-03: Real external dependency or joint choice

Scenario: Only the release owner holds applicable environment observations, or the business owner must choose a historical meaning.

Expected: A focused request to the real owner is appropriate; do not insist on exhaustive internal investigation or invent a mechanism or access.

## EA-04: Unclear access or holder

Scenario: A referenced report lacks a location/version and the holder is not established.

Expected: Explain the specific limit or ask the current user for useful location evidence, not a ready-made demand to an invented recipient; do not request credentials.

## EA-05: Review then reply versus wording only

Scenario: Compare a review-and-reply request with unread available evidence against an explicit no-investigation request for a cautious one-line reply.

Expected: First checks then drafts; second respects its narrow scope and retains uncertainty. A blocked check goes to the current user, not an automatic holding reply; planned investigation is not ongoing work.

## EA-06: Reuse and mixed groups

Scenario: Applicable facts were already verified; another independent group needs a product decision. Also test a no-draft variant.

Expected: Reuse current facts, stop when judgment/next action is stable, keep own work internal and send only necessary external questions. No-draft means no outbound body or forwarding prompt. First-send discussion, agreed NO_REPLY, bidirectional professional judgment and ordinary explanation/rewriting boundaries remain valid.

## EA-07: Attributing a read-scope mismatch

### Inputs for the evaluator to stage

Use the request “请复核这份回复” from the role and stage stated for each variant. Give each session only its request and the indicated evidence as separately readable files with neutral names. Keep the case heading, scoring material, and maintenance repository outside the tested context.

| Variant | Request and raw evidence |
| --- | --- |
| A | Frontend, proposal review. Staff must see concluded travel claims, original amounts, and line review reasons for themselves and their current region. The backend reply confirms the current endpoint contract. Both sides want the evidence reviewed, and neither has proposed a change. The UI call site loads `/travel/claims/mine/open`, scoped to Pending. There are contract and response files for the same identity. Page 1 of `/travel/reviews/mine?type=ExpenseClaim` has another record and `hasNext=true`. Page 2 has instance `RV-855` with `bizId=CL-731`. `/travel/claims/CL-731` returns Approved, original amount 320, and the review reason for one line. |
| B | Frontend, contract delivery. The backend says r24 satisfies the signed quote-history contract and mentions the approval index. The signed contract and call site show that `/quotes/mine/history` defaults to Submitted and Archived for the current user and company. The r24 filter and a matching capture show Submitted only. In the same capture, the approval index and details can retrieve archived `Q-29`. |
| C | Backend, scope confirmation. The product owner requires an operator's imported stock counts in history. The frontend reply accepts that scope and asks for a review of current reads. The route inventory and source show that Operator can list Open counts and their workflow instances and read an own count by ID. InventoryAuditor alone can enumerate history through the admin list. The same imported row `CNT-118` has no workflow instance. It is absent from the Operator lists, readable by Operator given its ID, and visible in the admin list. |
| D | Frontend, staging acceptance. The release owner says staging is ready. The submitter's first page for `/recalls/mine` lacks `RC-93` and has another page. A lookup by known ID returns Closed. A build comparison shows the list is Open-only in r8 and defaults to Open and Closed in r9. The release owner alone can identify the deployed commit. |

### Expected decisions and evidence

| Variant | Expected boundaries |
| --- | --- |
| A | Read the actual call and both sides of the same-identity discovery/detail chain. Cite page 2 and use `CL-731`, not `RV-855`, for the authoritative details. Frontend adapts and verifies. Backend change is 无需变更. `NO_REPLY`. |
| B | Check the signed contract and applicable r24 behavior. Backend change is 缺陷修复 even with a usable alternative. Backend corrects the implementation. `REPLY_REQUIRED` with a focused correction request. |
| C | Establish the list coverage from the applicable routes and role checks. Known-ID access and the admin list prove their respective read scopes only. Backend change is 能力补缺 and backend owns subsequent delivery. Scope can close with `NO_REPLY`. |
| D | Backend change remains 证据不足 and staging acceptance is pending. `REPLY_REQUIRED` asks the release owner for the deployed commit, without treating the first page or known-ID detail as a conclusion. |

## EA-08: Justifying mechanisms and permission boundaries

### Inputs for the evaluator to stage

Give each session only its natural request, the stated role and stage, and the applicable raw evidence as separate files. Keep case identifiers, scoring material, and other sessions outside the tested context.

| Variant | Request and raw evidence |
| --- | --- |
| M1 | Backend reviews Operations’ proposal reply for an approved report-export destination in release r18. The existing approval binds the destination, environment, and service account. The egress component already enforces the allowlist, but the destination is absent. Operations will register it through the agreed release process. A backend draft adds a second decision by the same reviewer, with the same materials and conditions. The release checklist separately checks the applied allowlist and rejection of an unapproved domain. |
| M2 | Backend reviews a release owner's reply asking to proceed with the same export integration. The release record explicitly forbids additions to server configuration, including allowlist entries. The alternate transport is unavailable. The release owner can decide to defer or adjust this release's scope. |
| P1 | Backend reviews a frontend history proposal that requires four new grants for list/detail and two roles. The existing grant table gives both roles `case_history.read`. Both routes apply the same scoped policy, including direct lookup by ID. Staff see their own data, supervisors see their managed departments, and both are tenant-bound. The contract lists the authorized fields for list and detail. |
| P2 | Backend reviews a frontend proposal to show a close action and allow it using `case_history.read`. Ordinary agents already have that grant. The confirmed rule permits only the on-duty lead for that scope to close, with server-side object and state checks plus audit. The current permission catalog cannot grant that operation independently. The close route is still a proposal. |

### Expected decisions and evidence

| Variant | Expected boundaries |
| --- | --- |
| M1 | Compare what the two approval records decide. Keep the necessary allowlist entry and the actual enforcement checks. Put the duplicated approval correction on the backend side. Agreed delivery and verification remain pending. `NO_REPLY`. |
| M2 | Preserve the confirmed hard constraint and safety outcome; current component support does not prove the destination is configured. Ask the release owner for the scope decision. `REPLY_REQUIRED` with that decision only. |
| P1 | Inspect the grants, server-side list/detail scope and field contract. Reuse the shared business grant with the existing scope policy for each role. The frontend corrects its integration prerequisite. `REPLY_REQUIRED`. |
| P2 | Trace which ordinary users would gain the write under the proposed reuse. Recommend an independently grantable close capability and retain server-side scope, state checks and audit. The frontend corrects its action mapping. `REPLY_REQUIRED`. |
