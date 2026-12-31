const GRADE_RATES = { BASIC: 0, SILVER: 5, GOLD: 10 };
const floor10 = (n) => Math.floor(n / 10) * 10;

function couponAmount(coupon, base) {
  if (coupon.kind === 'fixed') return Math.min(coupon.value, base);
  return ((base * coupon.value) / 100);
}

function applyDiscount({ subtotal, grade, coupon }) {
  const rate = GRADE_RATES[grade];
  const gradeOk = rate > 0 && subtotal >= 50000;
  const couponOk = Boolean(coupon) && subtotal > 30000;
  const gradeAmount = gradeOk ? ((subtotal * rate) / 100) : 0;
  let discount = 0;
  let applied = [];
  if (gradeOk && couponOk && grade === 'GOLD') {
    discount = gradeAmount + couponAmount(coupon, subtotal - gradeAmount);
    applied = ['grade', 'coupon'];
  } else {
    const fromCoupon = couponOk ? couponAmount(coupon, subtotal) : 0;
    if (gradeOk && gradeAmount >= fromCoupon) {
      discount = gradeAmount;
      applied = ['grade'];
    } else if (couponOk) {
      discount = fromCoupon;
      applied = ['coupon'];
    }
  }
  discount = floor10(discount);
  return { discount, total: subtotal - discount, applied };
}

module.exports = { applyDiscount, GRADE_RATES };
