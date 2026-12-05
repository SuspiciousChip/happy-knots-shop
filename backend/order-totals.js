import { shippingPaise } from './shipping.js';
import { christmasDiscountPaise } from '../frontend/static/christmas-offer.js';

export function orderTotals(subtotalPaise) {
  const discount = christmasDiscountPaise(subtotalPaise);
  const shipping = shippingPaise(subtotalPaise);
  return { subtotal_paise: subtotalPaise, discount_paise: discount, shipping_paise: shipping, total_paise: subtotalPaise - discount + shipping };
}
