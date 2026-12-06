import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidCpf, formatCpf, generateCpf, cpfCheckDigits,
  isValidCnpj, formatCnpj, generateCnpj, cleanCnpj, cnpjCheckDigits,
  isValidCep, formatCep,
  isValidCnh, cnhCheckDigits,
} from '../src/index.js';

// tiny seeded rng so generator tests are repeatable
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

test('cpf: accepts known valid numbers, with and without punctuation', () => {
  assert.equal(isValidCpf('529.982.247-25'), true);
  assert.equal(isValidCpf('52998224725'), true);
});

test('cpf: rejects wrong check digit, wrong length, repeated digits, junk', () => {
  assert.equal(isValidCpf('529.982.247-24'), false);
  assert.equal(isValidCpf('529.982.247'), false);
  assert.equal(isValidCpf('111.111.111-11'), false);
  assert.equal(isValidCpf('000.000.000-00'), false);
  assert.equal(isValidCpf('529.982.247-2a'), false);
  assert.equal(isValidCpf(52998224725), false);
  assert.equal(isValidCpf(null), false);
});

test('cpf: format and check digits', () => {
  assert.equal(formatCpf('52998224725'), '529.982.247-25');
  assert.equal(cpfCheckDigits('529982247'), '25');
  assert.throws(() => formatCpf('123'), TypeError);
  assert.throws(() => cpfCheckDigits('12'), TypeError);
});

test('cpf: generated numbers are valid', () => {
  const rnd = seeded(7);
  for (let i = 0; i < 200; i++) assert.equal(isValidCpf(generateCpf({ random: rnd })), true);
  assert.match(generateCpf({ formatted: true }), /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
});

test('cnpj: classic numeric numbers still work', () => {
  assert.equal(isValidCnpj('11.222.333/0001-81'), true);
  assert.equal(isValidCnpj('11222333000181'), true);
  assert.equal(isValidCnpj('11.222.333/0001-80'), false);
});

test('cnpj: alphanumeric example from the official documentation', () => {
  assert.equal(isValidCnpj('12.ABC.345/01DE-35'), true);
  assert.equal(isValidCnpj('12ABC34501DE35'), true);
  assert.equal(isValidCnpj('12abc34501de35'), true); // lowercase is normalised
  assert.equal(isValidCnpj('12.ABC.345/01DE-36'), false);
  assert.equal(cnpjCheckDigits('12ABC34501DE'), '35');
});

test('cnpj: rejects repeated chars, letters in the check digits, bad length, junk', () => {
  assert.equal(isValidCnpj('00.000.000/0000-00'), false);
  assert.equal(isValidCnpj('AA.AAA.AAA/AAAA-AA'), false);
  assert.equal(isValidCnpj('12.ABC.345/01DE-3A'), false);
  assert.equal(isValidCnpj('12.ABC.345/01D'), false);
  assert.equal(isValidCnpj('12.ABC.345/01DE-35!'), false);
  assert.equal(isValidCnpj(undefined), false);
});

test('cnpj: format, clean, and error cases', () => {
  assert.equal(formatCnpj('12ABC34501DE35'), '12.ABC.345/01DE-35');
  assert.equal(cleanCnpj(' 12.abc.345/01de-35 '), '12ABC34501DE35');
  assert.throws(() => formatCnpj('123'), TypeError);
  assert.throws(() => cnpjCheckDigits('abc'), TypeError);
});

test('cnpj: generator produces valid numbers in both modes', () => {
  const rnd = seeded(42);
  for (let i = 0; i < 200; i++) {
    assert.equal(isValidCnpj(generateCnpj({ random: rnd })), true);
    const numeric = generateCnpj({ alphanumeric: false, random: rnd });
    assert.match(numeric, /^\d{14}$/);
    assert.equal(isValidCnpj(numeric), true);
  }
  assert.match(generateCnpj({ formatted: true }), /^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2}$/);
});

test('cep: shape checks and formatting', () => {
  assert.equal(isValidCep('01310-100'), true);
  assert.equal(isValidCep('01310100'), true);
  assert.equal(isValidCep('00000-000'), false);
  assert.equal(isValidCep('1310-100'), false);
  assert.equal(isValidCep('01310-10a'), false);
  assert.equal(formatCep('01310100'), '01310-100');
  assert.throws(() => formatCep('1234'), TypeError);
});

