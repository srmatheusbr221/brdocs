const ALLOWED = /^[\d.\-\s]+$/;

function digitsOf(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Returns the two check digits (as a string) for a 9 digit CNH base.
 *
 * Sources, and how far each one goes:
 *
 *  - Official: CONTRAN Resolution 886/2021 (art. 4) says the Registro Nacional
 *    has 9 characters plus 2 check digits, and that the check digit is
 *    calculated with a "modulo 11" routine where a remainder of 0 or 1 gives
 *    digit 0. It does NOT publish the weights, the step-by-step procedure or
 *    any "discount" rule, and it does not say how a remainder of 10 is handled.
 *
 *  - Detailed algorithm: not officially published, so the steps below follow
 *    established open-source libraries. Python (validate-docbr), TypeScript
 *    (validation-br) and Go (phenpessoa/br) give the same check digits as this
 *    function for every input we compared. Their formulations differ (weights
 *    2..10 and 3..11 with no discount, versus 9..1 and 1..9 with a discount),
 *    but are equivalent modulo 11. PHP (Respect/Validation) gives a different
 *    result in one edge case, see the note on the second digit.
 *
 * Steps:
 *  - first digit: sum of the 9 digits times weights 9..1, modulo 11.
 *    A result of 10 or more becomes 0 and carries a discount of 2 into the
 *    second digit.
 *  - second digit: sum of the 9 digits times weights 1..9, modulo 11, minus
 *    the discount. A negative result gets 11 added, and 10 or more becomes 0.
 *    Edge case: when the discount is 2 and the sum modulo 11 is 1, the result
 *    is -1, which becomes 10 and then 0. Python, TypeScript and Go all give 0
 *    here. Respect/Validation (PHP) stops at 10, so it can never accept a
 *    number that hits this case.
 */
export function cnhCheckDigits(base9) {
  const b = String(base9);
  if (!/^\d{9}$/.test(b)) throw new TypeError('CNH base must have 9 digits');
  const nums = [...b].map(Number);

  let sum1 = 0;
  let sum2 = 0;
  for (let i = 0; i < 9; i++) {
    sum1 += nums[i] * (9 - i);
    sum2 += nums[i] * (i + 1);
  }

  let d1 = sum1 % 11;
  let discount = 0;
  if (d1 >= 10) {
    d1 = 0;
    discount = 2;
  }

  let d2 = (sum2 % 11) - discount;
  if (d2 < 0) d2 += 11;
  if (d2 >= 10) d2 = 0;

  return `${d1}${d2}`;
}

export function isValidCnh(value) {
  if (typeof value !== 'string' || !ALLOWED.test(value)) return false;
  const d = digitsOf(value);
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false;
  return cnhCheckDigits(d.slice(0, 9)) === d.slice(9);
}
