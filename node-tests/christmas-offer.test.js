import test from 'node:test';
import assert from 'node:assert/strict';
import nunjucks from 'nunjucks';
import { isChristmasOfferActive } from '../frontend/static/christmas-offer.js';
import { orderTotals } from '../backend/order-totals.js';
import { paymentPlanTotals } from '../backend/payment-plans.js';

const justBeforeCutoff = Date.parse('2026-12-31T23:59:59.999+05:30');
const cutoff = Date.parse('2027-01-01T00:00:00+05:30');

test('Christmas offer starts at ₹500 and discounts only merchandise', () => {
  assert.deepEqual(orderTotals(49999, justBeforeCutoff), { subtotal_paise: 49999, discount_paise: 0, shipping_paise: 8000, total_paise: 57999 });
  assert.deepEqual(orderTotals(50000, justBeforeCutoff), { subtotal_paise: 50000, discount_paise: 10000, shipping_paise: 8000, total_paise: 48000 });
  assert.equal(orderTotals(50003, justBeforeCutoff).discount_paise, 10001);
  assert.deepEqual(orderTotals(100000, justBeforeCutoff), { subtotal_paise: 100000, discount_paise: 20000, shipping_paise: 0, total_paise: 80000 });
});

test('payment plans charge the discounted total with the existing COD fee', () => {
  const total = orderTotals(50000, justBeforeCutoff).total_paise;
  assert.equal(paymentPlanTotals(total, 'full').online_paise, 48000);
  const partial = paymentPlanTotals(total, 'partial_cod');
  assert.equal(partial.online_paise, 23400);
  assert.equal(partial.balance_due_paise, 33600);
  assert.equal(partial.payable_total_paise, 57000);
});

test('invalid subtotals cannot receive a Christmas discount', () => {
  for (const value of [-1, 1.5, NaN, Infinity, '50000']) assert.throws(() => orderTotals(value), RangeError);
});

test('the Christmas discount ends at midnight IST without changing shipping or payment-plan rules', () => {
  for (const now of [cutoff, cutoff + 1, Date.parse('2027-01-15T00:00:00+05:30')]) {
    for (const [subtotal, shipping] of [[49999, 8000], [50000, 8000], [100000, 0]]) {
      assert.deepEqual(orderTotals(subtotal, now), {
        subtotal_paise: subtotal, discount_paise: 0, shipping_paise: shipping, total_paise: subtotal + shipping
      });
    }
    const total = orderTotals(50000, now).total_paise;
    assert.equal(paymentPlanTotals(total, 'full').online_paise, 58000);
    assert.deepEqual(paymentPlanTotals(total, 'partial_cod'), {
      plan: 'partial_cod', online_paise: 26400, partial_cod_fee_paise: 9000,
      balance_due_paise: 40600, payable_total_paise: 67000
    });
  }
});

test('checkout and the storefront footer use the same offer state at the cutoff', () => {
  const env = nunjucks.configure('frontend/templates', { autoescape: true });
  env.addFilter('money', n => (Number(n || 0) / 100).toFixed(2));
  env.addFilter('json_safe', JSON.stringify);
  const render = now => env.render('checkout.html', {
    profile: { addresses: [] }, product_json: [], christmas_offer_active: isChristmasOfferActive(now)
  });
  const before = render(justBeforeCutoff);
  assert.match(before, /class="christmas-offer-board"/);
  assert.match(before, /id="christmasDiscountRow" data-offer-active="true"/);
  const after = render(cutoff);
  assert.doesNotMatch(after, /class="christmas-offer-board"/);
  assert.match(after, /id="christmasDiscountRow" data-offer-active="false" hidden/);
});
