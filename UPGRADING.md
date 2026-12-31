# 2027-01-01 · 插件更新 / Release candidates

- **Handoff Bridge 0.1.0-rc.8**　区分编写、现成材料复核与接收方实施。只问是否回复时直接给判断和理由。保留首发、确认与交付边界，按回复类型校验关键约束。 Separate authoring, review and recipient adaptation. Keep reply triage concise, preserve first delivery and distinguish agreement from delivery.
- **Issue Pilot 0.1.0-rc.7**　拒绝范围和验收中的整段占位词及句末标点变体。明确区分普通 Git 请求、只读预检与拟稿，保留身份和证据核验。 Reject whole-field placeholders with trailing punctuation in scope and acceptance. Distinguish routine Git requests, read-only checks and drafting.
- **Logic Sync 0.3.0-rc.65**　精简咨询协议说明。任务内可复用同版本的完整角色说明，按需重读实际证据。纯致谢不启动项目流程，带后续请求时照常判断。沿用现有 Stop 与收据保护。 Shorter consultation guidance, same-task instruction reuse and narrow thanks handling. Evidence stays current. Existing Stop and receipt safeguards remain.
- **Review Toolkit 0.1.0-rc.13**　复核按目的选择主入口，复用同版本同范围证据。按需判断评分、影响与测试保留价值，保留项目要求和关键风险判断。 Route reviews by intent and reuse matching evidence. Score, trace consumers or grade test retention when warranted. Project requirements still apply.

通过原有市场更新已用插件，新会话核对来源与版本。无需迁移配置。遇到问题时通过原渠道恢复上个已验证版本。Logic Sync 保持 LIMITED，真实 Stop 续跑仍须单独验证。

Update installed plugins through their existing marketplace and verify discovery in a fresh session. No configuration migration. Restore a previously verified release through the same channel if needed. Logic Sync remains LIMITED for live Stop reentry.

# Logic Sync 0.3.0-rc.64 · 2026-12-17

在最终检查后登记维护结果。Stop 用中文区分证据变化、不可读与收据异常，检查已完成收据的必需字段。不会自动重试或重放任务。详见[升级与回退](plugins/logic-sync/UPGRADING.md)。

Finalize after the last relevant check. Stop distinguishes changed, unreadable and malformed evidence without replay.

# Issue Pilot 0.1.0-rc.6 · 交互预检候选 / Interactive preflight candidate

第四个独立插件仅提供交互式只读预检和按需拟稿。无人审批的非交互自然语言预检不受支持。桌面端待试用，原插件无需迁移。见[候选验证与回退](plugins/issue-pilot/UPGRADING.md)。

Interactive read-only preflight and optional drafts. Unattended natural language checks without approvals are unsupported. Desktop trials are pending. No migration for existing plugins.

# 更新 / Upgrading

**0.1.0-rc.12 发布候选版。** 用 `test-value-review` 判断新增和存量软件测试的保留价值。默认按核心保护、持续回归、阶段保障、临时验证分级；已有项目分类时沿用该分类。项目决定验证和授权。

## Handoff Bridge 0.1.0-rc.6 / 2026-12-01

Review Toolkit rc.10、Handoff Bridge rc.7 随包提供旧 Codex 兼容清单。修改根 plugin.json 后运行 `node scripts/sync-codex-manifests.cjs --write` 生成，再无参数运行核对。版本、源码指纹及新会话的实际来源分别验证。

**0.1.0-rc.10 发布候选版。** 新增只读 `change-impact`，用于判断共享字段、材料或引用变更会影响谁。项目继续决定选测与授权。升级后在新会话分别核对四项入口、实际加载来源及使用方判断。

Handoff Review 核对现有机制的具体缺口、部署运维与验证成本，并按实际授予对象、业务动作和服务端数据范围判断权限是否适合复用。

Handoff Review grounds proposed mechanisms in uncovered scenarios and their deployment, operations, and verification costs. It checks effective grantees, allowed actions, and server-side data scope when evaluating permission reuse.

## Handoff Bridge 0.1.0-rc.5 / 2026-12-01

Handoff Review 在读取范围与已确认目标有差异时，核对契约及目标身份可用的读取路径，再判断改动归属。

Handoff Review checks the contract and the read paths authorized for the target identity before assigning a correction for a read-scope mismatch.

## 首次公开分发 / First public distribution

| 插件 / Plugin | 版本 / Version |
|---|---|
| Handoff Bridge | 0.1.0-rc.4 |
| Logic Sync | 0.3.0-rc.64 |
| Review Toolkit | 0.1.0-rc.9 |

安装入口见 [README](README.md)。Logic Sync 仍是功能受限的候选版本，验证范围见其[升级说明](plugins/logic-sync/UPGRADING.md)。

See the [README](README.md) for installation. Logic Sync remains a limited candidate. See its [upgrade notes](plugins/logic-sync/UPGRADING.md) for verification limits.

## 刷新来源 / Refresh the marketplace

```powershell
codex plugin marketplace upgrade zeno-plugins
```

刷新后，在 Codex Desktop 的 Plugins 中检查并更新所需插件。在新会话中确认已安装版本。若已注册同名来源，先确认该来源指向预期仓库。

After refreshing, check and update the plugins you use in Codex Desktop. Confirm installed versions in a new chat. If a marketplace with the same name is already registered, check which repository it points to.

Logic Sync 的 Hook 定义或随包脚本有变动时，请在 Settings → Hooks 中重新审阅并信任对应 Hook。若要停止使用某个插件，可在 Plugins 中停用或卸载它。

If a Logic Sync hook definition or bundled script changes, review and trust the affected hook again in Settings → Hooks. To stop using a plugin, disable or uninstall it in Plugins.
