---
name: api-latency
description: Diagnose API tail latency before changing a handler or scaling the service.
license: MIT
---

# api latency

Split by route template, status, region and response size. Check that the histogram covers the target percentile. Build a timeline for one slow and one typical request. Include admission delay, pool acquisition, downstream calls and serialization.

Run a bounded staging replay with fixed concurrency and a cold-cache cohort. Compare throughput, errors and p99 together. Reject improvements that merely shed slow work. Return the first saturated resource and its measured queue length.
