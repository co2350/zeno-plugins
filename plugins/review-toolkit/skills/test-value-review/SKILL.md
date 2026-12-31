---
name: test-value-review
description: "哪些测试值得保留、合并或退出？Use for decisions about regression scope, temporary checks and test retention. Skip execution alone, fixed examples, copyediting and settled decisions with unchanged evidence."
---

# Test Value Review

Supply a read-only retention decision inside the current task. Reuse existing scope and evidence. Follow the project's vocabulary, required defenses, checks and authorization. When the project has its own categories, use them directly. Otherwise use these defaults for software tests.

## Grade the obligation

Group by failure, boundary and lifetime. Split only when a distinct input, assertion or deadline changes the decision. Check lifetime before severity. Do not multiply the same proof across entry points unless integration behavior or a required contract differs.

- **D · 临时验证** — A development probe with no continuing obligation. Keep it local to the investigation. If it exposes a recurring defect, grade the regression that would catch the defect separately.
- **C · 阶段保障** — A real obligation ends on a verifiable event. Even a critical check may be temporary and mandatory now. State the exit evidence, including applicable live consumers, upgrade paths and rollback commitments. When these end, reassess any remaining obligation. A known end to support differs from no recent traffic.
- **A · 核心保护** — A continuing obligation whose failure can cause serious harm or breach a hard boundary, such as data isolation or duplicate payment.
- **B · 持续回归** — Other continuing contracts or credible recurring failures with a concrete consequence.

Only A and B qualify for long-term retention. For mixed lifetimes, separate the lasting invariant from the transitional mechanism. If the lifetime is unclear, preserve the existing protection and identify the deciding fact. A vanished obligation or a redundant example is a retirement or consolidation candidate. Missing proof is never a reason to downgrade.

## Check what the suite actually catches

Test the proposed remainder as a whole. Which credible error still passes if this example disappears? Trace preconditions to the target branch, the observable assertion, the real dependency and the latest acceptable detection stage. Keep independent defenses required by the project. Even an A-grade obligation can have redundant examples.

For compound conditions, hold other guards at passing values and vary the target guard. A disabled user from another school may be rejected even when school filtering is broken. Also check whether a new guard now masks an old negative case. For parameter changes, compare meaningful inputs and effective assertions before and after. Equal method IDs, counts or a green summary can hide a replaced boundary. Require evidence that the retained scenarios actually run in time before claiming they cover the change.

Use representative inputs. Extend a test for a new boundary, branch, reproducible failure or explicit contract. Keep the recommendation proportional. For a grading request, show the grade, action and decisive reason for each distinct obligation. In development, integrate only decision-changing findings into the existing answer. Revisit only affected conclusions. This skill grants no edits, test execution or changes to gates.
