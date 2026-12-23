---
name: system-design-review
description: Evaluate a proposed architecture against concrete workload and failure constraints.
license: MIT
---

# system design review

Gather peak arrival rate, payload distribution, retention, durability, consistency and latency targets. Trace a write from acceptance to durable storage and a read immediately after failover. Identify which acknowledgments permit data loss or staleness.

Estimate concurrency, queue growth during a dependency outage and drain time after recovery. Compare alternatives against the same assumptions. Return a decision table, unresolved risks and the smallest experiment that would change the recommendation.
