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
  pensionIncome: number; // annual employer pension
  monthlyExpenses: number;
  annualSavingsRate: number; // how much they save per year
  cppStartAge: number; // 60-70
  oasStartAge: number; // 65-70
}

export interface CoupleInfo {
  person1: PersonInfo;
  person2: PersonInfo;
  combinedExpenses: number; // shared monthly expenses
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

export interface RetirementResult {
  projections: ProjectionYear[];
  canRetire: boolean;
  runOutAge: number | null; // age when money runs out, null if never
  totalRetirementIncome: number;
  savingsNeeded: number;
  additionalSavingsPerYear: number;
  earliestRetirementAge: number;
  summaryMessage: string;
}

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
  isPremium: boolean;
}
