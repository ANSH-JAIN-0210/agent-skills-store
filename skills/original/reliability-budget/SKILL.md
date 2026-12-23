---
name: reliability-budget
description: Translate a service objective into an error budget and release decision.
license: MIT
---

# reliability budget

Define a good event, eligible traffic and rolling window. Count successful events from the same population as the denominator. Calculate allowable failures as eligible events times one minus the objective fraction. Keep observed and projected volumes separate.

Compare recent and long-window burn rates. Flag missing monitoring periods and zero-volume windows as unknown. Model the impact of a proposed rollout with bounded exposure. Record the stop threshold, owner and next review time.
