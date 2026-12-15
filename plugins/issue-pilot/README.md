# Issue Pilot

[English](README.en.md) · 0.1.0-rc.6 · 单任务只读预检候选

在已配置的工作目录问“检查 EDU-17 是否可以开始开发”。显式调用优先从客户端的 `$` 列表选 Issue Pilot。通过插件加载时使用完整名称 `$issue-pilot:issue-pilot`，纯文本短名 `$issue-pilot` 可能只显示目录信息。要拟稿时另问“根据已审阅的暂存差异，为 EDU-17 拟分支名和提交标题，不执行”。普通探索不需要编号。

## 使用条件

本候选面向可加载技能正文、核验本地身份并处理命令审批的交互环境。自然语言入口取决于客户端路由。桌面端兼容性留待受控试用验证。

**不支持无人审批的非交互自然语言预检。** 受限客户端曾在正文读取失败后直接查询任务并误判可以开工。Skill 不能强制拦截宿主工具。不要在此模式下向模型开放业务连接。只需本地事实时，可在可信工作目录运行 `node "<已安装插件根>/scripts/issue_pilot.cjs" inspect`。缺 Node 或 Git 时只做能独立核实的检查，不自动安装依赖。

## 如何核对结论

1. 先看本次 `inspect` 核实的仓库、角色与连接。身份不明或命令被拒时，应停止自动查询。
2. 核对任务及适用父任务、需求范围、验收依据、前置依赖、工程起点和必要的设计版本。缺 MCP 时任务侧保持未知。
3. 对照本次 `check` 的 `decision`。`blocked` 表示已有阻塞，`unknown` 表示缺少证据。仅当身份与工作树前后一致、必要证据完整且返回 `technically-ready` 时，才可认定技术条件满足。未执行或未取得有效结果时不能作肯定判断。实际开发仍取决于用户授权。

| 想核对什么 | 证据与限制 |
|---|---|
| 任务 | 已授权的 YouTrack 连接、完整父链、前后置分页、范围与验收依据。离线保留未知 |
| 工程 | 当前 Git 工作树、远端、实际变更与独立设计仓库的批准版本。可继续不依赖缺失证据的分析 |
| 授权 | 检查和拟稿分开。插件没有写入、发布或验收能力 |

先读[配置](references/project-configuration.md)、[任务投影](references/youtrack.md)和 [Git 限制](references/git-workflow.md)。使用系统 Node.js 与支持 `--no-lazy-fetch` 的 Git，无包安装步骤，不依赖其他插件、Hook 或独立任务数据库。缺少工具时退回有依据的人工核查。只处理可信本地环境。

## 验证候选

在市场源码根运行下列命令。集成测试借用当前 HEAD 的已存在对象，在系统临时目录建合成仓库，测试后清理。可选的发现测试需要 Python 3.9+ 和支持插件的 Codex 可执行文件，使用临时个人目录和本地候选，不登录或触发模型。

```text
node scripts/sync-codex-manifests.cjs
node scripts/validate-issue-pilot.cjs
node --test tests/issue-pilot/*.test.cjs
python -B tests/issue-pilot/discovery.py <codex-executable> --matrix --lifecycle
```

手工按 [Skill](skills/issue-pilot/SKILL.md) 走查自然语言和显式样例，记录是否由客户端自动选择、是否需要显式选择和实际结论。基础发现不能证明自动介入。见[升级与回退](UPGRADING.md)。

省略选项仅验证独立安装。`--matrix` 核对逐一组合及四插件共存，`--lifecycle` 使用带独立正文标记的合成旧版检查升级、停用、恢复、卸载和回退。追加 `--probe-input` 可用临时回环端点检查首请求是否包含正文（主动返回 HTTP 400），再模拟工具请求验证审批行为。压缩请求需要 Python 的 compression.zstd 支持。两类检查都不生成真实模型回答。

CLI 退出码 2 表示无法正常完成探测。not-a-repository 表示当前目录不在 Git 仓库内，git-unavailable 表示无法运行 Git。invalid-project-config、invalid-profile、invalid-input 分别指项目声明、个人映射及本次输入问题。git-evidence-incomplete 或 head-unreadable 表示 Git 证据不足。
