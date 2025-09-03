#!/usr/bin/env node
'use strict';

const fs = require('fs');

/**
 * Parse a number string in any base (2–36) to BigInt.
 */
function parseBigInt(str, base) {
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
  if (base < 2 || base > digits.length) throw new Error('Unsupported base: ' + base);
  let s = String(str).trim().toLowerCase();
  let sign = 1n;
  if (s.startsWith('-')) { sign = -1n; s = s.slice(1); }
  if (s === '') return 0n;

  let result = 0n;
  const baseBig = BigInt(base);
  for (const ch of s) {
    const idx = digits.indexOf(ch);
    if (idx === -1 || idx >= base) {
      throw new Error(`Invalid digit '${ch}' for base ${base}`);
    }
    result = result * baseBig + BigInt(idx);
  }
  return result * sign;
}

/**
 * Find constant term c of the polynomial.
 * Formula: c = (-1)^m * product(roots[1..m]), where m = k - 1
 */
function findConstantTerm(testCase) {
  if (!testCase || !testCase.keys || typeof testCase.keys.k === 'undefined') {
    throw new Error('Invalid input: missing keys.k');
  }

  const k = Number(testCase.keys.k);
  const m = k - 1;
  if (m <= 0) return '0';

  let product = 1n;
  for (let i = 1; i <= m; i++) {
    const key = String(i);
    if (!testCase[key]) {
      return '0'; // missing root
    }
    const base = parseInt(testCase[key].base, 10);
    const value = testCase[key].value;
    const bi = parseBigInt(value, base);
    product *= bi;
  }

  if (m % 2 !== 0) product = -product;
  return product.toString();
}

// --- Main execution ---
const raw = fs.readFileSync(0, 'utf8').trim(); // read from stdin
if (!raw) {
  console.error('No input provided. Run as: node solution.js < input.json');
  process.exit(1);
}

let obj;
try {
  obj = JSON.parse(raw);
} catch (err) {
  console.error('Invalid JSON input:', err.message);
  process.exit(1);
}

try {
  console.log(findConstantTerm(obj));
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}
