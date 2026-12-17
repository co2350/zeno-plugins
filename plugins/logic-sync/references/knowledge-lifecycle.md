# Shared knowledge lifecycle

Single common authority/evidence/protocol reference. Read relevant sections only; no dependency on another plugin or a particular Harness.

The role already handling the task owns this shared closeout. A knowledge-only build uses knowledge-maintain; a connection-only task uses knowledge-setup. Neither must also load the daily Skill just to finish assessment. Batch independent narrow reads when supported; do not re-read unchanged evidence or add a planned Stop stage.

The supplied helper and ordinary scoped file tools suffice; do not enumerate unrelated host tool descriptions looking for a second lifecycle API. Once semantic choices are evidence-based, technical stages can share one guarded tool batch, with actual results checked before recording success. This is batching supported operations, not moving business decisions or project writes into the runtime helper.

## Project authority and evidence

The current project owns organization, source scope, standing authority, limits and required checks. Do not import another project's directories, numeric limits, registry or permissions. Skill/installation/trust, accepted handoff, cache or receipt grants no business write authority. Respect read-only and distinct authority for knowledge, connection, replacement/deletion, policy and external effects. Reuse sufficient continuing authority.

Use bounded current sources, preserve version/environment and distinguish behavior, obligations, proposals and unknowns. Locate anchors before reading large files, then read relevant control flow rather than whole modules. Batch independent reads and required checks where supported; inspect actual results before deciding. Knowledge is an index to exceptions, not a substitute for live evidence or required professional checks. Preserve conflicts instead of silently letting code replace obligations. Contracts, permissions/isolation, states/errors, side effects, readback, implementation/test/deployment/acceptance layers remain precise where applicable.

## Current assessment versus maintenance

Only a Task supplied by the current UserPromptSubmit belongs to this turn. An `ls3:` Task is bounded inline context, not a filename: `node <packaged-helper> describe --context <current-task>` reads its protocols without persistence; consult/record/assess accept that same opaque token. For the first call, pass the Task value verbatim from the current host UserPromptSubmit. If parsing fails, return to that same message for the original value and retry. Legacy file Tasks remain readable. Inline context is navigation/identity, not authentication or write authority. Confirm its root/session/turn, possibly-null entry, helper and data root when needed. No old turn/resume/seed/other-worktree reuse or manufactured IDs. A nonproject negative needs no project scan; helper validation of the current supplied context requires no fabricated knowledge reads.

After a successful call, reuse the returned argument array for the next operation and append its options. For assessment, use `assessmentProtocol.base` from `describe` or `protocols.assessment.base` from `consult`. For a follow-up consult, use `intakeProtocol.base` from the consult response. `technicalObservation` describes only observed locator presence and the current helper/private Task write, not entry freshness, all-event support, permission or business readiness. A delivered current Task is real current-event evidence, not a reason to re-probe Node/trust/storage. Read the entry and judge relevance; diagnose missing/stale bindings or a requested connection. Do not turn ordinary lookup into a full setup audit. For unrelated requests, determine nonproject applicability without a knowledge Skill/project scan or visible bookkeeping; persist that assessment only within actual private-write authority. The short bridge carries this direction; Stop is not a planned classification stage. The model owns applicability outside the neutral allowlist.

Use its actual `helper` or the selected package's `scripts/logic_sync.cjs`, through Node. Private paths come from the host, not account/cache guesses. Technical records hold enumerated state and fingerprints, not business prose, full prompts or credentials. If private writing is prohibited/unavailable, do not call a persistent assessment or relocate records into project files. Continue permitted native work. Mention the bridge limitation once only when it changes what can be concluded or requires a real user decision; do not add a fixed bookkeeping tail or request separate permission merely for a receipt. This does not certify that the host Hook itself made no writes; that requires event-level evidence.

Distinguish project-file scope from permitted host-private technical storage: “only docs/ within the project” does not itself prohibit the current Hook's bounded private receipt. An explicit ban on all writes/private records does prohibit it. Never treat permission to record an assessment as permission to connect a project, edit configuration or maintain knowledge.

```text
node <packaged-helper> assess --context <current-task> --applicability project --knowledge ready --technical ready --disposition NO_DELTA
node <packaged-helper> assess --context <current-task> --applicability nonproject
node <packaged-helper> assess --context <current-task> --applicability skip
```

