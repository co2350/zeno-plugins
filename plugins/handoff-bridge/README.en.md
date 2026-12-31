# Handoff Bridge

**0.1.0-rc.8 release candidate.** Separate authoring, review and recipient adaptation. Keep reply triage concise, preserve first delivery and distinguish agreement from delivery.

Prepare, review or adapt software-team handoffs through three independent Skills in one install, without a mandatory pipeline.

[简体中文](README.md)

## Minimal examples

- Author: `Prepare a frontend handoff from these verified backend changes.`
- Review: `Review this reply read-only; check our evidence first and skip a reply draft when no response is needed.`
- Adapt: `We are the backend receiving this frontend requirement. Analyze reuse and implementation; do not change code yet.`

Supply the relevant material for natural selection, or invoke `$handoff-author`, `$handoff-review` or `$contract-adapt`. Verify plugin-qualified invocation names in the actual host; old plugin namespaces are not automatic aliases.

## Full examples

### Backend to frontend

`We are the backend team. Use our existing Changelog format to describe this implemented refund-list change, including nullable fields, permission, states/errors, compatibility and verification. Scope is agreed, but deployment is pending. Output text only; do not request renewed agreement or promise automatic refunds.`

Choose handoff-author. Specify a destination and write authority if a file should be created or revised.

### Frontend to backend

`We are the receiving backend team. This Mock-accepted page proposes batch suspension and a compensation lock. Inspect our current single-student service, fields and state conditions. Separate agreed goals, real gaps and negotiable mechanisms; propose implementation and tests without editing files or treating the Mock as a server contract.`

Choose contract-adapt. Frontend recipients can likewise analyze actual clients/pages against backend contracts.

### Review, QA, product and operations

`We are operations. A draft claims a successful restore, but the only evidence is a dry run. Review the material, identify our own next work and real external dependencies. Do not execute a restore or automatically demand that QA prove it succeeded.`

Choose handoff-review. Preserve the stated role and the recipient's actual next action rather than imposing API tables or fixed infrastructure.

## Boundaries

- Skills are independently invoked, but installation, upgrade and enablement belong to the whole plugin.
- Author writes only with applicable authority; Review is read-only; Adapt defaults to analysis. Neither installation nor another Skill grants code, Git, database, messaging or deployment permission.
- Reuse the project's authoritative material and Changelog producer. Agreement, implementation, tests, deployment and acceptance remain separate. No objection does not reset delivered work to pending development; omit ritual reply drafts when no response is needed (NO_REPLY).
- Check accessible facts first. Do not invent implementation paths, final DTOs, security mechanisms, executed tests or deployment evidence.
- Logic Sync remains separate. This package has no Hooks, MCP, dispatcher or compulsory Skill chain. Ordinary questions should not become handoffs. No universal speed or domain-coverage claim.

## Installation and migration

Select Handoff Bridge from the zeno-plugins team source. Existing users disable the three old standalone plugins and verify one effective source per Skill in a fresh context; retain recovery information and never patch caches. Git distribution is not official-directory review.
The root repository UPGRADING.md announces the first-distribution compatibility deadline. Old paths/catalog entries remain temporarily frozen; expiry never automatically uninstalls a colleague's plugin.
Handoff Review grounds proposed mechanisms in uncovered scenarios and their deployment, operations, and verification costs. It checks effective grantees, allowed actions, and server-side data scope when evaluating permission reuse. See [SOURCE.json](SOURCE.json) for provenance and current hashes.

License: [Apache-2.0](LICENSE). Attribution: [NOTICE](NOTICE).
