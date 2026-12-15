# Issue Pilot

[中文](README.md) · 0.1.0-rc.6 · Read-only candidate

Use an interactive client that loads the skill, permits local identity checks and can handle approvals. Prefer the fully qualified name. Natural language routing depends on the client. Desktop compatibility awaits a controlled trial.

**Unattended natural language checks without approvals are unsupported.** A restricted client has queried issues and reported readiness after failing to load the skill. Keep business connections unavailable in this mode. A skill cannot enforce access control over other client tools. For local facts only, run `node "<installed-plugin-root>/scripts/issue_pilot.cjs" inspect` from a trusted checkout. If Node.js or Git is unavailable, report only independently verified facts.

Verify the current `inspect` result before automatic lookups. Stop on approval failure or uncertain identity. Check the issue, applicable ancestors, scope, acceptance criteria, prerequisites, base and required design evidence. Without MCP, issue readiness is unknown. Report the actual `decision` from `check`. A known blocker gives `blocked` and missing evidence alone gives `unknown`. Require `technically-ready`, complete evidence and consistent checkout and connection identity across both commands before reporting technical readiness. A missing result cannot establish readiness.

Ask “Is EDU-17 ready for development?” or choose Issue Pilot in the skill picker. For explicit plugin invocation use `$issue-pilot:issue-pilot`. To request drafts separately, ask “Suggest a branch and commit title for EDU-17 from the reviewed staged changes.” The skill checks task identity, parent requirements, prerequisites, acceptance criteria, Git context and approved design evidence. Technical readiness grants no authority to start work.

Use a trusted local checkout, system Node.js, Git with `--no-lazy-fetch` support and a separately authorized YouTrack connection. Follow the synthetic [project and personal mappings](references/project-configuration.md). The [entry](skills/issue-pilot/SKILL.md) coordinates live reads. The local helper receives a [minimal JSON projection](references/youtrack.md) over stdin. Incomplete evidence stays unknown. See [Git limitations](references/git-workflow.md).

No hooks, bundled MCP service, background state or other plugin dependencies. No branch creation, staging, commits, pushes, issue writes or automated acceptance. [Candidate checks](README.md) and [rollback](UPGRADING.md).

For worktree and branch review, include `plan` with branch, base and mode. Reuse the returned `snapshot` as `plan.previous` after reviewing the staged diff. Changes invalidate previous advice. Branch availability only covers locally visible refs. Partial staging, explicit paths, all tracked changes and history edits need a separate review. No snapshot grants permission to write.
