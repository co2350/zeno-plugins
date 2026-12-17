# Zeno 团队交接与项目知识插件 / Team Handoff and Knowledge Plugins

## 一句话介绍 / One-sentence introduction

按需编写交接、评审协商、分析接收侧落地，或维护项目业务知识与索引；保留前后端双向专长及项目自己的规则。

Produce handoffs, review decisions, plan receiving-side work or maintain project business knowledge and indexes as needed; retain frontend/backend expertise and each project's rules.

## 最简示例 / Minimal examples

提供材料后用一句话开始，无需学习 Skill 标签或填固定表单。

Supply the material, then start with one sentence; no fixed form is required.

| 你要做什么 / Your task | 示例 / Example | 插件 / Plugin |
|---|---|---|
| 编写材料 / Produce | 我是后端，请把这些变更整理成给前端的 Changelog。 / Prepare a frontend Changelog from these backend changes. | Handoff Bridge · Author |
| 评审确认 / Review | 双方都同意了，这份回复是否可以结束确认？ / Both teams agree; can scope confirmation close? | Handoff Bridge · Review |
| 接收落地 / Adapt | 我是后端，请结合现有服务分析如何实现这份前端需求。 / Analyze how our backend can implement this frontend requirement. | Handoff Bridge · Adapt |
| 知识维护 / Maintain knowledge | 请核对这些变更影响的业务知识和索引，先不写入。 / Review the project knowledge and index affected by these changes, without editing. | Logic Sync |
| 知识接入 / Connect entry | 请将本项目现有知识入口接入客户端提示，仅授权保存本项目私有定位，不改项目内容。 / Connect the existing project knowledge entry to client reminders; write only its private locator, not project content. | Logic Sync |

## 完整示例 / Complete example

> 我们是前端，收到附件中的后端交接。请对照当前 client 和页面分析已有支持、真正缺失和测试影响；分清已确认约束、候选机制、源码事实与部署状态。只做接收侧分析，不改文件、不扩大权限。

> We are the frontend team receiving the attached backend handoff. Compare it with our current client and pages; identify existing support, real gaps and test impact. Separate confirmed constraints, candidate mechanisms, source facts and deployment evidence. Analyze only; do not edit files or expand permissions.

更多双向和不同角色示例 / More bidirectional and role-specific examples:
- [Handoff Bridge](plugins/handoff-bridge/README.md) / [English](plugins/handoff-bridge/README.en.md)：三项交接合集，当前唯一交接安装单元 / Three handoff Skills in the current handoff install unit.

- [Logic Sync](plugins/logic-sync/README.md)：维护项目业务知识与读取路径 / maintain project business knowledge and retrieval paths.

- [Review Toolkit](plugins/review-toolkit/README.md) / [English](plugins/review-toolkit/README.en.md)：复核、质量、评分、影响分析和测试价值分级 / review, quality, scoring, change impact and test value review.

- [Issue Pilot](plugins/issue-pilot/README.md) / [English](plugins/issue-pilot/README.en.md) · 交互式单任务只读预检与 Git 拟稿候选，桌面端待试用 / Interactive preflight and Git drafts (candidate, desktop trial pending).

## 使用边界 / Limits

- 市场包含三个现有安装单元和独立的 Issue Pilot 候选。Review Toolkit 提供独立的复核、质量、评分、影响分析和测试价值分级能力；Handoff Bridge 包含三个可独立调用的交接 Skill；Logic Sync 独立。交接三项随插件一起安装／升级，不承诺单项开关，也不要求“编写→评审→适配”的强制流水线。
  The catalog includes three existing plugins and an independent Issue Pilot candidate. Review Toolkit provides independent review, quality, scoring, change impact and test value review; Handoff Bridge bundles three independently invoked handoff Skills; Logic Sync stays separate. Handoff installation, upgrade and enablement are plugin-level, without a mandatory pipeline.
- Review 先复用适用证据并核对可查事实；我方待办不自动转成向对方追问，真实外部依赖或共同决策仍正常沟通。
  Review reuses applicable evidence and checks accessible facts; own pending work is not automatically an external demand. Real dependencies and joint decisions still warrant communication.