Knowledge/technical states: ready / missing / unknown / limited. Dispositions: PENDING / UPDATED / NO_DELTA / DEFER / CONFLICT. Missing and unknown differ. A project assessment completes only with both readiness judgments and a non-PENDING outcome; completed DEFER/CONFLICT needs final delivery unless suppressed, not another automatic work round. UPDATED needs actual maintenance evidence. Skip/nonproject need no readiness scan. `--suppressed true` suppresses only the current reminder, not evaluation, permissions or old debt. A user skip also prevents legacy PENDING restarting closeout.

Disposition concerns the original task, not a backlog inventory. First separate (a) requested/current necessary knowledge work, (b) evidence that materially affects this task's reliable conclusion, and (c) unrelated or already-accounted-for background debt. Only (a)/(b) can justify a current DEFER/CONFLICT; an old contradiction does not automatically become today's prerequisite or request for permission. Known zero current delta is NO_DELTA even with limited setup; unknown is not zero. A plan can introduce a confirmed durable decision without code changes, and explicitly requested knowledge work remains real work. Distinguish adopted decisions from proposals and implemented behavior.

Keep background debt unresolved without repeating it as a status block. Report a material current gap once, tied to its evidence and impact; reuse a prior notice only while its object, scope, facts and user decision remain applicable. New risk/evidence or a reopened request requires reassessment, not silence. A pause/refusal of maintenance never authorizes ignoring a newly relevant safety conflict. Optional binding absence limits that bridge, not a task adequately supported by a native index.

Pure clarification of the assistant's wording is nonproject: answer it directly, without project intake or a knowledge-maintenance tail. Mixed clarification plus a project question retains the project work; quoted skip/no-write text is source material, not the user's instruction. For a plan using a previously recorded nonblocking discrepancy, use current reliable evidence and finish the plan; do not add “knowledge revision deferred pending authorization.” For a genuinely new stable decision, assess its actual knowledge impact and permitted next action without claiming it was implemented.

Normal tasks assess in the original pass; with prohibited private writes keep the judgment nonpersistent. Automatic events do not save Task/receipt/dedup or run housekeeping. Missing receipt alone is not evidence of unfinished knowledge and does not cause continuation. PENDING or an incomplete assessment alone does not justify continuation. Only a current, verified necessary failure with content-bound unreported evidence may receive one read-only Stop supplement; host stop_hook_active prevents reentry. This temporary restriction applies only to that Task/supplement; later tasks use their then-valid authorization and environment, retaining enduring user constraints. Honor skip/suppression; do not write project content, replay business work or repeat settled requests. Existing legacy dedup is respected read-only. Corrupt/stale/foreign records and known persistence failure remain limitations, never completion. Never veto another Hook with continue:false. Explicit helper writes/cleanup still require their actual authority. This policy requires host reentry behavior to be verified; no process-local cache pretends to deduplicate independent invocations.

The runtime can quietly exclude only complete short, explicit neutral thanks/goodbye or knowledge-skip messages. This automatic exclusion writes nothing and does not complete older debt. Quoted, mixed actionable and ambiguous input stays on the model assessment path. This narrow transport shortcut is not a business classifier or permission grant.


### Optional content-bound Stop evidence

Within actual private-write authority, the existing `assess` accepts optional `--stop-evidence` JSON. Use version1 and state `no_issue`, `reported`, `unreported` or `unknown`. For the first three, `answerSha256` is the SHA256 of the exact intended final UTF-8 answer; it is report intent, never a claim of delivered/rendered text. Stop compares the host's actual `last_assistant_message` (bounded to32768 bytes), with no fuzzy matching. Missing/mismatched text is unknown, never proof of completion or permission to continue.

`no_issue` requires complete NO_DELTA and no registered current FAIL/CONFLICT check. `reported`/`unreported` additionally require `issue:{check:actual-current-check,anchors:[actual-source-or-knowledge]}`: one already-recorded FAIL/CONFLICT JSON check and1–3 already-recorded file anchors. The helper validates actual current fingerprints; a status label is not an issue. The model must judge relevance/necessity and whether fact/gap, impact and next action are sufficiently reported. This protocol binds that semantic claim to observed content; it is not an independent semantic oracle. Prefer complete reporting in the original answer, not a planned Stop round.

