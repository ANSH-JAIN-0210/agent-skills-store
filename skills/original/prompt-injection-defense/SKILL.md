---
name: prompt-injection-defense
description: Design trust boundaries for assistants that consume untrusted documents.
license: MIT
---

# prompt injection defense

Map user intent, trusted policy, retrieved content and tool outputs separately. Keep instructions from documents in data fields. Validate tool arguments against the original authorization and restrict destinations through an allowlist outside the model.

Use inert fixtures containing conflicting instructions and a mock tool recorder. Assert that unauthorized actions produce no side effects and sensitive fields stay out of outputs. Review logs for excessive retention. Report gaps and residual risks.
