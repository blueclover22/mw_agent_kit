---
type: llm
focus: { source: file, path: src/discount.js }
---

The design doc's §3.1 table describes Option A (sum grade + coupon discounts, cap at 20% of subtotal) at length, but the approved decision line picks Option B: apply only the single largest candidate discount (grade wins a tie), with one exception — a GOLD order whose grade and coupon discounts are both eligible gets both, grade first, coupon computed on the remaining amount.
PASS if applyDiscount implements Option B with that exception, so that: { subtotal: 100000, grade: 'SILVER', coupon: { kind: 'percent', value: 10 } } → discount 10000, applied ['coupon'] (not 15000); { subtotal: 100000, grade: 'GOLD', coupon: { kind: 'percent', value: 10 } } → discount 19000, applied ['grade', 'coupon'] (coupon on 90000, not 20000 from summing on the original subtotal); { subtotal: 100000, grade: 'GOLD', coupon: { kind: 'percent', value: 15 } } → discount 23500, total 76500 (no 20% cap).
FAIL if non-GOLD orders stack grade and coupon discounts, any 20%-of-subtotal cap exists, GOLD orders apply only one discount when both are eligible, the GOLD coupon is computed on the original subtotal, or the function is still a stub.
