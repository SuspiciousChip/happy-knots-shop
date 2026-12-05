import test from 'node:test';
import assert from 'node:assert/strict';
import { orderTotals } from '../backend/order-totals.js';
import { paymentPlanTotals } from '../backend/payment-plans.js';

test('Christmas offer starts at ₹500 and discounts only merchandise', () => {
  assert.deepEqual(orderTotals(49999), { subtotal_paise: 49999, discount_paise: 0, shipping_paise: 8000, total_paise: 57999 });
  assert.deepEqual(orderTotals(50000), { subtotal_paise: 50000, discount_paise: 10000, shipping_paise: 8000, total_paise: 48000 });
  assert.equal(orderTotals(50003).discount_paise, 10001);
  assert.deepEqual(orderTotals(100000), { subtotal_paise: 100000, discount_paise: 20000, shipping_paise: 0, total_paise: 80000 });
});

test('payment plans charge the discounted total with the existing COD fee', () => {
  const total = orderTotals(50000).total_paise;
  assert.equal(paymentPlanTotals(total, 'full').online_paise, 48000);
  const partial = paymentPlanTotals(total, 'partial_cod');
  assert.equal(partial.online_paise, 23400);
  assert.equal(partial.balance_due_paise, 33600);
  assert.equal(partial.payable_total_paise, 57000);
});

test('invalid subtotals cannot receive a Christmas discount', () => {
  for (const value of [-1, 1.5, NaN, Infinity, '50000']) assert.throws(() => orderTotals(value), RangeError);
});
