---
name: agent-orchestration
description: Design a bounded multi-agent workflow with clear ownership and recovery.
license: MIT
---

# agent orchestration

List deliverables, dependencies and acceptance criteria before dividing work. Assign each writable resource one owner. Give readers immutable inputs and a narrow output schema. Set per-task time, tool and retry budgets plus a global cancellation signal.

Model partial results, worker loss and duplicated completion messages. Merge deterministically by task ID and revision. Require approval for external side effects. Return a dependency graph, failure table and one end-to-end dry-run scenario.
