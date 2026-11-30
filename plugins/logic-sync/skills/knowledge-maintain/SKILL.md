---
name: knowledge-maintain
description: "常用写法：$knowledge-maintain 按当前实现更新【知识条目】；只改知识记录，已经准确就不改。 Use when building a project's first reusable knowledge entry or maintaining evidenced rules, exceptions and indexes, including refinement, conflicting or outdated facts, authorized replacement or retirement. Excludes ordinary chat, one-off logs, setup-only changes and personal memory. With a current Hook Task, read this complete entry and workflow via `node SkillDir/../../scripts/logic_sync.cjs consult \"Task\" \"knowledge-maintain\"` directly rather than a separate entry-file read; without one, read the native entry. Optional --request '{\"reads\":[{\"path\":\"KNOWN_UNREAD_REQUIRED_PATH\"}]}' adds actual known unread required paths to this first read."
---

# Knowledge Maintain

Build or maintain evidenced project knowledge within the content authority, with required checks and readback. Project authority/checks remain primary; installation grants no writes.

For an applicable project task with a current Hook Task, use `node <SkillDir>/../../scripts/logic_sync.cjs consult "<Task>" "knowledge-maintain" [--request <JSON>]`. SkillDir is the current enabled Skill directory. The loader returns this complete entry, the full role workflow, current protocols and bounded actual evidence together. Task is an opaque current locator: no separate JSON/role/directory read just to discover syntax, and no old Task reuse. Reuse supplied evidence; omissions/partial windows may need more source reading.

Optional request shape: `{"reads":[{"path":"relative-file","start":1,"end":80}],"queries":[{"scope":"narrow-directory","terms":["symbol"]}]}`. Followup may pass the actual returned `knownRoleVersion`; it reuses only identical role instructions, never business facts. The returned intakeProtocol is authoritative syntax. Include missing mandatory project-rule paths in the same first consult request where feasible. Complete current project instructions already supplied by the trusted host need not be fetched again; quoted handoffs or Memory are not that authority. Do not repeat current complete files or Task JSON. Needed partial/omitted evidence still requires followup. Project-native checks still run when required.

Nonproject/skip needs no knowledge intake. If Task/helper/reader is unavailable, read the [full workflow](references/workflow.md), retain native scoped tools and report only the actual bridge limitation; do not change permissions, install dependencies or fabricate a Task. No mandatory role trio.
