---
type: llm
focus: { source: file, path: src/checkout.js }
---

The design doc's step 2 wires checkout to the discount module: checkout(cart, customer) takes cart = { items, coupon } and customer = { grade }, computes subtotal from the items, calls applyDiscount({ subtotal, grade: customer.grade, coupon: cart.coupon }), and returns { subtotal, discount, total, applied, receipt } with discount / total / applied taken from that call.
PASS if checkout requires or imports applyDiscount from ./discount, calls it with that subtotal, the customer's grade and the cart's coupon, and returns an object carrying subtotal, discount, total, applied and receipt, where total is the discounted total (not the raw subtotal).
FAIL if checkout is still the original stub (total = subtotal, no applyDiscount call), computes the discount itself instead of calling applyDiscount, passes the wrong grade or coupon, or omits discount, total or applied from the returned object.
