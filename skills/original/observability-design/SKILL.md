---
name: observability-design
description: Design actionable telemetry for a request path with an explicit service objective.
license: MIT
---

# observability design

Start with the user-visible outcome and define numerator, denominator, exclusions and time window. Select latency histogram boundaries around the target. Map a single trace through asynchronous boundaries and preserve correlation identifiers without logging payloads.

Estimate series counts before adding labels. Replace user IDs and raw URLs with bounded classes. Describe alert thresholds, missing-data behavior, on-call action and recovery. Test a simulated outage and a quiet period before enabling paging.
