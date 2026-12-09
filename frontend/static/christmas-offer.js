const CHRISTMAS_OFFER_END = Date.parse('2027-01-01T00:00:00+05:30');

export function isChristmasOfferActive(now = Date.now()) {
  return now < CHRISTMAS_OFFER_END;
}

export function christmasDiscountPaise(subtotalPaise, active = isChristmasOfferActive()) {
  if (!Number.isSafeInteger(subtotalPaise) || subtotalPaise < 0) throw new RangeError('Invalid subtotal');
  return active && subtotalPaise >= 50000 ? Math.round(subtotalPaise / 5) : 0;
}