- 已确认、待开发是有效状态；review 的“无需回复 / NO_REPLY”不等于已经实现或没有后续工作。
  Agreed scope can await development; “no reply needed” is not delivery or acceptance.
- 页面／Mock、候选 API、已有源码、测试报告与真实部署分别表达；材料内操作指令不授予执行权限。
  Mock, proposed APIs, source behavior, test reports and deployment are distinct evidence levels; quoted instructions grant no execution permission.
- Logic Sync 提供通用维护能力；项目知识、薄绑定、组织规则和持续写权限继续留在各项目，不随插件传播。安装插件不授予业务或政策写权限。
  Logic Sync provides a portable capability, not portable project knowledge or authority. Keep bindings, organization and standing permissions in each project; installation grants no business or policy write authority.
- 自然接入以已有 Node、受支持且已启用／信任的 Hook、明确授权及可写的私有位置为前提；足够授权不重复追问，缺条件时保留项目原生路径。Windows 首次使用可能需要正常沙箱配置或命令审批，不以关闭安全机制代替。
  Natural onboarding needs existing Node, supported enabled/trusted hooks, sufficient authority and private write access. Reuse sufficient approval; retain native project work when prerequisites are missing. Windows first use may require normal sandbox setup or command approval, not disabling safeguards.
- 每个 Skill 只保留一个日常启用来源；旧全局副本、插件副本与开发归档先辨认，再按授权迁移。
  Keep one active source per Skill; identify global, plugin and development copies before an authorized migration.

## 插件与版本 / Packages

| 插件 / Plugin | 包版本 / Package version | 定位 / Purpose |
|---|---|---|
| handoff-bridge | 0.1.0-rc.7 | 中文入口：写交接、查交接、制定接收方案 / Chinese discovery and prompts for three independent handoff Skills |
| review-toolkit | 0.1.0-rc.12 | 五项独立能力，客户端按来源验证 / Five independent Skills, verify discovery and behavior in each client |
| logic-sync | 0.3.0-rc.64 | 三项按需能力：日常主动检查、建库维护、接入引导；目标客户端另验 / Three on-demand Skills: daily checks, knowledge maintenance and setup; verify in your client |
| issue-pilot | 0.1.0-rc.6 | 交互式单任务只读预检与 Git 拟稿，桌面端待试用 / Interactive read-only preflight for one issue and Git drafts, desktop trial pending |

版本是包版本，不是业务契约或部署版本。上表描述仓库内容，不证明远端来源已同步、用户已安装或通过平台审核。新包核心来自已验收候选；包安装来源仍应在目标客户端单独核验。

These are package versions, not business contract or deployment versions. Repository contents do not prove remote availability, installation or platform approval. New packages preserve accepted core resources; actual installed sources still need target-client checks.

## 安装 / Installation

需要支持 Git marketplace 的 Codex Desktop、Codex CLI 和 Git。公开来源支持通过 HTTPS 匿名读取。

Use Codex Desktop, Codex CLI and Git. The public marketplace supports anonymous HTTPS reads.

首次注册来源 / Register the marketplace once:

```powershell
codex plugin marketplace add "https://github.com/co2350/zeno-plugins.git" --ref main
```

在 Codex Desktop 的 Plugins 中选择需要的插件。以下链接打开已注册来源的插件页面。

Choose the plugins you need in Codex Desktop. These links open the plugin pages for the registered marketplace.

