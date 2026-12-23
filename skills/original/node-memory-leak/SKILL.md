---
name: node-memory-leak
description: Distinguish JavaScript retention from native memory growth in Node services.
license: MIT
---

# node memory leak

Replay a bounded workload on an isolated replica. Sample rss, heapUsed, external, arrayBuffers and completed requests every ten seconds. Compare quiet periods after equal batches. A rising heap floor suggests retention. Flat heap with rising RSS warrants allocator and buffer inspection.

Only with sufficient headroom and permission take two heap snapshots off production. Treat snapshots as secrets. Diff retained size and follow dominators to listeners, caches or closures. Cap one suspect resource and repeat. Report bytes per request after cooldown.
