import type { PersonInfo, ProjectionYear, RetirementResult, RetirementAnswers, ScenarioInput } from '../types';
import { annualCPP, annualOAS } from './benefits';
import { calculateTax, calculateOASClawback } from './canadianTax';

function estimateIncomeRatio(income: number): number {
  const maxPensionableEarnings = 68500;
  return Math.min(1, income / maxPensionableEarnings);
}

export function projectSingle(
  person: PersonInfo,
  scenario: ScenarioInput
): ProjectionYear[] {
  const { returnRate, inflationRate } = scenario;
  const projections: ProjectionYear[] = [];
  const currentYear = new Date().getFullYear();

  let balance = person.currentSavings + person.rrspBalance + person.tfsaBalance;
  const yearsWorked = Math.max(0, person.currentAge - 18);
  const incomeRatio = estimateIncomeRatio(person.annualIncome);
  const yearsInCanada = person.currentAge;

  for (let age = person.currentAge; age <= person.lifeExpectancy; age++) {
    const year = currentYear + (age - person.currentAge);
    const yearsFromNow = age - person.currentAge;
    const inflationFactor = Math.pow(1 + inflationRate / 100, yearsFromNow);
    const isRetired = age >= person.retirementAge;

    const startBalance = balance;
    const contributions = isRetired ? 0 : person.annualSavingsRate;
    const investmentGrowth = balance * (returnRate / 100);
    const cpp = annualCPP(person.cppStartAge, age, yearsWorked + yearsFromNow, incomeRatio);
    const oas = annualOAS(person.oasStartAge, age, yearsInCanada + yearsFromNow);
    const pension = isRetired ? person.pensionIncome : 0;
    const employment = isRetired ? 0 : person.annualIncome;
    const totalGrossIncome = employment + cpp + oas + pension;
    const oasClawback = calculateOASClawback(totalGrossIncome, oas);
    const adjustedOAS = oas - oasClawback;
    const expenses = person.monthlyExpenses * 12 * inflationFactor;
    const taxableIncome = employment + cpp + adjustedOAS + pension;
    const taxes = calculateTax(taxableIncome, person.province);
    const totalIncome = employment + cpp + adjustedOAS + pension + contributions + investmentGrowth;

    let netCashFlow: number;
    if (isRetired) {
      netCashFlow = (cpp + adjustedOAS + pension + investmentGrowth) - (expenses + taxes);
    } else {
      netCashFlow = contributions + investmentGrowth;
    }

    balance = Math.max(0, startBalance + netCashFlow);

    projections.push({
      age,
      year,
      startBalance,
      contributions,
      investmentGrowth,
      cppIncome: cpp,
      oasIncome: adjustedOAS,
      pensionIncome: pension,
      totalIncome: totalIncome - contributions,
      expenses,
      taxes,
      netCashFlow,
      endBalance: balance,
    });
  }

  return projections;
}