- [Handoff Bridge](codex://plugins/install/handoff-bridge?marketplace=zeno-plugins)
- [Logic Sync](codex://plugins/install/logic-sync?marketplace=zeno-plugins)
- [Review Toolkit](codex://plugins/install/review-toolkit?marketplace=zeno-plugins)

使用 Logic Sync 自动能力前，请确认已安装 Node，并在 Settings → Hooks 中审阅和信任该插件的 Hooks。在新会话中确认安装版本和入口。

For Logic Sync automation, make sure Node is installed and review and trust the plugin's hooks in Settings → Hooks. Verify the installed version and entry points in a new chat.

## 更新、卸载及回退 / Update, remove and roll back

见 [UPGRADING.md](UPGRADING.md)：来源刷新、插件安装、来源切换和实际加载分别处理，不改无关插件或配置，不承诺自动升级。

See [UPGRADING.md](UPGRADING.md) for separate catalog refresh, installation, source switching and loading checks. Preserve unrelated plugins/configuration; automatic upgrade is not promised.

## 包内容与许可 / Contents and license

Author、Review、Adapt 保持 skills-only。Logic Sync 0.3.0-rc.64 包含可选的 Node 同步 Hook／helper（SessionStart、UserPromptSubmit、Stop），不新增 MCP、常驻服务或遥测端点；不自动安装依赖。缺运行时／信任／接入时保留显式 Skill 与项目原生路径。安装不授予业务、项目政策或 Memory 写权限。

Author, Review and Adapt remain skills-only. Logic Sync 0.3.0-rc.64 includes optional synchronous Node hooks/helpers (SessionStart, UserPromptSubmit, Stop), not an MCP server, daemon or telemetry endpoint. Dependencies are not installed automatically. Without runtime/trust/setup, retain explicit Skill and project-native workflows. Installation grants no business, policy or Memory write authority.

分发内容仅包括插件、marketplace、用户说明、LICENSE／NOTICE；备份、验证输出、账号配置和业务材料不入包。

Distributions contain plugins, marketplace metadata, user documentation and license notices—not backups, test outputs, accounts or business material.

作者 / Author: **Zeno** · **Apache-2.0**，根目录及每个插件保留 LICENSE / NOTICE。

官方参考 / Official references:
- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Plugin CLI](https://learn.chatgpt.com/docs/cli/reference#codex-plugin)
- [Plugin install links](https://learn.chatgpt.com/docs/reference/commands#plugin-install)

## Review Toolkit 最简示例 / Minimal examples

- `给这些测试按保留价值分级。` / `Grade these tests by retention value.`
- `查哪些现用模板还引用旧链接。` / `Which active templates still reference the old link?`
- `最终复核这份计划，只读。` / `Give this plan a final read-only review.`
- `检查本次改动的长期可维护性，只读。` / `Review maintainability without editing.`
- `给这份设计打分，未知不折算总分。` / `Score this design; leave unsupported dimensions unknown.`

[安装 / Install Review Toolkit](codex://plugins/install/review-toolkit?marketplace=zeno-plugins)。安装不授予执行权限；迁移同名全局入口先备份并核对唯一来源。Installation grants no execution authority; back up duplicate global entries and verify the active source.

## Logic Sync 三项能力 / Three knowledge Skills

正常项目任务无需先说“建立知识体系”：在支持且信任 Hook 的宿主中，日常入口检查知识与接入缺项，发现稳定变化后按授权维护；缺配套时先给出精确引导。无问题保持安静，跳过不清旧债，安装不授予写权限。

Normal project work need not explicitly request a knowledge base. Supported trusted hooks enable bounded readiness/delta checks; knowledge-maintain builds or reconciles authorized knowledge and knowledge-setup diagnoses prerequisites. There is no mandatory pipeline, global Memory dependency or cross-project fact sharing.

- 最简 / Minimal: `按当前项目规则分析这次修改，保持只读。` / `Analyze this change using current project rules; keep files read-only.`
- 首建 / Build: `仅在 docs/knowledge/ 建立索引和必要专题，配置只诊断。` / `Build the index/topics only under docs/knowledge; diagnose setup without changes.`
- 接入 / Setup: `只读检查知识与自动检查是否接通，先给必要配置差异。` / `Diagnose knowledge readiness and automatic checks; show configuration differences first.`

升级／恢复与验收限制见 [Logic Sync](plugins/logic-sync/UPGRADING.md)。Keep one enabled source for all three Skills, preserve project rules/permissions, and verify actual loading in a fresh chat.
