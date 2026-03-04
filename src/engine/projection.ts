import { PersonInfo, ProjectionYear, RetirementResult, ScenarioInput } from '../types';
import { annualCPP, annualOAS } from './benefits';
import { calculateTax, calculateOASClawback } from './canadianTax';

function estimateIncomeRatio(income: number): number {
  const maxPensionableEarnings = 68500; // 2024 YMPE
  return Math.min(1, income / maxPensionableEarnings);
}

function projectSingle(
  person: PersonInfo,
  scenario: ScenarioInput
): ProjectionYear[] {
  const { returnRate, inflationRate } = scenario;
  const projections: ProjectionYear[] = [];
  const currentYear = new Date().getFullYear();

  let balance = person.currentSavings + person.rrspBalance + person.tfsaBalance;
  const yearsWorked = Math.max(0, person.currentAge - 18);
  const incomeRatio = estimateIncomeRatio(person.annualIncome);
  const yearsInCanada = person.currentAge; // assume born in Canada as default

  for (let age = person.currentAge; age <= person.lifeExpectancy; age++) {
    const year = currentYear + (age - person.currentAge);
    const yearsFromNow = age - person.currentAge;
    const inflationFactor = Math.pow(1 + inflationRate / 100, yearsFromNow);
    const isRetired = age >= person.retirementAge;

    const startBalance = balance;

    // Contributions (only while working)
    const contributions = isRetired ? 0 : person.annualSavingsRate;

    // Investment growth
    const investmentGrowth = balance * (returnRate / 100);

    // Government benefits
    const cpp = annualCPP(person.cppStartAge, age, yearsWorked + yearsFromNow, incomeRatio);
    const oas = annualOAS(person.oasStartAge, age, yearsInCanada + yearsFromNow);

    // Pension income
    const pension = isRetired ? person.pensionIncome : 0;

    // Employment income
    const employment = isRetired ? 0 : person.annualIncome;

    // Total income before tax
    const totalGrossIncome = employment + cpp + oas + pension;

    // OAS clawback
    const oasClawback = calculateOASClawback(totalGrossIncome, oas);
    const adjustedOAS = oas - oasClawback;

    // Expenses (inflation-adjusted)
    const expenses = person.monthlyExpenses * 12 * inflationFactor;

    // Taxes on income (not on savings withdrawals from TFSA)
    const taxableIncome = employment + cpp + adjustedOAS + pension;
    const taxes = calculateTax(taxableIncome, person.province);

    // Net cash flow
    const totalIncome = employment + cpp + adjustedOAS + pension + contributions + investmentGrowth;
    const totalOutflow = expenses + taxes;

    let netCashFlow: number;
    if (isRetired) {
      // In retirement, draw from savings to cover shortfall
      netCashFlow = (cpp + adjustedOAS + pension + investmentGrowth) - (expenses + taxes);
    } else {
      // While working, savings grow from contributions + returns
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

export function calculateRetirement(
  person: PersonInfo,
  scenario: ScenarioInput
): RetirementResult {
  const projections = projectSingle(person, scenario);

  // Find when money runs out
  const runOutYear = projections.find(
    (p) => p.age >= person.retirementAge && p.endBalance <= 0
  );
  const runOutAge = runOutYear ? runOutYear.age : null;
  const canRetire = runOutAge === null || runOutAge >= person.lifeExpectancy;

  // Calculate total retirement income
  const retirementYears = projections.filter((p) => p.age >= person.retirementAge);
  const totalRetirementIncome = retirementYears.reduce(
    (sum, p) => sum + p.totalIncome,
    0
  );

  // Calculate additional savings needed
  let savingsNeeded = 0;
  let additionalSavingsPerYear = 0;
  if (!canRetire && runOutAge) {
    // Rough estimate: how much more is needed to last until life expectancy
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

  // Find earliest retirement age
  const earliestRetirementAge = findEarliestRetirementAge(person, scenario);

  // Summary message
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
  return 75; // fallback
}

export function calculateCoupleRetirement(
  person1: PersonInfo,
  person2: PersonInfo,
  combinedMonthlyExpenses: number,
  scenario: ScenarioInput
): RetirementResult {
  // For couples, we adjust expenses to use combined figure
  const p1 = { ...person1, monthlyExpenses: combinedMonthlyExpenses / 2 };
  const p2 = { ...person2, monthlyExpenses: combinedMonthlyExpenses / 2 };

  const result1 = calculateRetirement(p1, scenario);
  const result2 = calculateRetirement(p2, scenario);

  // Merge projections (use person1's age as primary timeline)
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

  let summaryMessage: string;
  if (canRetire) {
    summaryMessage = `Great news for both of you! Your combined savings and income should support retirement at the planned ages. Your finances look solid through your projected lifetimes.`;
  } else {
    summaryMessage = `Based on your combined finances, there may be a shortfall. Consider increasing your combined savings by $${Math.round(result1.additionalSavingsPerYear + result2.additionalSavingsPerYear).toLocaleString()}/year, or adjusting your retirement age to ${earliestRetirementAge}.`;
  }

  return {
    projections: mergedProjections,
    canRetire,
    runOutAge,
    totalRetirementIncome: result1.totalRetirementIncome + result2.totalRetirementIncome,
    savingsNeeded: result1.savingsNeeded + result2.savingsNeeded,
    additionalSavingsPerYear: result1.additionalSavingsPerYear + result2.additionalSavingsPerYear,
    earliestRetirementAge,
    summaryMessage,
  };
}
