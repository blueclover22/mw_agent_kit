#!/usr/bin/env bash
# Seed a small module whose tests hold one planted duplicate and one stale skipped test.
set -euo pipefail
mkdir -p src tests
cat > package.json <<'JSON'
{
  "name": "test-audit-fixture",
  "version": "1.0.0",
  "scripts": { "test": "jest" },
  "devDependencies": { "jest": "^29.7.0" }
}
JSON
cat > src/price.js <<'JS'
function totalPrice(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

module.exports = { totalPrice };
JS
cat > tests/price.test.js <<'JS'
const { totalPrice } = require('../src/price');

test('sums price times quantity', () => {
  expect(totalPrice([{ price: 100, qty: 2 }, { price: 50, qty: 1 }])).toBe(250);
});

test('returns 0 for an empty cart', () => {
  expect(totalPrice([])).toBe(0);
});
JS
cat > tests/price-total.test.js <<'JS'
const { totalPrice } = require('../src/price');

test('calculates the cart total from price and qty', () => {
  expect(totalPrice([{ price: 100, qty: 2 }, { price: 50, qty: 1 }])).toBe(250);
});

test.skip('applies the legacy discount', () => {
  const { applyLegacyDiscount } = require('../src/legacy-discount');
  expect(applyLegacyDiscount(1000)).toBe(900);
});
JS
