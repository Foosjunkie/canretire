import type { PersonInfo, OptimizationResult, ScenarioInput } from '../types';
import { calculateTax } from './canadianTax';
import { calculateMonthlyCPP, calculateMonthlyOAS } from './benefits';

const TFSA_ANNUAL_LIMIT = 7000; // 2024 limit
const RRSP_RATE = 0.18; // 18% of earned income

export function calculateOptimization(
  person: PersonInfo,
  scenario: ScenarioInput
): OptimizationResult {
  const rrspLimit = Math.min(person.annualIncome * RRSP_RATE, 31560); // 2024 max
  const totalSavings = person.annualSavingsRate;

  // Current strategy: assume even split or all-RRSP
  const currentRRSP = Math.min(totalSavings, rrspLimit);
  const currentTFSA = Math.min(Math.max(0, totalSavings - currentRRSP), TFSA_ANNUAL_LIMIT);

  const currentTaxableIncome = person.annualIncome - currentRRSP;
  const currentTax = calculateTax(currentTaxableIncome, person.province);
  const currentEffectiveRate = person.annualIncome > 0
    ? currentTax / person.annualIncome : 0;

  // Optimized strategy: fill TFSA first if in lower bracket, RRSP first if in higher bracket
  const marginalRate = getMarginalRate(person.annualIncome, person.province);
  const retirementIncome = estimateRetirementIncome(person, scenario);
  const retirementMarginalRate = getMarginalRate(retirementIncome, person.province);

  let optRRSP: number;
  let optTFSA: number;

  if (marginalRate > retirementMarginalRate + 0.05) {
    // Higher marginal rate now than in retirement: prioritize RRSP
    optRRSP = Math.min(totalSavings, rrspLimit);
    optTFSA = Math.min(Math.max(0, totalSavings - optRRSP), TFSA_ANNUAL_LIMIT);
  } else {
    // Similar or lower rate: prioritize TFSA (tax-free growth)
    optTFSA = Math.min(totalSavings, TFSA_ANNUAL_LIMIT);
    optRRSP = Math.min(Math.max(0, totalSavings - optTFSA), rrspLimit);
  }

  const optTaxableIncome = person.annualIncome - optRRSP;
  const optTax = calculateTax(optTaxableIncome, person.province);
  const optEffectiveRate = person.annualIncome > 0
    ? optTax / person.annualIncome : 0;

  const yearsToRetire = Math.max(1, person.retirementAge - person.currentAge);
  const annualTaxSavings = Math.max(0, currentTax - optTax);
  const totalTaxSavings = annualTaxSavings * yearsToRetire;

  // Build recommendation
  let recommendation: string;
  if (marginalRate > retirementMarginalRate + 0.05) {
    recommendation = `Your current marginal tax rate (${(marginalRate * 100).toFixed(1)}%) is significantly higher than your expected retirement rate (${(retirementMarginalRate * 100).toFixed(1)}%). Prioritize RRSP contributions to maximize your tax deduction now, and withdraw at a lower rate in retirement.`;
  } else if (retirementMarginalRate >= marginalRate) {
    recommendation = `Your retirement income may put you in a similar or higher tax bracket. Prioritize TFSA contributions — the tax-free growth and withdrawals will be more valuable. Consider RRSP only after maxing your TFSA.`;
  } else {
    recommendation = `Your tax situation is fairly balanced. A mix of RRSP and TFSA contributions gives you flexibility. Fill your TFSA first for tax-free growth, then use RRSP for the deduction.`;
  }

  if (totalTaxSavings > 0) {
    recommendation += ` This optimized approach could save you approximately $${Math.round(totalTaxSavings).toLocaleString()} in taxes over ${yearsToRetire} years.`;
  }

  // CPP timing advice
  const cppTimingAdvice = getCPPTimingAdvice(person, scenario);
  const oasTimingAdvice = getOASTimingAdvice(person);

  return {
    currentStrategy: {
      rrspContribution: currentRRSP,
      tfsaContribution: currentTFSA,
      effectiveTaxRate: currentEffectiveRate,
      totalAfterTax: person.annualIncome - currentTax,
    },
    optimizedStrategy: {
      rrspContribution: optRRSP,
      tfsaContribution: optTFSA,
      effectiveTaxRate: optEffectiveRate,
      totalAfterTax: person.annualIncome - optTax,
    },
    taxSavings: totalTaxSavings,
    recommendation,
    cppTimingAdvice,
    oasTimingAdvice,
  };
}

