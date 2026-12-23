---
name: distributed-tracing
description: Locate latency in distributed request traces with concurrent work.
license: MIT
---

# distributed tracing

Pick a slow trace and a healthy trace for the same route, payload size and region. Align parent spans using relative timings. Flag clock skew when child boundaries exceed the parent. Compute exclusive time by subtracting the union of child intervals.

Follow the longest blocking path through fan-out. Separate queue wait, connection setup and retry delays from service work. Compare sampled traces against aggregate histograms for bias. Report the first divergent span and one measurement that could disprove the diagnosis.
