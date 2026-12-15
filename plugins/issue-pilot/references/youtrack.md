# YouTrack 只读适配

使用个人已授权、归属已核实的连接，按宿主实际工具名发现能力。先比较预期 HTTPS 基址的主机、端口及服务子路径。不要把显示名单独当成身份证据。每次读取后复核返回的项目、完整 ID 和规范 Issue URL，冲突时停止后续请求。连接不可用只影响依赖实时数据的判断。

1. 用 `get_issue_fields_schema` 读取当前项目字段，用 `get_issue` 读取指定任务，按需限制评论和提交。创建字段约束不证明当前任务允许流转。结合实际状态、是否草稿或已解决、项目阶段得出 `state`。没有明确信息留空。
2. 从 `parentIssue.id` 逐级读到明确的空父节点。每个 ID 只取一次，重复引用停止并报告循环。缺失字段、跨项目或权限不明时不要自行补根。子任务描述为空时可用明确适用的上级章节和验收用例，缺少关键范围就保留未知。
3. 按实例核对链接语义。在默认英文关系下，`search_issues` 查询 `is required for: EDU-17` 得到前置，`depends on: EDU-17` 得到下游。分别从 offset 0 开始，用每页实际条数推进，直到 `hasNextPage` 明确为 false。保持原页和重复行，由 Helper 对结果去重。若链接数、方向或权限可见范围有矛盾，保留不完整。前置逐项用状态与实际解除依据判断，未解除标 blocked。下游默认只作影响提示。
4. 查询历史关联时明确请求近期提交，传 `revision` 完整 SHA 及任务的 `commitsCount`、`recentCommits`（仅 revision 和 url）。核对完整 SHA 和认可的仓库。截断、延迟、格式差异和同 SHA 不同仓库均不能证明未关联。不要重试提交或推送。

## check 输入

缺少范围或验收依据时省略对应字段。整项仅为 `unknown`、`TBD`、`N/A`、未知或待确认时视为缺证，正文中包含这些词不影响判断。保留父引用中已知的规范项目 Key 和任务 URL，不能丢弃已发现的身份冲突。历史行缺完整 SHA 或提交链接与 SHA 不一致时，未命中的列表只能视为不完整。仍需独立核实内容是否真正满足需求。

以下为合成投影，使用当前真实证据替换。示例假定无设计声明且项目确认该动作无需设计。正常有设计的项目改传下文的 approval。身份来自当前已验证的连接，决策字段由调用方按实际证据判断，不从任务正文复制。

```json
{
  "connection":"example-connection",
  "id":"EDU-17",
  "issue":{"id":"EDU-17","project":"EDU","url":"https://tasks.example.invalid/issue/EDU-17","isDraft":false,"resolvedAt":null,"parentIssue":{"id":"EDU-2"}},
  "parents":[{"id":"EDU-2","project":"EDU","url":"https://tasks.example.invalid/issue/EDU-2","parentIssue":null}],
  "before":[{"offset":0,"issuesPage":[{"id":"EDU-9","project":"EDU","url":"https://tasks.example.invalid/issue/EDU-9"}],"hasNextPage":false}],
  "dependencies":{"EDU-9":"met"},
  "after":[{"offset":0,"issuesPage":[],"hasNextPage":false}],
  "scope":"EDU-2 / A",
  "acceptance":"TC-A",
  "state":"ready",
  "engineering":"ready",
  "designRequired":false
}
```

- `approval` 包含 `repository`、`entry`、`sha`（已批准的完整小写提交 ID）、`source`（审批依据）和 `section`。用独立有效的批准记录核对其适用性。Helper 只核对版本和文件事实，不能鉴定审批真伪。
- `state`、`engineering` 为 ready / blocked / unknown，依赖为 met / blocked / unknown。`contextIds` 仅放当前操作涉及的其他任务线索，不含纯父链和依赖。只在确认没有相关要求时填写 `designRequired: false`。
- 请求失败时用 `error` 字段记录 offline / denied / error。任务查询错误放在顶层，前后置错误放在对应页。未取完的页保持原样。只有完整返回的空页才能称为“当前可见范围未见依赖”。
- 查询失败时忽略本次失败附带的旧数据，不复用其状态、关联和拟稿结论。其他已核实的本地冲突和前置阻塞仍应报告。跨项目行和断页会让列表不完整，不能抹掉同一列表的已核实阻塞。
- 可用 `knownProjectKeys` 传入本次已核实的额外项目 Key 数组，例如 `["LIB"]`。项目 Key 优先于技术术语和普通分支后缀。明确的其他任务始终传 `contextIds`，不能依赖文本猜测。`repositoryConfirmed` 只适用于已独立核实的个人映射缺项，见[身份映射](project-configuration.md)。