function getMarginalRate(income: number, province: string): number {
  // Simplified: calculate tax on income vs income + $1000
  const tax1 = calculateTax(income, province as PersonInfo['province']);
  const tax2 = calculateTax(income + 1000, province as PersonInfo['province']);
  return (tax2 - tax1) / 1000;
}

function estimateRetirementIncome(person: PersonInfo, _scenario: ScenarioInput): number {
  const yearsWorked = Math.max(0, person.retirementAge - 18);
  const incomeRatio = Math.min(1, person.annualIncome / 68500);
  const cppMonthly = calculateMonthlyCPP(person.cppStartAge, yearsWorked, incomeRatio);
  const oasMonthly = calculateMonthlyOAS(person.oasStartAge, person.retirementAge);
  return (cppMonthly + oasMonthly) * 12 + person.pensionIncome;
}

function getCPPTimingAdvice(person: PersonInfo, _scenario: ScenarioInput): string {
  const yearsWorked = Math.max(0, person.retirementAge - 18);
  const incomeRatio = Math.min(1, person.annualIncome / 68500);

  const at60 = calculateMonthlyCPP(60, yearsWorked, incomeRatio) * 12;
  const at65 = calculateMonthlyCPP(65, yearsWorked, incomeRatio) * 12;
  const at70 = calculateMonthlyCPP(70, yearsWorked, incomeRatio) * 12;

  const breakEvenEarlyVsStandard = 65 + Math.round((65 - 60) * (at65 / (at65 - at60)));
  const breakEvenStandardVsLate = 65 + Math.round((70 - 65) * (at70 / (at70 - at65)));

  if (person.retirementAge <= 60) {
    return `Starting CPP at 60 gives you $${Math.round(at60).toLocaleString()}/year. Waiting until 65 gives $${Math.round(at65).toLocaleString()}/year — but you'd need to draw from savings for 5 years. If you expect to live past ~${Math.min(breakEvenEarlyVsStandard, 95)}, waiting is better.`;
  } else if (person.retirementAge >= 65) {
    return `Consider deferring CPP to age 70 for $${Math.round(at70).toLocaleString()}/year instead of $${Math.round(at65).toLocaleString()}/year at 65. If you expect to live past ~${Math.min(breakEvenStandardVsLate, 95)}, deferral pays off. Each month of delay adds 0.7% to your benefit.`;
  } else {
    return `At age 60, CPP would be $${Math.round(at60).toLocaleString()}/year. At 65, it's $${Math.round(at65).toLocaleString()}/year. At 70, it's $${Math.round(at70).toLocaleString()}/year. Consider your health and other income when choosing.`;
  }
}

function getOASTimingAdvice(person: PersonInfo): string {
  const oasAt65 = calculateMonthlyOAS(65, person.currentAge) * 12;
  const oasAt70 = calculateMonthlyOAS(70, person.currentAge) * 12;

  if (person.annualIncome > 90997) {
    return `With your income above $90,997, you may face OAS clawback. Consider deferring OAS to age 70 for a 36% higher benefit ($${Math.round(oasAt70).toLocaleString()}/year vs $${Math.round(oasAt65).toLocaleString()}/year). By 70, your income may be lower, reducing clawback.`;
  }

  return `OAS at 65 provides $${Math.round(oasAt65).toLocaleString()}/year. Deferring to 70 increases it by 36% to $${Math.round(oasAt70).toLocaleString()}/year. If you have enough savings to bridge the gap, deferral can pay off if you live past about 83.`;
}
