import { useState } from 'react';
import type { AppView, PersonInfo, PlanType, ScenarioInput, RetirementResult, MonteCarloResult, OptimizationResult } from './types';
import Header from './components/Header';
import Landing from './components/Landing';
import PlannerForm from './components/PlannerForm';
import Results from './components/Results';
import PremiumModal from './components/PremiumModal';
import { calculateRetirement, calculateCoupleRetirement } from './engine/projection';
import { runMonteCarlo } from './engine/monteCarlo';
import { calculateOptimization } from './engine/optimization';

const defaultPerson: PersonInfo = {
  name: '',
  currentAge: 35,
  retirementAge: 65,
  lifeExpectancy: 90,
  province: 'ON',
  annualIncome: 75000,
  currentSavings: 50000,
  rrspBalance: 30000,
  tfsaBalance: 20000,
  pensionIncome: 0,
  monthlyExpenses: 4000,
  annualSavingsRate: 12000,
  cppStartAge: 65,
  oasStartAge: 65,
};

const defaultScenario: ScenarioInput = {
  type: 'retireAtAge',
  inflationRate: 2.0,
  returnRate: 5.0,
};

function App() {
  const [view, setView] = useState<AppView>('landing');
  const [planType, setPlanType] = useState<PlanType>('single');
  const [person1, setPerson1] = useState<PersonInfo>({ ...defaultPerson, name: '' });
  const [person2, setPerson2] = useState<PersonInfo>({ ...defaultPerson, name: '' });
  const [scenario, setScenario] = useState<ScenarioInput>(defaultScenario);
  const [results, setResults] = useState<RetirementResult | null>(null);
  const [monteCarloResult, setMonteCarloResult] = useState<MonteCarloResult | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [combinedExpenses, setCombinedExpenses] = useState(6000);

  const handleStart = (type: PlanType) => {
    setPlanType(type);
    setView('planner');
  };

  const handleCalculate = () => {
    let result: RetirementResult;
    if (planType === 'couple' && isPremium) {
      result = calculateCoupleRetirement(person1, person2, combinedExpenses, scenario);
    } else {
      result = calculateRetirement(person1, scenario);
    }
    setResults(result);

    // Run premium features if unlocked
    if (isPremium) {
      const mc = runMonteCarlo(person1, scenario);
      setMonteCarloResult(mc);
      const opt = calculateOptimization(person1, scenario);
      setOptimizationResult(opt);
    } else {
      setMonteCarloResult(null);
      setOptimizationResult(null);
    }

    setView('results');
  };

  const handleStartOver = () => {
    setPerson1({ ...defaultPerson, name: '' });
    setPerson2({ ...defaultPerson, name: '' });
    setScenario(defaultScenario);
    setResults(null);
    setMonteCarloResult(null);
    setOptimizationResult(null);
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-snow">
      {view !== 'landing' && (
        <Header
          onLogoClick={() => setView('landing')}
          isPremium={isPremium}
          onPremiumClick={() => setShowPremiumModal(true)}
        />
      )}

      {view === 'landing' && <Landing onStart={handleStart} />}

      {view === 'planner' && (
        <PlannerForm
          planType={planType}
          person1={person1}
          person2={person2}
          scenario={scenario}
          isPremium={isPremium}
          combinedExpenses={combinedExpenses}
          onPerson1Change={setPerson1}
          onPerson2Change={setPerson2}
          onScenarioChange={setScenario}
          onCombinedExpensesChange={setCombinedExpenses}
          onCalculate={handleCalculate}
          onBack={() => setView('landing')}
          onPremiumClick={() => setShowPremiumModal(true)}
        />
      )}

      {view === 'results' && results && (
        <Results
          result={results}
          person1={person1}
          planType={planType}
          isPremium={isPremium}
          monteCarloResult={monteCarloResult}
          optimizationResult={optimizationResult}
          onBack={() => setView('planner')}
          onStartOver={handleStartOver}
          onPremiumClick={() => setShowPremiumModal(true)}
        />
      )}

      <PremiumModal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onActivate={() => {
          setIsPremium(true);
          setShowPremiumModal(false);
        }}
      />
    </div>
  );
}

export default App;
