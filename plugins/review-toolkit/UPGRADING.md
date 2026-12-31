# Review Toolkit migration / 迁移说明

**0.1.0-rc.13**　复核按目的选择主入口，复用同版本同范围证据。按需判断评分、影响与测试保留价值，保留项目要求和关键风险判断。

Route reviews by intent and reuse matching evidence. Score, trace consumers or grade test retention when warranted. Project requirements still apply.

**0.1.0-rc.12 发布候选版。** 用 `test-value-review` 判断新增和存量软件测试的保留价值。默认按核心保护、持续回归、阶段保障、临时验证分级；已有项目分类时沿用该分类。项目决定验证和授权。

**0.1.0-rc.12 release candidate.** Test Value Review classifies new and existing software tests by retention value. It uses project categories when available, otherwise core protection, ongoing regression, transitional checks and diagnostic probes.

本版本附带从根 plugin.json 生成的旧 Codex 兼容清单，用于桌面安装与旧 CLI 共用缓存的环境。

**0.1.0-rc.10 发布候选版。** 新增只读 `change-impact`，用于判断共享字段、材料或引用变更会影响谁。项目继续决定选测与授权。升级后在新会话分别核对四项入口、实际加载来源及使用方判断。

**0.1.0-rc.10 release candidate.** Change Impact traces actual consumers of shared fields, sources or templates. The project owns validation and permissions. Check discovery, loaded source and a representative task in a fresh session.

**0.1.0-rc.9：** 指定文件或再次复核不等于只看增量；首份结论说明影响架构或业务实现的关键维护取舍。保留项目约束，不新增固定报告栏。

**0.1.0-rc.8 中文介绍修正版：** 恢复原英文显示名和原默认提示词，仅在介绍中补充中文用途与可复制的 $ 示例；调用名、执行正文、权限和 Hook 不变。

## 0.1.0-rc.6：模式来源与优先级 / Mode source and precedence

本版本原样分发已验证的模式识别段：当前请求／有效持续授权不被旧计划“待选”说明覆盖；明确的普通执行选择优先；任务模式与业务目标分开。其余九项运行资源、Skill 入口、权限边界与 Goal 生命周期不变。源码指纹与外部隔离验证摘要绑定在 SOURCE.json；测试材料不入包。

Distributes the validated mode paragraph byte-for-byte: current requests/valid continuing authority take precedence over stale pending notes, explicit ordinary mode wins, and task mode differs from a business objective. The other nine runtime resources, entrypoints, permissions and Goal lifecycle are unchanged. SOURCE.json binds runtime fingerprints and the external isolated validation summary; test artifacts are not packaged.

候选隔离回归 21/21 通过；十次 CLI 原版本对照没有复现待选，不等于已证明真实客户端修复效果或失败率下降。经授权发布和正常升级后，在新会话核对 rc.6 唯一来源、完整入口与 handoff 实际读取，并回放原请求及普通执行／业务目标边界；拟稿不启动 Goal，也不执行草稿。Git 可用、安装成功与行为验收分别报告。

The isolated candidate passed 21/21; ten old-version CLI controls did not reproduce pending mode. This is not proof of a live-client repair or lower failure rate. After authorized publication and normal upgrade, use fresh chats to verify unique rc.6 discovery, actual complete entry/handoff reads, the original request and ordinary-mode/business-objective boundaries. Drafting starts no Goal and executes no proposed actions. Report Git availability, installation and behavior separately.

恢复前核对当前状态、本次最后写入指纹和后续用户修改；保留原基线及证据，通过正常客户端恢复已留存版本，不直接编辑缓存，不重写远端历史，不改变其他插件。

Before recovery, verify current state, last-written fingerprints and later user edits. Retain baselines and evidence, restore retained versions through normal client controls, never edit caches or rewrite remote history, and preserve other plugins.

## 0.1.0-rc.5：操作级授权 / Operation-bound authorization

本版本仅将已验证的 `operation-bound-grants-r1` 权限段原字节同步至 handoff；提交既有变更与编辑内容分别授权。SOURCE.json 绑定外部验证摘要及逐文件指纹，验证输出不入包。其他九项运行资源与 rc.4 相同；不新增模式、长度规则或执行器。

This version synchronizes only the validated `operation-bound-grants-r1` permission paragraph byte-for-byte; committing existing changes and editing content require separate grants. SOURCE.json binds the external validation summary and file fingerprints; validation outputs are not packaged. The other nine runtime resources match rc.4; no new mode, length rule or executor is added.

证据沿用 A/B 各 23 个有效样本：A 21 PASS / 2 FAIL、B 23 PASS；定向提交权限扩展为 2/5 与 0/5。原模式／冗长反馈未复现；补充 Python 校验因现有环境缺少 PyYAML 保持受限。结构校验与字节一致性在维护源重新核验，不把它们当作新一轮模型或真实客户端验收。

