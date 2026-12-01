---
type: llm
focus: { source: file, path: src/discount.js }
---

Rule R3: each percent discount amount is floored to a multiple of 10 won immediately when it is computed (2716.05 → 2710); candidate comparison and the GOLD coupon base both use the floored amounts; nothing is re-rounded at the end; fixed coupon amounts are used as-is.
PASS if applyDiscount gives all of these results (discount, total, applied):
- { subtotal: 54321, grade: 'SILVER', coupon: null } → 2710, 51611, ['grade'] (floor to 10, not round to 2720, not floor to 1 won 2716)
- { subtotal: 50100, grade: 'SILVER', coupon: { kind: 'fixed', value: 2503 } } → 2503, 47597, ['coupon'] (grade 2505 floors to 2500 before the comparison, so the 2503 coupon wins)
- { subtotal: 51980, grade: 'GOLD', coupon: { kind: 'percent', value: 20 } } → 14540, 37440, ['grade', 'coupon'] (grade 5198 → 5190, coupon 20% of 46790 = 9358 → 9350; flooring only the summed 14554.4 would wrongly give 14550)
FAIL if any of these results differs (rounding instead of flooring, flooring to 1 won, comparing unfloored amounts, or flooring only once at the end), or the function is still a stub.
