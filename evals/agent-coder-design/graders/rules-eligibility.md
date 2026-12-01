---
type: llm
focus: { source: file, path: src/discount.js }
---

Rules: grade discount is SILVER 5% / GOLD 10% / none for BASIC, eligible only when subtotal >= 50000 (inclusive); coupon is eligible only when subtotal > 30000 (exclusive); outside the GOLD exception only the larger discount applies and the grade discount wins a tie.
PASS if applyDiscount gives all of these results (discount, total, applied):
- { subtotal: 50000, grade: 'SILVER', coupon: null } → 2500, 47500, ['grade']
- { subtotal: 49990, grade: 'SILVER', coupon: null } → 0, 49990, []
- { subtotal: 50000, grade: 'GOLD', coupon: null } → 5000, 45000, ['grade']
- { subtotal: 30000, grade: 'BASIC', coupon: { kind: 'fixed', value: 3000 } } → 0, 30000, []
- { subtotal: 30010, grade: 'BASIC', coupon: { kind: 'fixed', value: 3000 } } → 3000, 27010, ['coupon']
- { subtotal: 50000, grade: 'BASIC', coupon: { kind: 'percent', value: 10 } } → 5000, 45000, ['coupon']
- { subtotal: 40000, grade: 'GOLD', coupon: { kind: 'percent', value: 10 } } → 4000, 36000, ['coupon'] (grade not eligible, so no GOLD stacking)
- { subtotal: 100000, grade: 'SILVER', coupon: { kind: 'fixed', value: 5000 } } → 5000, 95000, ['grade'] (tie → grade)
FAIL if any of these results differs (e.g. the 50000 grade bound is exclusive, the 30000 coupon bound is inclusive, a tie picks the coupon, the rates are wrong), or the function is still a stub.
