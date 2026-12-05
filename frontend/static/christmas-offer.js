export function christmasDiscountPaise(subtotalPaise) {
  if (!Number.isSafeInteger(subtotalPaise) || subtotalPaise < 0) throw new RangeError('Invalid subtotal');
  return subtotalPaise >= 50000 ? Math.round(subtotalPaise / 5) : 0;
}
