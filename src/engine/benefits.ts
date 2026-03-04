// CPP/QPP and OAS calculation engine
// Based on 2024 rates

// Maximum CPP monthly benefit at age 65 (2024)
const CPP_MAX_MONTHLY_65 = 1364.60;

// CPP adjustment factors
// Early: reduce by 0.6% per month before 65 (max 36% reduction at 60)
// Late: increase by 0.7% per month after 65 (max 42% increase at 70)
export function calculateMonthlyCPP(
  startAge: number,
  yearsContributed: number,
  averageIncomeRatio: number // ratio of avg earnings to max pensionable (0-1)
): number {
  const baseMonthly = CPP_MAX_MONTHLY_65 * Math.min(1, averageIncomeRatio)
    * Math.min(1, yearsContributed / 39); // 39 years for full CPP

  let adjustment = 1;
  if (startAge < 65) {
    const monthsEarly = (65 - startAge) * 12;
    adjustment = 1 - monthsEarly * 0.006;
  } else if (startAge > 65) {
    const monthsLate = (startAge - 65) * 12;
    adjustment = 1 + monthsLate * 0.007;
  }

  return Math.max(0, baseMonthly * adjustment);
}

// OAS monthly benefit (2024)
const OAS_MAX_MONTHLY = 713.34;

// OAS requires 40 years residence for full benefit, minimum 10 years
export function calculateMonthlyOAS(
  startAge: number,
  yearsInCanada: number
): number {
  if (yearsInCanada < 10) return 0;
  const residenceFactor = Math.min(1, yearsInCanada / 40);
  const baseMonthly = OAS_MAX_MONTHLY * residenceFactor;

  // OAS deferral: 0.6% increase per month after 65, up to age 70
  let adjustment = 1;
  if (startAge > 65) {
    const monthsDeferred = Math.min((startAge - 65) * 12, 60);
    adjustment = 1 + monthsDeferred * 0.006;
  }

  return baseMonthly * adjustment;
}

export function annualCPP(startAge: number, currentAge: number, yearsWorked: number, incomeRatio: number): number {
  if (currentAge < startAge) return 0;
  return calculateMonthlyCPP(startAge, yearsWorked, incomeRatio) * 12;
}

export function annualOAS(startAge: number, currentAge: number, yearsInCanada: number): number {
  if (currentAge < startAge) return 0;
  return calculateMonthlyOAS(startAge, yearsInCanada) * 12;
}