test('cnh: accepts generated valid numbers, with and without punctuation', () => {
  assert.equal(isValidCnh('00000007474'), true);
  assert.equal(isValidCnh('000.000.074-74'), true);
  assert.equal(isValidCnh('000 000 074 74'), true);
});

test('cnh: check digits cover every branch of the algorithm', () => {
  assert.equal(cnhCheckDigits('000000074'), '74'); // plain case
  assert.equal(cnhCheckDigits('000000037'), '20'); // second digit is 10, becomes 0
  assert.equal(cnhCheckDigits('000000999'), '05'); // first digit is 10, becomes 0 with discount 2
  assert.equal(cnhCheckDigits('000001073'), '00'); // discount makes the second digit negative, add 11
  assert.equal(isValidCnh('00000003720'), true);
  assert.equal(isValidCnh('00000099905'), true);
  assert.equal(isValidCnh('00000107300'), true);
});

test('cnh: rejects wrong check digits, wrong length, repeated digits, junk', () => {
  assert.equal(isValidCnh('00000007475'), false); // second digit off
  assert.equal(isValidCnh('00000007484'), false); // first digit off
  assert.equal(isValidCnh('0000000747'), false); // too short
  assert.equal(isValidCnh('000000074744'), false); // too long
  assert.equal(isValidCnh('11111111111'), false);
  assert.equal(isValidCnh('00000000000'), false);
  assert.equal(isValidCnh('0000000747a'), false);
  assert.equal(isValidCnh(''), false);
  assert.equal(isValidCnh(7474), false);
  assert.equal(isValidCnh(null), false);
  assert.equal(isValidCnh(undefined), false);
});

test('cnh: cnhCheckDigits throws on a base that is not 9 digits', () => {
  assert.throws(() => cnhCheckDigits('12345678'), TypeError);
  assert.throws(() => cnhCheckDigits('1234567890'), TypeError);
  assert.throws(() => cnhCheckDigits('12345678a'), TypeError);
});

// Independent oracle: the same check digits computed with a different scheme
// (weights 2..10 for the first digit, then 3..11 plus 2 times the first digit
// for the second, no discount, and "11 - remainder, but 0 for a remainder of
// 0 or 1"). This is how validation-br (TypeScript) and phenpessoa/br (Go)
// formulate it. Written here from the arithmetic, not copied from them.
//
// What this proves: the discount-based code in src/cnh.js and this different
// weights-and-remainder scheme give identical digits on 20,000 seeded bases.
// They are algebraically equivalent modulo 11, so a typo in a weight, the
// discount or the 10/negative handling would show up here.
//
// What this does NOT prove: that either scheme is the official CNH rule.
// CONTRAN Resolution 886/2021 only names "modulo 11" (remainder 0 or 1 gives
// digit 0) and publishes no weights. Both schemes come from public libraries,
// and this test cannot catch a mistake those libraries share.
function oracleCnhCheckDigits(base9) {
  const toDigit = (sum) => (sum % 11 < 2 ? 0 : 11 - (sum % 11));
  const nums = [...base9].map(Number);
  const first = toDigit(nums.reduce((acc, n, i) => acc + n * (i + 2), 0));
  const second = toDigit(
    nums.reduce((acc, n, i) => acc + n * (i + 3), 0) + 2 * first,
  );
  return `${first}${second}`;
}

test('cnh: check digits agree with an independent weights 2..10 / 3..11 oracle', () => {
  const rnd = seeded(2026);
  for (let i = 0; i < 20000; i++) {
    let base = '';
    for (let j = 0; j < 9; j++) base += Math.floor(rnd() * 10);
    assert.equal(cnhCheckDigits(base), oracleCnhCheckDigits(base), `base ${base}`);
  }
});

test('cnh: second digit of -1 (discount 2, sum mod 11 = 1) becomes 0', () => {
  // 000000182: first digit raw remainder is 10 (becomes 0, discount 2) and the
  // second sum mod 11 is 1, so 1 - 2 = -1 -> +11 = 10 -> 0. Python, TypeScript
  // and Go give "00" too. Respect/Validation (PHP) stops at 10 and would
  // reject every number that reaches this case, so we follow the majority.
  assert.equal(cnhCheckDigits('000000182'), '00');
  assert.equal(oracleCnhCheckDigits('000000182'), '00');
  assert.equal(isValidCnh('00000018200'), true);
  assert.equal(isValidCnh('00000018210'), false);
});
