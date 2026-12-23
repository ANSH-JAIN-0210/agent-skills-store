---
name: rate-limit-design
description: Choose a request budget and validate its fairness under bursts and retries.
license: MIT
---

# rate limit design

Identify the scarce resource and measure its sustainable throughput under target latency. Define the identity key and rules for shared clients, anonymous traffic and multiple regions. Calculate refill rate, burst capacity and the maximum aggregate overshoot across replicas.

Simulate a noisy client beside a low-volume client, clock skew and a cache outage. Define fail behavior by route. Check Retry-After and jittered client backoff. Return a test schedule with expected accepts and denials at each timestamp.
