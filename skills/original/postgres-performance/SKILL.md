---
name: postgres-performance
description: Investigate slow PostgreSQL queries and verify plan changes safely.
license: MIT
---

# postgres performance

Identify a normalized statement by total time and calls. Capture representative parameter distributions without customer values. Start with EXPLAIN in JSON form. ANALYZE executes the statement, so use an isolated replica and bounded read query only.

Find the first large estimate error, multiply actual rows by loops and distinguish disk reads from cache hits. Check stats freshness and column correlation before suggesting an index. Include write amplification, lock risk and a rollback. Compare buffers and latency across selective and broad inputs.
