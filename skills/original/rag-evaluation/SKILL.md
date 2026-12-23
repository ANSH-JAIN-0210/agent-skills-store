---
name: rag-evaluation
description: Measure retrieval coverage and grounded answers on a labeled question set.
license: MIT
---

# rag evaluation

Freeze the corpus revision, chunking parameters, retriever and model. Build answerable, ambiguous and unanswerable slices with evidence identifiers. Split by document family to prevent leakage.

Measure recall at k against gold evidence before judging generation. Repeat missing answers with oracle context to isolate retrieval failures. For each factual claim record supporting passage or unsupported status. Compare abstention precision and latency by slice, retaining paired regressions for manual review.