function findMaxSustainableMonthlyExpense(
  person: PersonInfo,
  scenario: ScenarioInput,
  low: number,
  high: number
): number {
  for (let i = 0; i < 20; i++) {
    const mid = Math.round((low + high) / 2);
    const testPerson = { ...person, monthlyExpenses: mid };
    const testProjections = projectSingle(testPerson, scenario);
    const runsOut = testProjections.find(
      (p) => p.age >= person.retirementAge && p.endBalance <= 0
    );
    if (!runsOut || runsOut.age >= person.lifeExpectancy) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

function buildAnswers(
  person: PersonInfo,
  scenario: ScenarioInput,
  projections: ProjectionYear[],
  canRetire: boolean,
  runOutAge: number | null,
  earliestRetirementAge: number,
  savingsNeeded: number,
  additionalSavingsPerYear: number
): RetirementAnswers {
  const retirementIdx = projections.findIndex((p) => p.age === person.retirementAge);
  const savingsAtRetirement = retirementIdx >= 0 ? projections[retirementIdx].endBalance : 0;
  const yearsOfRetirement = person.lifeExpectancy - person.retirementAge;

  const retirementYears = projections.filter((p) => p.age >= person.retirementAge);
  const totalLifetimeIncome = retirementYears.reduce((s, p) => s + p.totalIncome, 0);

  // Surplus: how much extra savings remain at life expectancy
  const finalBalance = projections[projections.length - 1]?.endBalance ?? 0;
  const surplus = canRetire ? finalBalance : 0;
  const shortfall = canRetire ? 0 : savingsNeeded;

  // Lifestyle analysis: find max sustainable monthly expense
  const comfortableMonthly = findMaxSustainableMonthlyExpense(
    person, scenario, 0, person.monthlyExpenses * 3
  );
  const frugalMonthly = Math.round(comfortableMonthly * 0.8);

  // Earliest retirement savings
  const earlyPerson = { ...person, retirementAge: earliestRetirementAge };
  const earlyProjections = projectSingle(earlyPerson, scenario);
  const earlyRetIdx = earlyProjections.findIndex((p) => p.age === earliestRetirementAge);
  const savingsAtEarliestRetirement = earlyRetIdx >= 0 ? earlyProjections[earlyRetIdx].endBalance : 0;

  const fmtCurrency = (n: number) => `$${Math.round(n).toLocaleString()}`;

  return {
    canRetireAtTarget: {
      possible: canRetire,
      shortfall,
      surplus,
      message: canRetire
        ? `Yes! You can retire at ${person.retirementAge} with ${fmtCurrency(savingsAtRetirement)} in savings. Your money should last through age ${person.lifeExpectancy}, leaving ${fmtCurrency(surplus)} remaining.`
        : `Not yet. At your current pace, your savings would run out by age ${runOutAge}. You'd need an additional ${fmtCurrency(shortfall)} to make it work.`,
    },
    howMuchMoreToSave: {
      totalNeeded: Math.max(0, savingsNeeded),
      perYear: Math.max(0, additionalSavingsPerYear),
      perMonth: Math.max(0, Math.round(additionalSavingsPerYear / 12)),
      message: additionalSavingsPerYear > 0
        ? `To retire at ${person.retirementAge}, you need to save an additional ${fmtCurrency(additionalSavingsPerYear)} per year (${fmtCurrency(additionalSavingsPerYear / 12)}/month) on top of your current savings.`
        : `You're already saving enough to retire at ${person.retirementAge}. Keep it up!`,
    },
    earliestRetirement: {
      age: earliestRetirementAge,
      savingsAtRetirement: savingsAtEarliestRetirement,
      message: earliestRetirementAge <= person.retirementAge
        ? `Great news — you could potentially retire as early as age ${earliestRetirementAge}, which is ${person.retirementAge - earliestRetirementAge} years ahead of your target!`
        : `Based on your current savings, the earliest you could retire is age ${earliestRetirementAge}. That's ${earliestRetirementAge - person.retirementAge} years later than your target of ${person.retirementAge}.`,
    },
    lifestyleAnalysis: {
      comfortableMonthly,
      frugalMonthly,
      currentMonthly: person.monthlyExpenses,
      message: comfortableMonthly >= person.monthlyExpenses
        ? `Your current spending of ${fmtCurrency(person.monthlyExpenses)}/month is sustainable. You could spend up to ${fmtCurrency(comfortableMonthly)}/month and still retire at ${person.retirementAge}.`
        : `Your current spending of ${fmtCurrency(person.monthlyExpenses)}/month is too high for your target retirement age. A sustainable level would be around ${fmtCurrency(comfortableMonthly)}/month.`,
    },
    savingsAtRetirement,
    yearsOfRetirement,
    totalLifetimeIncome,
  };
}

export function calculateRetirement(
  person: PersonInfo,
  scenario: ScenarioInput
): RetirementResult {
  const projections = projectSingle(person, scenario);

  const runOutYear = projections.find(
    (p) => p.age >= person.retirementAge && p.endBalance <= 0
  );
  const runOutAge = runOutYear ? runOutYear.age : null;
  const canRetire = runOutAge === null || runOutAge >= person.lifeExpectancy;

  const retirementYears = projections.filter((p) => p.age >= person.retirementAge);
  const totalRetirementIncome = retirementYears.reduce(
    (sum, p) => sum + p.totalIncome, 0
  );

  let savingsNeeded = 0;
  let additionalSavingsPerYear = 0;
  if (!canRetire && runOutAge) {
    const shortfallYears = person.lifeExpectancy - runOutAge;
    const avgAnnualExpense =
      retirementYears.reduce((s, p) => s + p.expenses + p.taxes, 0) / retirementYears.length;
    const avgAnnualIncome =
      retirementYears.reduce((s, p) => s + p.cppIncome + p.oasIncome + p.pensionIncome, 0) /
      retirementYears.length;
    savingsNeeded = (avgAnnualExpense - avgAnnualIncome) * shortfallYears;
    const yearsToRetire = Math.max(1, person.retirementAge - person.currentAge);
    additionalSavingsPerYear = savingsNeeded / yearsToRetire;
  }

  const earliestRetirementAge = findEarliestRetirementAge(person, scenario);

  const answers = buildAnswers(
    person, scenario, projections, canRetire, runOutAge,
    earliestRetirementAge, savingsNeeded, additionalSavingsPerYear
  );

  let summaryMessage: string;
  if (canRetire) {
    summaryMessage = `Great news! Based on your current savings and projections, you're on track to retire at age ${person.retirementAge}. Your savings should last through age ${person.lifeExpectancy}.`;
  } else {
    summaryMessage = `At your current savings rate, your funds may run out by age ${runOutAge}. You would need to save an additional $${Math.round(additionalSavingsPerYear).toLocaleString()} per year, or consider retiring at age ${earliestRetirementAge} instead.`;
  }

  return {
    projections,
    canRetire,
    runOutAge,
    totalRetirementIncome,
    savingsNeeded: Math.max(0, savingsNeeded),
    additionalSavingsPerYear: Math.max(0, additionalSavingsPerYear),
    earliestRetirementAge,
    summaryMessage,
    answers,
  };
}

function findEarliestRetirementAge(
  person: PersonInfo,
  scenario: ScenarioInput
): number {
  for (let testAge = person.currentAge + 1; testAge <= 75; testAge++) {
    const testPerson = { ...person, retirementAge: testAge };
    const testProjections = projectSingle(testPerson, scenario);
    const runsOut = testProjections.find(
      (p) => p.age >= testAge && p.endBalance <= 0
    );
    if (!runsOut || runsOut.age >= person.lifeExpectancy) {
      return testAge;
    }
  }
  return 75;
}

export function calculateCoupleRetirement(
  person1: PersonInfo,
  person2: PersonInfo,
  combinedMonthlyExpenses: number,
  scenario: ScenarioInput
): RetirementResult {
  const p1 = { ...person1, monthlyExpenses: combinedMonthlyExpenses / 2 };
  const p2 = { ...person2, monthlyExpenses: combinedMonthlyExpenses / 2 };

  const result1 = calculateRetirement(p1, scenario);
  const result2 = calculateRetirement(p2, scenario);

  const mergedProjections: ProjectionYear[] = result1.projections.map((p, i) => {
    const p2Year = result2.projections[i] || result2.projections[result2.projections.length - 1];
    return {
      ...p,
      startBalance: p.startBalance + (p2Year?.startBalance || 0),
      contributions: p.contributions + (p2Year?.contributions || 0),
      investmentGrowth: p.investmentGrowth + (p2Year?.investmentGrowth || 0),
      cppIncome: p.cppIncome + (p2Year?.cppIncome || 0),
      oasIncome: p.oasIncome + (p2Year?.oasIncome || 0),
      pensionIncome: p.pensionIncome + (p2Year?.pensionIncome || 0),
      totalIncome: p.totalIncome + (p2Year?.totalIncome || 0),
      expenses: p.expenses + (p2Year?.expenses || 0),
      taxes: p.taxes + (p2Year?.taxes || 0),
      netCashFlow: p.netCashFlow + (p2Year?.netCashFlow || 0),
      endBalance: p.endBalance + (p2Year?.endBalance || 0),
    };
  });

  const canRetire = result1.canRetire && result2.canRetire;
  const runOutAge = [result1.runOutAge, result2.runOutAge]
    .filter((a): a is number => a !== null)
    .sort((a, b) => a - b)[0] || null;

  const earliestRetirementAge = Math.max(
    result1.earliestRetirementAge,
    result2.earliestRetirementAge
  );

  const combinedAdditional = result1.additionalSavingsPerYear + result2.additionalSavingsPerYear;

  let summaryMessage: string;
  if (canRetire) {
    summaryMessage = `Great news for both of you! Your combined savings and income should support retirement at the planned ages. Your finances look solid through your projected lifetimes.`;
  } else {
    summaryMessage = `Based on your combined finances, there may be a shortfall. Consider increasing your combined savings by $${Math.round(combinedAdditional).toLocaleString()}/year, or adjusting your retirement age to ${earliestRetirementAge}.`;
  }

  // Merge answers from person1 perspective but with combined data
  const answers = result1.answers;
  answers.howMuchMoreToSave = {
    totalNeeded: result1.answers.howMuchMoreToSave.totalNeeded + result2.answers.howMuchMoreToSave.totalNeeded,
    perYear: Math.max(0, combinedAdditional),
    perMonth: Math.max(0, Math.round(combinedAdditional / 12)),
    message: combinedAdditional > 0
      ? `Together, you need to save an additional $${Math.round(combinedAdditional).toLocaleString()} per year ($${Math.round(combinedAdditional / 12).toLocaleString()}/month) to reach your retirement goals.`
      : `You're both on track! Your combined savings are sufficient for retirement.`,
  };

  return {
    projections: mergedProjections,
    canRetire,
    runOutAge,
    totalRetirementIncome: result1.totalRetirementIncome + result2.totalRetirementIncome,
    savingsNeeded: result1.savingsNeeded + result2.savingsNeeded,
    additionalSavingsPerYear: Math.max(0, combinedAdditional),
    earliestRetirementAge,
    summaryMessage,
    answers,
  };
}
