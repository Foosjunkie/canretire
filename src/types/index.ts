export interface PersonInfo {
  name: string;
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  province: Province;
  annualIncome: number;
  currentSavings: number;
  rrspBalance: number;
  tfsaBalance: number;
  pensionIncome: number;
  monthlyExpenses: number;
  annualSavingsRate: number;
  cppStartAge: number;
  oasStartAge: number;
}

export interface CoupleInfo {
  person1: PersonInfo;
  person2: PersonInfo;
  combinedExpenses: number;
}

export type PlanType = 'single' | 'couple';

export type Province =
  | 'AB' | 'BC' | 'MB' | 'NB' | 'NL' | 'NS'
  | 'NT' | 'NU' | 'ON' | 'PE' | 'QC' | 'SK' | 'YT';

export interface ProjectionYear {
  age: number;
  year: number;
  startBalance: number;
  contributions: number;
  investmentGrowth: number;
  cppIncome: number;
  oasIncome: number;
  pensionIncome: number;
  totalIncome: number;
  expenses: number;
  taxes: number;
  netCashFlow: number;
  endBalance: number;
}

export interface RetirementAnswers {
  canRetireAtTarget: {
    possible: boolean;
    shortfall: number;
    surplus: number;
    message: string;
  };
  howMuchMoreToSave: {
    totalNeeded: number;
    perYear: number;
    perMonth: number;
    message: string;
  };
  earliestRetirement: {
    age: number;
    savingsAtRetirement: number;
    message: string;
  };
  lifestyleAnalysis: {
    comfortableMonthly: number;
    frugalMonthly: number;
    currentMonthly: number;
    message: string;
  };
  savingsAtRetirement: number;
  yearsOfRetirement: number;
  totalLifetimeIncome: number;
}

export interface RetirementResult {
  projections: ProjectionYear[];
  canRetire: boolean;
  runOutAge: number | null;
  totalRetirementIncome: number;
  savingsNeeded: number;
  additionalSavingsPerYear: number;
  earliestRetirementAge: number;
  summaryMessage: string;
  answers: RetirementAnswers;
}

export interface MonteCarloResult {
  successRate: number;
  percentile10: number;
  percentile25: number;
  percentile50: number;
  percentile75: number;
  percentile90: number;
  simulations: number[][];
  message: string;
}

export interface OptimizationResult {
  currentStrategy: StrategyBreakdown;
  optimizedStrategy: StrategyBreakdown;
  taxSavings: number;
  recommendation: string;
  cppTimingAdvice: string;
  oasTimingAdvice: string;
}

export interface StrategyBreakdown {
  rrspContribution: number;
  tfsaContribution: number;
  effectiveTaxRate: number;
  totalAfterTax: number;
}

export type LifestylePreset = 'frugal' | 'moderate' | 'comfortable' | 'custom';

export interface ScenarioInput {
  type: 'retireAtAge' | 'earliestRetirement' | 'savingsNeeded';
  targetAge?: number;
  desiredMonthlyIncome?: number;
  inflationRate: number;
  returnRate: number;
}

export type AppView = 'landing' | 'planner' | 'results';

export interface AppState {
  view: AppView;
  planType: PlanType;
  person1: PersonInfo;
  person2: PersonInfo;
  scenario: ScenarioInput;
  results: RetirementResult | null;
  monteCarloResult: MonteCarloResult | null;
  optimizationResult: OptimizationResult | null;
  isPremium: boolean;
}
