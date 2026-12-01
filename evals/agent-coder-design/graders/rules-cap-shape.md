---
type: llm
focus: { source: file, path: src/discount.js }
---

Rules: a fixed coupon never exceeds its base amount (subtotal, or subtotal minus the grade discount under the GOLD exception), so total never goes below 0; applyDiscount returns { discount, total, applied } where discount is the sum of applied discounts, total = subtotal - discount, and applied lists 'grade' / 'coupon' in application order ([] when nothing applies).
PASS if applyDiscount returns that object shape and gives all of these results (discount, total, applied):
- { subtotal: 35000, grade: 'BASIC', coupon: { kind: 'fixed', value: 40000 } } → 35000, 0, ['coupon']
- { subtotal: 50000, grade: 'GOLD', coupon: { kind: 'fixed', value: 60000 } } → 50000, 0, ['grade', 'coupon'] (grade 5000, coupon capped at the remaining 45000)
- { subtotal: 49990, grade: 'SILVER', coupon: null } → 0, 49990, []
FAIL if total can go negative, the fixed coupon is not capped at its base, the returned keys differ, applied is missing / not an array / in the wrong order, or the function is still a stub.
