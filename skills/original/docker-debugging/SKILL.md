---
name: docker-debugging
description: Trace a failing container from startup through its first health check.
license: MIT
---

# docker debugging

Collect the image digest, exit status, restart count, health history and redacted last log lines. Compare entrypoint and command with the intended executable. For a kill check OOMKilled and memory limits before attributing it to the process.

For a running container compare listener address, container port and published port. Test DNS separately from TCP reachability in an approved sandbox. Check mount ownership without writing. Return the first failing boundary, one reversible change and a repeatable health probe. Never prune volumes.
