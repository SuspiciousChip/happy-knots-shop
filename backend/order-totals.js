import { shippingPaise } from './shipping.js';
import { christmasDiscountPaise, isChristmasOfferActive } from '../frontend/static/christmas-offer.js';

export function orderTotals(subtotalPaise, now = Date.now()) {
  const discount = christmasDiscountPaise(subtotalPaise, isChristmasOfferActive(now));
  const shipping = shippingPaise(subtotalPaise);
  return { subtotal_paise: subtotalPaise, discount_paise: discount, shipping_paise: shipping, total_paise: subtotalPaise - discount + shipping };
}
