# Logic Sync — Project knowledge lifecycle / 项目知识闭环

Consult the right project facts, notice readiness/change gaps during normal work, and build or maintain knowledge within authority.
在正常项目任务中查阅规则与例外、检查知识及接入状态，发现可复用变化后提出建议，并在授权范围内建立和维护知识。

**0.3.0-rc.65 / LIMITED.** 精简咨询协议说明。任务内可复用同版本的完整角色说明，按需重读实际证据。纯致谢不启动项目流程，带后续请求时照常判断。沿用现有 Stop 与收据保护。 在最终检查后登记维护结果。Stop 用中文区分证据变化、不可读与收据异常，检查已完成收据的必需字段。不会自动重试或重放任务。 首次调用使用本轮宿主下发的 Task 原值，解析失败时从同一条消息重取。成功后直接复用对应操作的参数数组。 [插件清单](.codex-plugin/plugin.json) · [升级说明](UPGRADING.md)

## Minimal example / 最简示例

> 请按这个项目的现有规则分析这次修改，保持只读。
> Analyze this change using the project's existing rules; keep project files read-only.

Normal tasks need not name the plugin. On a supported active host it should locate relevant knowledge and assess readiness/delta before final delivery. It stays quiet when there is no issue; a concrete missing library/connection or durable change gets a scoped next step, not automatic project writes.
正常任务不必点名 Skill；有问题时给出具体缺口、影响和下一步，无问题时保持安静。

## Complete examples / 完整示例

- **First build / 首次建库**：`依据当前源码，在 docs/knowledge/ 建立短知识索引和必要专题。只授权该目录的知识文件；配置只做诊断，不修改。` / `Build a small knowledge index and useful topics under docs/knowledge from current sources. Only those knowledge files are writable; diagnose setup without changing it.`
- **Maintain / 增量维护**：`核对本次已确认变化与现有知识，仅更新已授权主题和索引，运行项目要求的检查并回读；重复事实不新增。` / `Reconcile confirmed changes into the authorized topic/index, run required checks and read back; do not duplicate unchanged facts.`
- **Setup / 接入诊断**：`只读诊断知识入口和自动检查是否生效，区分缺项、未知和本人操作；先展示必要配置差异。` / `Diagnose the entry and automatic lifecycle read-only. Separate missing/unknown prerequisites from human operations; show exact configuration differences first.`
- **Defer / 暂缓**：`本轮不进行知识收尾，也不要提醒我决定；继续完成原任务。` / `Skip knowledge closeout and related reminders this turn; complete the original task.` This does not erase older debt. 这不代表历史欠项已经解决。

## Three roles, no pipeline / 三项按需能力

| Skill | Responsibility / 职责 |
|---|---|
| logic-sync | Existing facts/exceptions before decisions; applicability, knowledge/setup readiness and durable delta before final / 日常速查与最终判断 |
| knowledge-maintain | First build, refinement, conflicts, authorized replacement/retirement, checks/readback and later consumption / 建库与证据化维护 |
| knowledge-setup | Zero-write diagnosis, guided prerequisites, authorized binding, actual normal-task verification and owned exit / 诊断、引导和接入 |

The main task owns end-to-end delivery. A good file is not a working binding, and binding is not later natural consumption. Building succeeds but setup fails: retain validated knowledge and report the unfinished layer. 已有充分授权连续处理，不重复索权，不强制依次调用三个 Skill。

## Boundaries and requirements / 使用边界与依赖

- Current project rules, permissions, required checks and professional exceptions stay primary. No required Harness, Map/registry structure, other plugin or global Memory service. Existing Markdown/ADR may be reused.
- 项目只读请求不写知识或配置；安装、信任和技术回执不授予业务权限。建库、接入、政策、替代／删除以及 Git／数据库／部署权限分别判断。
- Automatic operation requires supported host events, existing Node, enabled/trusted exact Hook definitions and usable private data. Use normal client management; no auto dependency install, self-trust, credential copying or silent global configuration changes.
- 若事件能力不足，setup 给出最小可执行外部入口约定、精确差异和验证方法，获准后才落实；未加载插件本身没有自动自检机会。仅显式可用不冒充默认主动闭环。
- Source evidence, agreed obligations, code/test definitions, executed checks, deployment and business acceptance are distinct. Handoff materials are candidate sources; NO_REPLY and independent review judgments are preserved.
- 通用性不等于所有机器零配置或所有任务零遗漏。实际支持按“默认主动已验证／配套后已验证／仅显式受限”列明；未经验证的平台保持未验证。
- Technical records contain identity, enumerated state and fingerprints, not full prompts, private business text or credentials. No always-on model, full-disk scan, cross-project fact sharing or shared knowledge database.
- 卸载／恢复只处理任务自有且最后指纹一致的技术资产，保留项目知识、后续用户改动及必要恢复证据。

