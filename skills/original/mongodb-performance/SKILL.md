---
name: mongodb-performance
description: Investigate MongoDB slow reads and cursor behavior with representative query shapes.
license: MIT
---

# mongodb performance

Redact literals and group profiler samples by namespace and shape. Record read preference, shard targeting and result size. Inspect winning and rejected plans using queryPlanner first. Check whether bounds align with equality, sort and range fields.

On a disposable fixture compare totalKeysExamined, totalDocsExamined and nReturned. For zero results report raw counts. Check multikey expansion and blocking sorts. Include getMore latency before proposing an index. Provide a rollback and write-cost estimate.
