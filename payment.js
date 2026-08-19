/**
 * TEST-MODE PAYMENT SIMULATOR
 * ----------------------------------------------------------------
 * This does NOT move real money and is NOT connected to a real bank,
 * card network, or payment processor. It exists so the checkout flow
 * behaves like a real one (validation, processing delay, decline
 * handling) without touching real financial infrastructure.
 *
 * To take real payments, replace this file with a real integration
 * (e.g. the Stripe Node SDK using your own live secret key) and
 * follow that provider's PCI-compliance requirements. Never collect
 * raw card numbers on your own server in a production app — use the
 * provider's hosted fields / Elements / tokenization instead.
 * ----------------------------------------------------------------
 */

function luhnCheck(num) {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 12) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function validateExpiry(expiry) {
  const m = /^(\d{2})\s*\/\s*(\d{2,4})$/.exec(expiry || '');
  if (!m) return false;
  let [, mm, yy] = m;
  mm = parseInt(mm, 10);
  yy = yy.length === 2 ? 2000 + parseInt(yy, 10) : parseInt(yy, 10);
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  const expDate = new Date(yy, mm, 0, 23, 59, 59);
  return expDate >= now;
}

// Well-known "always declines" test numbers, mirroring the convention
// real test-mode gateways use (e.g. Stripe's 4000000000000002).
const FORCE_DECLINE_NUMBERS = new Set([
  '4000000000000002',
  '4000000000009995',
]);

/**
 * Simulates submitting a payment. Always resolves (never throws) with
 * { success, code, message }.
 */
async function processPayment({ cardNumber, expiry, cvv, name, amount }) {
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 500)); // simulate network latency

  const digits = (cardNumber || '').replace(/\D/g, '');

  if (!name || name.trim().length < 2) {
    return { success: false, code: 'invalid_name', message: 'Enter the name on the card.' };
  }
  if (!luhnCheck(digits)) {
    return { success: false, code: 'invalid_card', message: 'Card number looks invalid.' };
  }
  if (!/^\d{3,4}$/.test(cvv || '')) {
    return { success: false, code: 'invalid_cvv', message: 'CVV must be 3 or 4 digits.' };
  }
  if (!validateExpiry(expiry)) {
    return { success: false, code: 'invalid_expiry', message: 'Card expiry date is invalid or in the past.' };
  }
  if (FORCE_DECLINE_NUMBERS.has(digits)) {
    return { success: false, code: 'card_declined', message: 'Your card was declined by the issuing bank.' };
  }
  if (!amount || amount <= 0) {
    return { success: false, code: 'invalid_amount', message: 'Invalid order amount.' };
  }

  return {
    success: true,
    code: 'approved',
    message: 'Payment approved.',
    authCode: 'TEST-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
  };
}

module.exports = { processPayment, luhnCheck, validateExpiry };