See [upgrade and exit notes](UPGRADING.md), [shared lifecycle](references/knowledge-lifecycle.md), LICENSE and NOTICE. Author: Zeno.

## Team installation / 团队安装

Register the Git marketplace through normal client management, then choose [Install Logic Sync](codex://plugins/install/logic-sync?marketplace=zeno-plugins). 已注册团队源可刷新后选择 Logic Sync；链接不自动注册来源或保证安装。

```powershell
codex plugin marketplace add "https://github.com/co2350/zeno-plugins.git" --ref main
# Existing source / 已有来源：
codex plugin marketplace upgrade zeno-plugins
```

Keep only one enabled source for all three Skills. Back up old state before migrating a local/global copy, use normal installation/trust controls, then verify a fresh session. 保留本机私有定位和项目知识；不同来源的数据命名空间可能不同，诊断确认后仅在获准范围重新接入，不复制旧 Task 或回执。See [upgrade notes](UPGRADING.md).

## Evidence limits / 证据边界

The rc.59 baseline was verified for default checks, first build, independent consumption, maintenance and readback, and recovery. Verify loading and behavior in your target client.

rc.59 已在特定范围内验证默认检查、首次建库、独立消费、维护回读与恢复。请在目标客户端分别验证加载与实际行为。项目知识、私有绑定和验收记录留在原环境。

## 维护候选：授权范围与静默结束 / Maintenance candidate: authority and quiet closeout

历史债务不自动成为当前待办；纯措辞澄清不扫描项目或追加维护状态。真实新决策、影响当前结论的冲突和已授权维护仍须按证据处理。
自动事件使用内联 Task，不写 Task、去重或回执，不自动清理私有记录。记录维护、评估、连接或显式清理仍需对应授权；无回执不代表知识未完成，也不代表已完成。PENDING 本身不触发补充；显式报告意图必须绑定宿主实际回答及当前失败证据，已取得限定 Desktop 实测证据，但完整必要补充链仍未验证。
`ls3:` 是当前事件提供的不透明参数，不是文件路径；通过 packaged helper 的 `describe --context` 查看，consult 等操作复用同一参数。旧文件 Task 与回执保持兼容。超过原上下文预算时保留原生工作与准确的桥接限制，不截断身份。

Historical debt is not automatically today's work. Clarification needs no project scan; new durable decisions and material conflicts still require evidence. Automatic events transport an inline Task without persistence or housekeeping. Explicit maintenance, assessments, connections and cleanup retain their own authority. A missing receipt proves neither incomplete nor completed knowledge. PENDING alone does not trigger a supplement; optional report intent must match actual host text and verified current failure evidence. Scoped Desktop checks support authorized maintenance, independent consumption and quiet endings; the natural necessary-supplement chain remains unverified. `ls3:` is opaque current-event input, not a file; use `describe --context`, or pass it to consult. Legacy file Tasks remain supported. Client loading requires separate verification.

报告协议为同一回执的显式可选增量；无事项/已报告静默，仅当前必要未报告事项至多补充一次，证据不足不续行、不推断已完成。完整语义、授权及实际加载限制见 shared lifecycle。

已知限制：自然必要 Stop 补充及其后续授权链未完成实证；本批七个额外拒绝身份的用量仍为 UNKNOWN，不记为零。维护源码修改不等于主环境已升级、启用或发布。

Known limits: the natural necessary Stop supplement and subsequent authorization chain are unverified. Usage of seven additional rejected identities remains UNKNOWN, not zero. A maintenance-source change is not installation, enablement or release.
