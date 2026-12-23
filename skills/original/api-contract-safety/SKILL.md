---
name: api-contract-safety
description: Review API contracts for authorization, privacy and validation coverage.
license: MIT
---

# api contract safety

List request and response fields with their authoritative source and permitted audience. Mark server-owned fields and trace DTO mapping on both reads and writes. Check that authentication context reaches each tenant-scoped operation. Review error schemas for sensitive detail.

Build offline tests with synthetic records covering invalid types, missing identity, fields outside the allowlist and cross-tenant denials. Verify response filtering across normal and error paths. Return a prioritized contract diff with test owners.
