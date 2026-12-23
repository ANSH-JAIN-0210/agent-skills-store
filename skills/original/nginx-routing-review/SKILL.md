---
name: nginx-routing-review
description: Review Nginx routing changes for URI handling and upstream regressions.
license: MIT
---

# nginx routing review

Work from a redacted configuration including relevant includes. Tabulate host, scheme, URI and expected upstream for normal requests, trailing slashes, encoded paths and query strings. Resolve server selection before testing prefix and regex locations.

Trace rewrite and proxy_pass URI replacement separately. Check forwarded headers at the trusted boundary. Validate syntax on a matching staging image and compare observed upstream paths against the table. Include a rollback configuration and reload verification.
