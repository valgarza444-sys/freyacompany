// 2027 HOME promotion — the single source of truth for prices, limits and dates.
// Used by the /reserve-home page AND by the server function that checks every reservation,
// so the page can never show a price the server won't accept.

export const PROMO = {
  priceHome: 150,
  priceStack: 50,
  maxHomes: 3,                                  // per reservation
  // December 31, 2026 at 11:59:59 PM Central Time
  deadline: '2027-01-01T05:59:59Z',
  deadlineText: 'December 31, 2026 at 11:59 PM Central Time',
  paymentHours: 48,
  expirationText: 'December 31, 2027',
  termsVersion: '2026-12-06',
  zelle: {
    name: '',                                   // TODO: exact name Zelle shows customers
    contact: '',                                // TODO: Zelle email or phone
    qr: '/images/promo/zelle-qr.png',           // TODO: add the QR image from the banking app
  },
};

export function quote(homes, stacks) {
  return homes * PROMO.priceHome + stacks * PROMO.priceStack;
}

// Payment is due 48 hours after the reservation, but never after the promotion deadline.
export function paymentDue(fromMs) {
  return new Date(Math.min(fromMs + PROMO.paymentHours * 3600e3, Date.parse(PROMO.deadline)));
}