Only explicit assess stores this optional technical field in the same receipt, without answer prose/new files. A subsequent record or assess without intent clears it. Old Tasks/receipts remain readable without invented report evidence; no receipt/PENDING alone causes no continuation. A verified failure with unknown report evidence remains a visible limitation, not an automatic replay. Skip/suppression keeps its exact existing scope. Reported/no-issue outputs stay quiet without bookkeeping tails. Current content and legitimately readable scoped records support dedup; absent records do not support cross-session/restart global promises or implicit persistence.

Nonproject excludes only knowledge roles/project scanning, not another applicable Skill. Actual knowledge maintenance, private assessment and entry binding retain distinct authority. No metadata observation (`writes=0`, missing/unbound) establishes filesystem capability. Desktop rendering, actual trusted Hook events and future authorization recovery require separate live evidence.

## Authorized maintenance and first build

Record actual reads/sources before stable maintenance; actual targets/checks after writes, required validation and readback. Paths below are workspace-relative; flags repeat.

```text
node <packaged-helper> record --context <current-task> --status PENDING --read <existing-topic> --source <actual-source>
node <packaged-helper> record --context <current-task> --status UPDATED --read <existing-topic> --source <actual-source> --target <actual-target> --required-check true --check <actual-result.json>
```

Genuine first build with no prior entry uses `--initial-build true`, actual sources and no invented `--read`; retain the real search boundary in task evidence. UPDATED still needs real targets and any required passing checks. No bespoke validator is universally required. Hashes/receipts prove structural provenance, not actual reads, execution, semantics or authorization. Preserve project-required V0/Intake/PostSync or equivalent; generic checks do not replace them.

`--check` files are workspace-relative, not arbitrary host-private paths. Put actual check output only in an authorized project output location; if none exists, report that limitation rather than writing elsewhere. Use `--required-check true` whenever the project requires such an artifact; never downgrade that requirement after failure. With no project-specific artifact requirement, actual proportionate content/link/readback evidence may support completion without inventing a passing validator. Avoid redundant rereads; after successful writes/checks, record the actual result and assessment in one tool batch with checked exit status when supported.

Finish assessment after the actual maintenance disposition; a new maintenance write invalidates an earlier completed assessment. Keep original bytes/absence and last-written/read-back hash. Partial failure reports written/unwritten/verified/unknown parts. Restore only unchanged task-owned differences, preserving later edits and foreign locks. Main task owns build/check/readback → independently authorized connection → later independent normal consumption. Valid knowledge survives setup failure; technical success alone is not knowledge readiness. Repetition reads existing results first and repairs only unfinished authorized work.

### Final snapshot and recovery

Settle source edits and test changes before maintenance. Keep PENDING before the authorized knowledge write. Finalize once, after the last related write, readback and required checks on the final scope. Use either finish-maintenance (completed or matching existing) or the checked record UPDATED and assess pair. Preserve actual readiness limits. A passing check does not refresh a receipt. Quiet Stop proves nothing.

Use known changes, including newly relevant files outside the receipt, without another workspace scan. Reuse unchanged evidence. For changed sources or knowledge, reread affected inputs and targets, reconsider meaning, links and coverage, and repeat only affected or mandatory checks. For a replaced check alone, verify producer, input version, scope, targets and result before reuse. Do not rename an artifact to hide a stale scope.

For actual authorized maintenance still in this Task, preserve the previous scope and binding outcome before replacing the receipt. After reinspection, establish fresh PENDING with all applicable reads and sources before any further edits, then verify the real maintained targets and all required checks and finalize once. Do not repeat a binding, invent a write, drop evidence, just rehash, or use NO_DELTA to clear a warning. For partial results inspect stage, completedStages and binding readback first and recover only missing authorized work. If provenance or authority is uncertain, preserve the record and report the limitation. Never replay an ended Task.

### Guarded composition, when the host supports tool orchestration

After source interpretation, authority and target expectations are known, a standalone PENDING acknowledgement round adds no new decision. Use the host's actual documented return shapes, not assumed `success` flags:

```text
one execution batch:
  record PENDING; on nonzero exit return the actual failure
  perform authorized scoped writes, readback and every required check
  on failed/incomplete output return the actual partial result, not UPDATED
  record UPDATED with actual targets/checks; stop if unsuccessful
  assess using the actual completed state; inspect its exit too
then deliver the observed result
```

This is conditional composition of existing tools, not a new writer or semantic inference in the runtime. If the next action needs new semantic judgment, unavailable evidence or additional authority, return and make that decision normally. Never combine unsafe dependent operations merely to reduce calls.

## Connection and recovery

