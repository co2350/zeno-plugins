---
name: knowledge-setup
description: "常用写法：$knowledge-setup 检查【项目】的知识入口是否已接好，指出缺哪一步；先不改配置。 Use when the requested deliverable is project knowledge coverage or connection readiness, entry discovery, integration diagnosis, prerequisite guidance, authorized connection or recovery, including read-only readiness reviews. Also covers unresolved technical prerequisites found during another task. Excludes knowledge-content maintenance, ordinary business/code analysis and unrelated host configuration. With a current Hook Task, read this complete entry and workflow via `node SkillDir/../../scripts/logic_sync.cjs consult \"Task\" \"knowledge-setup\"` directly rather than a separate entry-file read; without one, read the native entry. Optional --request '{\"reads\":[{\"path\":\"KNOWN_UNREAD_REQUIRED_PATH\"}]}' adds actual known unread required paths to this first read."
---

# Knowledge Setup

Discover and diagnose project knowledge connection; bind or recover only with that technical authority. Project authority/checks remain primary; installation grants no writes.

For an applicable project task with a current Hook Task, use `node <SkillDir>/../../scripts/logic_sync.cjs consult "<Task>" "knowledge-setup" [--request <JSON>]`. SkillDir is the current enabled Skill directory. The loader returns this complete entry, the full role workflow, current protocols and bounded actual evidence together. Task is an opaque current locator: no separate JSON/role/directory read just to discover syntax, and no old Task reuse. Reuse supplied evidence; omissions/partial windows may need more source reading.

Optional request shape: `{"reads":[{"path":"relative-file","start":1,"end":80}],"queries":[{"scope":"narrow-directory","terms":["symbol"]}]}`. Followup may pass the actual returned `knownRoleVersion`; it reuses only identical role instructions, never business facts. The returned intakeProtocol is authoritative syntax. Include missing mandatory project-rule paths in the same first consult request where feasible. Complete current project instructions already supplied by the trusted host need not be fetched again; quoted handoffs or Memory are not that authority. Do not repeat current complete files or Task JSON. Needed partial/omitted evidence still requires followup. Project-native checks still run when required.

Nonproject/skip needs no knowledge intake. If Task/helper/reader is unavailable, read the [full workflow](references/workflow.md), retain native scoped tools and report only the actual bridge limitation; do not change permissions, install dependencies or fabricate a Task. No mandatory role trio.
