# Logic Sync 0.3.0-rc.65 LIMITED / 升级与退出说明

rc.65　精简咨询协议说明。任务内可复用同版本的完整角色说明，按需重读实际证据。纯致谢不启动项目流程，带后续请求时照常判断。沿用现有 Stop 与收据保护。 Shorter consultation guidance, same-task instruction reuse and narrow thanks handling. Evidence stays current. Existing Stop and receipt safeguards remain.

rc.64　在最终检查后登记维护结果。Stop 用中文区分证据变化、不可读与收据异常，检查已完成收据的必需字段。不会自动重试或重放任务。合规空检查组、首次建库和旧版收据继续兼容。无需迁移，回退请通过原分发渠道重装此前验证过的版本。

rc.63：恢复原英文显示名和原默认提示词，仅在介绍中补充中文用途与可复制的 $ 示例；调用名、执行正文、权限和 Hook 不变。

This is a LIMITED maintenance candidate, not a fully accepted release. Its exact version is declared in the [plugin manifest](.codex-plugin/plugin.json); source submission does not prove merging, installation, activation or acceptance.
确切版本见插件清单；实际分发、启用和验收状态以对应版本的独立报告为准。

- Keeps `logic-sync`; adds `knowledge-maintain` and `knowledge-setup`, selected only as needed.
- 保留旧显式用法、locator schema 1 及 diagnose/integrate/record/cleanup；旧记录缺少评估不补造成 NO_DELTA。
- Unbound current tasks carry bounded inline context. Only a verified necessary unreported issue can support one read-only supplement; a missing receipt or PENDING alone does not trigger it. The natural supplement-to-later-authorization chain remains unverified.
- 首次建库允许真实空基线证据；知识写入、技术接入、外部政策及 Git 等权限分离。成功建库、成功绑定、后续自然消费分别报告。
- Use normal client install/trust management. No direct cache edit, credential copy, dependency installation or silent project/global policy change.
- 卸载或技术恢复保留项目知识与后续用户改动；只清理本任务自有且最后指纹一致的技术资产。

## 从团队版 rc.60 升级 / From team rc.60

本版修订 Task 使用说明。首次传入本轮宿主原值，解析失败时回到同一条消息重取，成功后复用返回的参数数组。rc.60 的 helper 和 Hook 逐字节沿用，自然 Stop 补充链等验证限制继续适用。需要升级时，通过客户端刷新团队来源并更新 Logic Sync，在新会话确认版本和入口。

Pass the original Task from the current host message. On parse failure, retrieve it from the same message. Reuse the returned argument array after a successful call. The rc.60 helper, hooks and validation limits carry forward.

## From 0.2.0-rc.9 or local rc.59 / 从旧团队版或本地版迁移

1. Record the installed source/version, enablement, exact Hook trust and current project locator; back up recoverable resources without copying authentication. 核对目录刷新、安装、信任、绑定和实际行为，不能互相代证。
2. Refresh only zeno-plugins, disable the duplicate Logic Sync source and install/update only logic-sync@zeno-plugins using normal client management. 不删除整个团队来源，不改 Handoff Bridge、Review Toolkit 或其他插件。
3. Review exact Hook definitions personally if the host requests trust. SessionStart/UserPromptSubmit/Stop require existing Node and supported host events; installation does not self-trust.
4. Different source identities may use different private data namespaces. Diagnose the authorized project before connection; reuse a valid existing team locator or explicitly reconnect the verified native entry using the current observed fingerprint. 不复制旧 Task／回执，不跨项目迁移事实，也不把未绑定直接判为没有知识。
5. After a separately authorized normal upgrade, inspect source/version and actual Hook trust through normal controls. Installation is not full behavioral acceptance. Further interactive or write validation needs its own authority; this candidate submission does not start another isolated Desktop test.
6. On failure, restore only backed-up task-owned changes whose last-written fingerprints still match, including enablement/locator state through normal mechanisms. 保留后续用户改动、有效知识和证据；新建目标也需指纹保护，不直接改插件缓存。
7. Retire temporary installations/processes and archive test chats after evidence capture. 核对路径、归属及指纹；未知占用或冲突保留现场，披露残留，不强杀共享进程或清理真实工作树。

Local acceptance does not itself prove target installation, team Git availability, official approval, all-host support or permanent performance. 本次运行资源保持受验核心逐字节一致；分发说明与来源元数据不是新的业务规则。

## rc.60 validation history / 上一版候选验证记录

- 授权语义与静默修复沿用受验 H2；自动事件不隐式持久写入，绑定与知识维护权限继续分离。
- 自然必要 Stop 补充及后续授权链仍未完成实际验证；七个新增额外拒绝身份的生成／token用量仍 UNKNOWN，不记零。
- 本候选只提交独立分支供审阅；不自动合并，不升级、信任或启用主插件，不重启客户端。保留已知限制，不宣称完整验收。
