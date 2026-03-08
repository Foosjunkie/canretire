import type { Province } from '../types';

// 2024 Federal tax brackets
const FEDERAL_BRACKETS = [
  { limit: 55867, rate: 0.15 },
  { limit: 111733, rate: 0.205 },
  { limit: 154906, rate: 0.26 },
  { limit: 220000, rate: 0.29 },
  { limit: Infinity, rate: 0.33 },
];

const FEDERAL_BASIC_PERSONAL = 15705;

// Provincial tax rates (simplified - top marginal shown, using progressive brackets)
const PROVINCIAL_BRACKETS: Record<Province, { limit: number; rate: number }[]> = {
  AB: [
    { limit: 148269, rate: 0.10 },
    { limit: 177922, rate: 0.12 },
    { limit: 237230, rate: 0.13 },
    { limit: 355845, rate: 0.14 },
    { limit: Infinity, rate: 0.15 },
  ],
  BC: [
    { limit: 47937, rate: 0.0506 },
    { limit: 95875, rate: 0.077 },
    { limit: 110076, rate: 0.105 },
    { limit: 133664, rate: 0.1229 },
    { limit: 181232, rate: 0.147 },
    { limit: 252752, rate: 0.168 },
    { limit: Infinity, rate: 0.205 },
  ],
  ON: [
    { limit: 51446, rate: 0.0505 },
    { limit: 102894, rate: 0.0915 },
    { limit: 150000, rate: 0.1116 },
    { limit: 220000, rate: 0.1216 },
    { limit: Infinity, rate: 0.1316 },
  ],
  QC: [
    { limit: 51780, rate: 0.14 },
    { limit: 103545, rate: 0.19 },
    { limit: 126000, rate: 0.24 },
    { limit: Infinity, rate: 0.2575 },
  ],
  MB: [
    { limit: 47000, rate: 0.108 },
    { limit: 100000, rate: 0.1275 },
    { limit: Infinity, rate: 0.174 },
  ],
  SK: [
    { limit: 52057, rate: 0.105 },
    { limit: 148734, rate: 0.125 },
    { limit: Infinity, rate: 0.145 },
  ],
  NB: [
    { limit: 49958, rate: 0.094 },
    { limit: 99916, rate: 0.14 },
    { limit: 185064, rate: 0.16 },
    { limit: Infinity, rate: 0.195 },
  ],
  NS: [
    { limit: 29590, rate: 0.0879 },
    { limit: 59180, rate: 0.1495 },
    { limit: 93000, rate: 0.1667 },
    { limit: 150000, rate: 0.175 },
    { limit: Infinity, rate: 0.21 },
  ],
  PE: [
    { limit: 32656, rate: 0.098 },
    { limit: 64313, rate: 0.138 },
    { limit: Infinity, rate: 0.167 },
  ],
  NL: [
    { limit: 43198, rate: 0.087 },
    { limit: 86395, rate: 0.145 },
    { limit: 154244, rate: 0.158 },
    { limit: 215943, rate: 0.178 },
    { limit: 275870, rate: 0.198 },
    { limit: 551739, rate: 0.208 },
    { limit: Infinity, rate: 0.218 },
  ],
  NT: [
    { limit: 50597, rate: 0.059 },
    { limit: 101198, rate: 0.086 },
    { limit: 164525, rate: 0.122 },
    { limit: Infinity, rate: 0.1405 },
  ],
  NU: [
    { limit: 53268, rate: 0.04 },
    { limit: 106537, rate: 0.07 },
    { limit: 173205, rate: 0.09 },
    { limit: Infinity, rate: 0.115 },
  ],
  YT: [
    { limit: 55867, rate: 0.064 },
    { limit: 111733, rate: 0.09 },
    { limit: 154906, rate: 0.109 },
    { limit: 500000, rate: 0.128 },
    { limit: Infinity, rate: 0.15 },
  ],
};

const PROVINCIAL_BASIC_PERSONAL: Record<Province, number> = {
  AB: 21003,
  BC: 11981,
  ON: 11865,
  QC: 17183,
  MB: 15780,
  SK: 17661,
  NB: 13044,
  NS: 8481,
  PE: 13500,
  NL: 10818,
  NT: 16593,
  NU: 17925,
  YT: 15705,
};

function calcBracketTax(
  income: number,
  brackets: { limit: number; rate: number }[],
  basicPersonal: number
): number {
  const taxable = Math.max(0, income - basicPersonal);
  let tax = 0;
  let prev = 0;
  for (const bracket of brackets) {
    if (taxable <= prev) break;
    const inBracket = Math.min(taxable, bracket.limit) - prev;
    tax += inBracket * bracket.rate;
    prev = bracket.limit;
  }
  return tax;
}

export function calculateTax(income: number, province: Province): number {
  if (income <= 0) return 0;
  const federal = calcBracketTax(income, FEDERAL_BRACKETS, FEDERAL_BASIC_PERSONAL);
  const provincial = calcBracketTax(
    income,
    PROVINCIAL_BRACKETS[province],
    PROVINCIAL_BASIC_PERSONAL[province]
  );
  return Math.max(0, federal + provincial);
}

// OAS clawback: 15% of income over threshold
const OAS_CLAWBACK_THRESHOLD = 90997;

export function calculateOASClawback(totalIncome: number, oasAmount: number): number {
  if (totalIncome <= OAS_CLAWBACK_THRESHOLD) return 0;
  const clawback = (totalIncome - OAS_CLAWBACK_THRESHOLD) * 0.15;
  return Math.min(clawback, oasAmount);
}
