# 身份映射

以下均为合成示例。仅由获准的维护者配置。预检不会创建这些文件。两份输入都是 UTF-8 JSON，每份不超过 64 KiB，不放凭据或执行命令。未配置可正常探索。

## 团队声明

每个 Git 根按 [schema](../schemas/project.schema.json) 放置独立的 `.issue-pilot.json`。角色可为 design、backend、frontend。git、design 可选，模式支持下面的占位符，scope 可省略。项目规则优先，特殊格式不能验证时只说明限制。

```json
{
  "schemaVersion": 1,
  "project": "campus",
  "tracker": {"provider":"youtrack","instance":"team","projectKey":"EDU"},
  "repository": {"id":"api","role":"backend"},
  "design": {"repository":"book","entry":"requirements/README.md"},
  "git": {"branchPattern":"feature/{issueId}-{slug}","commitPattern":"{type}({scope}): {issueId} {summary}"}
}
```

## 个人认可的目标

`~/.config/issue-pilot/config.json` 的用户目录取自 Node 的 os.homedir()。连接由宿主管理，connection 是本机可核对的连接标识。为每个仓库使用唯一逻辑 ID，替换本机设计根路径，禁止网络共享和跳出根目录。不同设备单独维护映射。

```json
{
  "schemaVersion": 1,
  "trackers": {"team":{"connection":"example-connection","expectedBaseUrl":"https://tasks.example.invalid"}},
  "repositories": {
    "api": {"acceptedRemotes":["https://git.example.invalid/team/api.git"],
            "project":"campus","role":"backend","instance":"team","projectKey":"EDU"},
    "book": {"acceptedRemotes":["https://git.example.invalid/team/book.git"],"path":"/local/design"}
  }
}
```

核对实际 Git 根、角色及用途。只在恰好一个拉取远端可核实时使用个人映射；推送地址另行比较，不主动连接。支持同主机同路径的 HTTPS、ssh:// 和 git@host:path 形式。保留非默认端口和路径大小写，去掉末尾 .git。服务子路径、镜像和 Fork 不猜测，认可的别名须单列。发现疑似凭据、歧义、缺项、协议不支持或重定向时停止相应绑定并重新检查，禁止打印原始远端。

`acceptedRemotes` 中的地址必须已独立确认为**同一仓库**。例如 Git 远端与提交网页的路径只有大小写不同，确认等价后可将两种仓库地址分别列入本仓库映射。只有实际拉取远端匹配时，才将该映射中的等价地址用于提交回读。不借用其他仓库的别名，不影响推送目标核对。

`repository.status` 仅表示远端核对结果。个人映射可另行声明 `project`、`role`、`instance`、`projectKey`。四项一致时 `repository.binding` 为 matched。任一冲突则为 mismatch，停止绑定。缺项为 unverified，禁止自动查询。若能从已认可的项目资料、仓库用途和连接独立补全，先完成核对，再按该次读取范围查询并传 `repositoryConfirmed: true`。仅有仓库自带的声明不足以确认。
