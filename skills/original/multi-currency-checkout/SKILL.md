---
name: multi-currency-checkout
description: Test currency precision, localized prices and refund reconciliation in a checkout sandbox. Use when adding a market or diagnosing a factor-of-100 mismatch.
license: MIT
---

# Check a multi-currency checkout

Use synthetic orders, a sandbox gateway and redacted fixtures. Never initiate live transactions. Record the currency code, gateway operation, expected units and the relevant provider documentation for that operation. Payment and payout conventions can differ.

1. Trace one test amount from the product catalog through the cart, serialized gateway request, webhook, ledger and receipt. Label the unit at every boundary. Record the currency alongside the amount. Reject a missing or changed currency.
2. Exercise zero, two and three fraction digits in a mock adapter. With a configured exponent of 0, JPY 1234 maps to 1234 units. With 2, USD 12.34 maps to 1234. With 3, KWD 1.234 maps to 1234. These expectations test the configured adapter. Verify provider-specific overrides separately.
3. Check rounding using exact decimals or integers. Split 100 units among three equal lines. Under a largest-remainder rule with a stable first-line tie break the expected allocation is 34, 33, 33. Verify the sum and repeat with reordered lines. If the contract uses another rule, derive the fixture from it.
4. Render the same USD price in en-US, de-DE and ar-EG. Compare parts from a locale-aware formatter. Preserve currency identity, decimal separators, nonbreaking spaces and directional marks. Ensure the localized label never becomes the gateway input.
5. Replay a signed sandbox event through the provider's authorized test harness. Repeat the event, refund one line and reconcile again. Check that duplicate deliveries leave the ledger unchanged and total refunds never exceed capture.

Return a table of the boundary, expected amount and unit, observed value, mismatch and regression test. Separate display defects from accounting defects. Mark unsupported currency combinations explicitly.
