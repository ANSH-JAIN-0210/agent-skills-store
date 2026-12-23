---
name: mcp-server-review
description: Review MCP tools and transport behavior before exposing a local integration.
license: MIT
---

# mcp server review

Inventory tools, schemas, permissions and data destinations. Identify every operation that can mutate state and its authorization boundary. For stdio reserve stdout for protocol traffic and send diagnostics to stderr. Bound input size and result pagination.

Use an SDK client to initialize, enumerate and call a read-only tool with valid and invalid arguments. Check cancellation and shutdown. Verify tool errors do not disclose filesystem paths or secrets. Report observed capabilities and untested transports.