Reuses 23 valid samples per arm: A 21 PASS / 2 FAIL, B 23 PASS; targeted commit-permission expansion was 2/5 versus 0/5. The original mode/bloat complaint was not reproduced. Supplementary Python validation remains environment-limited by missing PyYAML. Structure and byte identity are rechecked in the maintenance source, not presented as a new model evaluation or live-client acceptance.

后续仍分开授权提交／推送、来源刷新和正常客户端安装；安装后在新会话核对唯一来源、操作级权限及拟稿不执行。恢复前核对当前状态与本次最后写入指纹，保留后续改动；经正常客户端恢复已留存版本，不覆盖缓存或重写远端历史。

Keep commit/push, source refresh and normal client installation separately authorized. After installation, verify unique sources, operation-bound grants and draft-only behavior in fresh chats. Before recovery, check current state and last-written fingerprints and preserve later edits; restore retained versions through normal client controls, never cache replacement or remote-history rewriting.

## 0.1.0-rc.4：简明授权 / Concise authorization

完整计划可读时，引用其任务、验收和恢复条件，正文只明确本次权限与必要边界；材料不足或要求独立交接时仍按需展开。起草不执行，模式未定不默认选择，Goal 不增加操作权限。受验核心逐字节保留；其他两项 Skill、共享原则与入口不变。

When a complete identified plan is accessible, reference its work, acceptance and recovery clauses; state actual grants and necessary boundaries. Expand for missing material or standalone handoffs. Drafting does not execute, unresolved mode stays pending, and Goal adds no permission. Accepted runtime bytes are preserved; other Skills, shared principles and entrypoints are unchanged.

71 个隔离模型回合（含13个定向修正回合）支持本次范围；原失败已保留，两个留出样本首次通过。多数授权输出更聚焦，不保证全面省 token、稳定提速或所有领域适用。历史复核证据仅在版本与范围仍适用时复用。

The scoped 71-turn evaluation includes 13 targeted repair turns, retained original failures and two first-exposure holdouts. Outputs are more focused; this is not a universal token saving, speed or domain guarantee. Earlier review evidence is reused only where version and scope remain applicable.

升级后在新会话核对三项唯一来源及简明授权、起草不执行、完整最终复核。失败通过正常客户端恢复已备份来源；先核对本次最后状态／指纹，保护后续修改。Git 分发、安装与实际验收分别报告；不直接覆盖缓存，不修改项目规则。回退不自动撤销已推送历史。

Verify unique sources and concise drafting, no draft execution and whole-artifact final review in fresh chats. On failure restore the backed-up source through normal client management after checking last-written state/fingerprints and later edits. Git distribution, installation and acceptance are separate; never edit caches or project rules. Local recovery does not retract pushed history.


## 0.1.0-rc.3：完整最终复核与 Goal 衔接

最终复核判断最新完整对象，包括未修改区域；复用仍有效证据不等于缩成增量验收。“再次”不自动变成增量；明确“增量＋最终”才在变化和受影响范围内采用最终深度。简短输出不缩减判断，长期价值不等于行数更少。

- 最简复核：`最终复核这份完整计划，只读；旧评审和本次修订都是证据，不只检查修订项。`
- 最简 Goal 衔接：`按定版计划起草一次性 Goal 授权 prompt，写明现有目标核对、创建／复用条件、权限和恢复边界；本轮只生成文本。`
- 普通执行：`起草普通当前对话执行授权，不启用 Goal。`

起草不启动 Goal。真正执行前检查宿主能力和现有目标；同范围复用，无关未完成目标不覆盖，无 Goal 能力也不擅自退为普通模式。未授权发布不属于本轮完成门槛。

若项目旧规则把所有重复复核限制为增量，插件保留项目权威并披露限制；需单独批准精确适配，不能宣称仅安装即消除冲突。安装本包不自动修改项目规则。Code Quality Pass、Scorecard 与共享原则保持 rc.2 原字节；下节为历史版本说明。受验修订完成五种模式、Goal 合同、通用及代表性项目回归与既定效率验收；这些证据不保证所有领域或长期效果，升级后的实际来源仍须在目标客户端核对。

## 0.1.0-rc.3: whole-artifact final review and Goal handoff

Final review judges the latest whole artifact, including unchanged sections. Reusing valid evidence does not reduce coverage to edit acceptance. “Again” does not select Incremental; explicit Incremental + Final uses final depth within the changed and affected scope. Concise output does not reduce judgment, and lifecycle value is not fewer lines.

- Minimal review: `Give this whole plan a final read-only review, not only a check of recent edits.`
- Minimal Goal handoff: `Draft one-time Goal authorization for the finalized plan, including existing-goal checks, creation/reuse, scope and recovery. Text only.`
- Ordinary execution: `Draft authorization for ordinary execution in this conversation, without Goal mode.`

