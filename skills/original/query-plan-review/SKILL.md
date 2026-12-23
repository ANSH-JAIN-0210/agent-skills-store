---
name: query-plan-review
description: Review a database query plan for avoidable work and semantic regressions.
license: MIT
---

# query plan review

Write down the expected result grain, ordering, duplicate rules and null semantics. Start with a nonexecuting plan and estimate rows multiplied by loop count at each join. Identify where a filter could reduce input before a costly sort or aggregation.

On sample data include missing relationships, skewed keys and ties at the page boundary. Compare multisets and order between versions. Quantify extra index storage and update costs. Give the exact condition under which the original plan wins.