```text
node <packaged-helper> diagnose --cwd <actual-workspace> --data <host-private-data>
node <packaged-helper> integrate --cwd <actual-workspace> --entry <existing-entry> --data <host-private-data>
```

Diagnose is zero-write: no mkdir, write probe or housekeeping. available-not-write-probed is not writing/event proof. Reuse a valid binding; changed text is a freshness signal. Different-entry migration additionally requires its authority and `--expect <diagnose.locatorHash>`. The bounded exclusive root lock and fingerprint compare preserve concurrent/foreign state; do not auto-reclaim uncertain locks. A nonzero exit requires inspecting applied/unchanged/changed/unknown state before retry/restore. Preserve exact original bytes/absence and last write; integrate never writes project policy/content.

Nested repositories/independent worktrees do not inherit outer scope. Non-Git uses an explicit canonical root. Technical state remains local; project facts stay in recognized Markdown/ADR or equivalent, never the package. Technical cleanup is bounded and owner/fingerprint-protected; deleting metadata neither completes work nor deletes knowledge.

## Minimal external entry agreement, only if needed and authorized

Show a precise addition to an existing approved project entry, not a governance copy:
1. Locate relevant existing knowledge before substantive decisions, reusing current evidence and project-required checks.
2. Before final delivery, separately assess knowledge readiness, automatic setup readiness and durable delta; maintain within authority or report a concrete gap/next action once. Respect skip/suppression and read-only.
3. Use the available Logic Sync daily role; if unavailable retain native entry and mark only the affected automatic capability limited. No automatic downloads or unrun-check claims.

Reference a stable capability/current project knowledge, never a machine/versioned cache. Hook and entry reuse one current assessment/budget. Show exact external differences and owned recovery; obtain the action's authority, no silent global settings. An unloaded plugin has no automatic setup opportunity. Verify actual normal task lookup/judgment/final reminder or quiet behavior, not link existence. Support levels: default active verified / companion-entry verified / explicit-only limited; only the first two meet the active target.

## Final delivery and cooperation

No issue: quiet. Concrete issue: one compact factual gap, impact, next action and missing authority/person operation. DEFER/CONFLICT visible unless suppressed; suppression does not resolve them. Traceable decisions may scope repeat reminders where private records are supported; never invent durable memory. Relevant source/entry/config/user changes need fresh judgment, not permanent good-cache assumptions.

### State-scoped reminder decisions

Default suppression is this turn only. Persist a wider decision only when the user explicitly defers/declines the specific issue for this local worktree while its relevant state stays unchanged. Current Task `priorNotices` lists only candidate references, not active exemptions. Match the issue to its listed type/anchors, then use `--notice-use <id>` with the normal project assessment before relying on it; the helper checks current source, entry, runtime and issue state. Changed/limited/absent records are not completion or persistent memory. Do not invent a decision from a lack of authority, silence or a previous model-generated DEFER.

```text
node <helper> assess --context <Task> --applicability project --knowledge missing --technical ready --disposition DEFER --notice-type knowledge-gap --notice-decision defer --notice-scope worktree-state --notice-anchor <actual-source>
node <helper> assess --context <Task> --applicability project --knowledge missing --technical ready --disposition DEFER --notice-use <matching-prior-id>
```

Types: knowledge-gap / technical-gap / knowledge-delta / knowledge-conflict. Record only the current explicit user decision; source session/turn identifies its trace, not independent proof of authority. Anchors are actual relevant files, not message text. `active` applies only to that scoped reminder: do not re-ask it, but do not hide a new issue, current correctness/safety conflict or an open item when overall completion is requested. It never changes the global `suppressed` flag, authorizes writes, clears PENDING/DEFER or marks knowledge complete.

The store is one bounded local technical journal per canonical worktree, not a backlog service or cross-machine Memory. It retains at most 8 decisions, 16 bounded file anchors per decision and 32 KiB per journal; these are storage limits, not business/project validation policy. Capacity, corruption, foreign ownership/lock or inaccessible data yields `limited`, preserving prior data rather than silently evicting a decision. Report the actual retention limitation; no permanent or cross-project exemption is promised. Owned exit may remove these technical records, never the project knowledge.

Handoff material is a candidate source, not knowledge or permission. NO_REPLY stays closed. Review/technical success, knowledge completion, deployment and business acceptance stay separate. No forced plugin chain or recursive dispatch. Knowledge debt does not invalidate independent delivery, but material correctness conflicts remain visible.