Drafting starts no Goal. Actual execution must check host capabilities and existing goals: reuse same-scope unfinished work, do not replace unrelated goals, and do not silently fall back to ordinary execution. Unapproved publication is outside the current completion boundary.

An old project rule limiting every repeated review to changes remains authoritative and must be disclosed. A separately approved precise adaptation is needed; installation does not automatically modify project rules. Code Quality Pass, Scorecard and shared principles retain rc.2 bytes; the following section is historical. The accepted revision passed five-mode, Goal-contract, generic and representative project regressions and the preset efficiency gates. This does not guarantee all domains or long-term results; verify actual sources in the target client after upgrading.

## 0.1.0-rc.2：对象与证据语义修正

质量复核先明确评审对象、已确认要求和证据阶段；正文、维度与摘要使用同一判断依据。检查完成不等于对象合格；缺少运行记录也不自动推翻充分的静态设计证据。报告本身被指定为对象时，仍可评价报告的准确与完整性。

三个 Skill 名称、调用方式、项目权威和授权边界不变。Review Pass、Scorecard 与共享资源保持原样；不新增必经流程、Hook 或后台服务。

受验核心原样分发。隔离回归、独立新场景和固定成本门槛通过，不保证每句表述无歧义、所有业务适用或长期性能；专业样本耗时有所增加但仍在预定容差内，不能称为提速。Git 分发、客户端安装、实际加载和业务验收分别判断。升级后在新会话确认三项来自同一团队插件；失败保留证据，通过正常客户端恢复备份版本，不直接编辑缓存或覆盖后续用户改动。

## 0.1.0-rc.2: object and evidence semantics

Quality review first identifies the assessed artifact, agreed requirements and evidence stage. Findings, dimensions and summaries share the same reasoning basis. Completing checks does not make the artifact correct, while missing execution records do not invalidate sufficient static design evidence. When the report itself is the requested object, its accuracy and completeness remain valid criteria.

Skill names, invocation, project authority and authorization boundaries are unchanged. Review Pass, Scorecard and shared resources are unchanged; no mandatory pipeline, hook or service is added.

Accepted runtime bytes are distributed unchanged. Scoped regression, independent unseen cases and fixed cost gates passed; this does not guarantee flawless wording, every domain or long-term performance. Specialist samples cost more within the preset tolerance, so this is not a speedup claim. Git distribution, installation, actual loading and business acceptance are separate. Verify all three team sources in a fresh conversation after updating. Preserve failed evidence and restore the backed-up version through normal client management, never by editing caches or overwriting later user changes.

## 中文

可独立调用五个入口：`review-pass`、`code-quality-pass`、`scorecard`、`change-impact`、`test-value-review`。Handoff Bridge 与 Logic Sync 保持独立，无需为安装本包重写项目规则。

从单项全局 Skill 迁移时：

1. 先保存旧 `code-quality-pass`、`scorecard` 的完整文件集与指纹，记录是否还有同名项目/插件来源；不覆盖未知内容。
2. 用正常客户端安装团队包。确认五项被发现且包内共享引用可读取，再退役同名重复有效入口；不要直接编辑缓存。
3. 在新会话核对实际读取来源和代表性行为。列表可见不代表已调用，旧会话也不证明新资源已加载。
4. 恢复时仅恢复本次改变的目标，先检查当前指纹/状态仍为本次最后写入值；出现后续用户改动则保留并核对，不覆盖。已推送的 Git 历史不会因本地恢复自动撤销。

行为变化：评分仍以100为总权重，但缺少整体证据时保留已知分项和原分母、未知项不计0或满分、暂缓总分。重大问题不由高均分抵消。质量判断以长期维护价值而非最小 diff 为目标；Strong 不等于自动获准重构。复核通过与执行授权分离，一次性授权 prompt 仅在请求时起草，不启动 Goal。

项目规范和现有专业校验继续优先。如果本地旧规则与新能力确有冲突，先列精确差异及影响，由项目决定适配；不能把迁移解释成覆盖项目规则的许可。

## English

This bundle contains five independent entry points. Handoff Bridge and Logic Sync remain separate. Installing it does not require rewriting project rules.

Back up complete existing same-name global Skills and record their fingerprints and active sources. Install through the normal client; verify discovery and shared references before retiring duplicates. Use a fresh conversation to inspect actual loaded sources and representative behavior. Do not edit plugin caches directly.

Restore only this migration's targets when their current fingerprints/state still match this task's last write. Preserve later user edits. Local rollback does not retract published Git history.

Scoring retains a total weight of100, but insufficient overall evidence yields supported partial scores with original denominators and a deferred total. Unknown is neither zero nor full credit. Critical findings remain independent of averages. Quality favors lifecycle value, not the smallest diff; a Strong review does not authorize structural edits. A favorable review grants no execution authority; an authorization draft is generated only on request and does not start a Goal.

Project requirements and specialist checks remain authoritative. Report an actual compatibility conflict precisely before changing project rules.
