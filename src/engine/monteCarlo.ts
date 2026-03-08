import type { PersonInfo, MonteCarloResult, ScenarioInput } from '../types';
import { projectSingle } from './projection';

// Simple seeded random for reproducibility
function gaussianRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

const NUM_SIMULATIONS = 1000;
const SAMPLE_PATHS = 20; // number of paths to store for charting

export function runMonteCarlo(
  person: PersonInfo,
  scenario: ScenarioInput
): MonteCarloResult {
  const baseReturn = scenario.returnRate;
  const volatility = 12; // annual std deviation in percent (typical balanced portfolio)
  const yearsToProject = person.lifeExpectancy - person.currentAge;

  const endBalances: number[] = [];
  const sampleSimulations: number[][] = [];
  let successes = 0;

  for (let sim = 0; sim < NUM_SIMULATIONS; sim++) {
    // Generate random annual returns
    const randomReturns: number[] = [];
    for (let y = 0; y < yearsToProject; y++) {
      const randomReturn = baseReturn + gaussianRandom() * volatility;
      randomReturns.push(randomReturn);
    }

    // Run projection with varying returns per year
    const simScenario = { ...scenario };
    const balances: number[] = [];
    let balance = person.currentSavings + person.rrspBalance + person.tfsaBalance;
    let moneyLastsToEnd = true;

    for (let y = 0; y < yearsToProject; y++) {
      const age = person.currentAge + y;
      simScenario.returnRate = randomReturns[y];

      // Simple simulation: use projection logic for one year
      const oneYearPerson = { ...person, currentAge: age, lifeExpectancy: age + 1 };
      // Adjust savings for this step
      const tempPerson = {
        ...oneYearPerson,
        currentSavings: balance,
        rrspBalance: 0,
        tfsaBalance: 0,
      };

      const yearProjection = projectSingle(tempPerson, simScenario);
      if (yearProjection.length > 0) {
        balance = yearProjection[0].endBalance;
      }

      balances.push(balance);

      if (balance <= 0 && age >= person.retirementAge) {
        moneyLastsToEnd = false;
      }
    }

    endBalances.push(balance);
    if (moneyLastsToEnd) successes++;

    if (sim < SAMPLE_PATHS) {
      sampleSimulations.push(balances);
    }
  }

  endBalances.sort((a, b) => a - b);

  const percentileValue = (pct: number) => {
    const idx = Math.floor((pct / 100) * endBalances.length);
    return endBalances[Math.min(idx, endBalances.length - 1)];
  };

  const successRate = Math.round((successes / NUM_SIMULATIONS) * 100);

  let message: string;
  if (successRate >= 90) {
    message = `Excellent! Your plan has a ${successRate}% probability of success across ${NUM_SIMULATIONS} market simulations. You're very well positioned for retirement.`;
  } else if (successRate >= 75) {
    message = `Good news — your plan succeeds in ${successRate}% of simulated market scenarios. Consider boosting savings slightly for extra confidence.`;
  } else if (successRate >= 50) {
    message = `Your plan succeeds in ${successRate}% of scenarios. There's meaningful risk of running short. Consider increasing savings or adjusting your retirement age.`;
  } else {
    message = `Warning: your plan only succeeds in ${successRate}% of market simulations. Significant changes are recommended — increase savings, reduce expenses, or delay retirement.`;
  }

  return {
    successRate,
    percentile10: percentileValue(10),
    percentile25: percentileValue(25),
    percentile50: percentileValue(50),
    percentile75: percentileValue(75),
    percentile90: percentileValue(90),
    simulations: sampleSimulations,
    message,
  };
}
