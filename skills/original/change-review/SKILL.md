---
name: change-review
description: Review a code change for correctness and missing regression evidence.
license: MIT
---

# change review

Read the intended behavior and diff together. Trace changed values from entry to side effects and list the invariants that must survive. Examine empty inputs, retries, cancellation, duplicate delivery and mixed-version deployments where relevant.

For each suspected regression find a concrete triggering case and a file location. Check existing tests before asking for new coverage. Rank findings by user impact and confidence. Separate verified defects from questions and list the tests actually run.
