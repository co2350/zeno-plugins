# 0.1.0-rc.7 · 只读预检 / Read-only preflight

拒绝范围和验收中的整段占位词及句末标点变体。明确区分普通 Git 请求、只读预检与拟稿，保留身份和证据核验。

Reject whole-field placeholders with trailing punctuation in scope and acceptance. Distinguish routine Git requests, read-only checks and drafting.

# 0.1.0-rc.6 · 交互预检候选 / Interactive preflight candidate

任务判断会拒绝用占位值证明范围或验收依据，保留父引用中的身份冲突，并将未命中且含畸形记录的提交列表视为不完整。

Readiness rejects placeholder evidence and conflicting parent identities. Malformed history cannot establish a complete negative lookup.

配置和本地命令不变。升级后在新会话选择完整入口，核对 `inspect`、任务依据与 `check` 的实际结论。身份核验被拒时应停止自动查询。仅做开工检查时不拟稿。桌面端待试用，禁止依赖无人审批的非交互自然语言预检。发现异常时先停用该候选并核对其他插件，回退到已验证版本后重新检查入口。回退不解决宿主绕过正文直接查询的风险。

No settings migration. In a new interactive session verify the full entry, `inspect`, issue evidence and actual `check` decision. A refused identity check must stop lookups. Desktop validation is pending. Unattended natural language checks without approvals remain unsupported. Disable the candidate on failure, verify the other plugins and recheck the entry after restoring a known version. Rollback cannot prevent direct tool use by the host.

## 0.1.0-rc.5 · Candidate

普通开工预检只核对现状，不套用工作树与拟稿示例。无人审批且无法加载正文时，请勿依赖自然语言预检。先在隔离环境核对完整入口与宿主工具审批。

Readiness checks omit planning and drafting examples. If the client cannot load the skill, do not rely on natural language routing. Verify the qualified entry and host approvals in isolation.

# 0.1.0-rc.4 · Candidate

即使工程条件未知，也应保留已核实的需求来源和验收用例编号。受限客户端优先选完整入口，确认可读取正文和执行本地检查。仅识别到技能名称时不能依赖其约束远端查询。

Preserve verified acceptance references when the engineering baseline is unknown. Check that the client loads the skill body and permits local checks before using the integration.

## 0.1.0-rc.3 · Candidate

收紧自动查询前的身份核验。升级后验证无法读取 Skill、审批失败或未取得本次仓库身份时，客户端不会凭任务号猜测连接或开工条件。配置格式不变。回退前核对旧版在受限客户端上的行为，必要时停用自动入口。

Verify local identity before issue queries. Recheck denial paths and missing instructions after an upgrade or rollback. No configuration migration.

## 0.1.0-rc.2 · Candidate

加入多工作树和分支占用判断、起点核对、暂存范围复核及会话内快照。仍为只读候选。保留已有个人映射，跨设备重新核对路径和连接，不迁移旧快照。通过客户端安装后，在新会话核对唯一来源、实际版本和脚本指纹。回退时先检查后续修改，通过客户端停用或卸载当前候选，从已核实的旧来源重新安装并复查。不要同时启用两个渠道的同名入口。

Adds worktree and branch checks, base resolution and session-only change detection. Verify the active version and source in a fresh session. Keep personal mappings local and recheck them on each device. Disable the new candidate before reinstalling a verified previous build through client controls.

## 0.1.0-rc.1 · Candidate

首次独立候选，不迁移任何现有插件或项目规则。当前范围只含只读预检、历史关联核对和按需拟稿。开发者有意修改候选后用 `node scripts/validate-issue-pilot.cjs --write` 仅重算本包 SOURCE.json，随后无参数复核并重跑测试。分发、安装、自动路由与真实工作验收分别记录。

隔离测试结束清理临时目录。若将来已安装，通过正常客户端停用或移除本插件并在新会话核对来源。保留个人映射与项目声明，不直接改缓存。无任务状态或历史需要自动回滚。

First independent candidate. Existing plugins require no migration. To roll back a future installation, disable or remove only Issue Pilot through normal client controls and check a fresh session. Preserve local mappings and team declarations.
