import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend, ReferenceLine,
  LineChart, Line,
} from 'recharts';
import type { RetirementResult, PersonInfo, PlanType, MonteCarloResult, OptimizationResult } from '../types';
import { ArrowLeft, CheckCircle, AlertTriangle, MapleLeaf, Calendar, DollarSign, TrendingUp, Lock } from './icons';

interface ResultsProps {
  result: RetirementResult;
  person1: PersonInfo;
  planType: PlanType;
  isPremium: boolean;
  monteCarloResult: MonteCarloResult | null;
  optimizationResult: OptimizationResult | null;
  onBack: () => void;
  onStartOver: () => void;
  onPremiumClick: () => void;
}

export default function Results({
  result, person1, planType: _planType, isPremium,
  monteCarloResult, optimizationResult,
  onBack, onStartOver, onPremiumClick,
}: ResultsProps) {
  const { projections, canRetire, runOutAge, earliestRetirementAge, additionalSavingsPerYear, answers } = result;
  const [showTable, setShowTable] = useState(false);

  const retirementAgeIndex = projections.findIndex((p) => p.age === person1.retirementAge);

  const chartData = projections.map((p) => ({
    age: p.age,
    balance: Math.round(p.endBalance),
    income: Math.round(p.totalIncome),
    expenses: Math.round(p.expenses + p.taxes),
    cpp: Math.round(p.cppIncome),
    oas: Math.round(p.oasIncome),
    pension: Math.round(p.pensionIncome),
  }));

  const incomeBreakdownData = projections
    .filter((p) => p.age >= person1.retirementAge)
    .map((p) => ({
      age: p.age,
      CPP: Math.round(p.cppIncome),
      OAS: Math.round(p.oasIncome),
      Pension: Math.round(p.pensionIncome),
      Withdrawals: Math.max(0, Math.round(p.expenses + p.taxes - p.cppIncome - p.oasIncome - p.pensionIncome)),
    }));

  const formatCurrency = (val: number) => {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
    return `$${val.toFixed(0)}`;
  };

  const tooltipFormatter = (value: number | undefined) => value != null ? `$${value.toLocaleString()}` : '';
  void _planType;

  // Monte Carlo chart data
  const monteCarloChartData = monteCarloResult?.simulations?.[0]?.map((_, i) => {
    const point: Record<string, number> = { age: person1.currentAge + i };
    monteCarloResult.simulations.forEach((sim, simIdx) => {
      point[`sim${simIdx}`] = Math.round(sim[i] ?? 0);
    });
    return point;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-stone hover:text-granite mb-6 text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Adjust inputs
      </button>

      {/* Summary Card */}
      <div className={`rounded-2xl p-8 mb-8 ${canRetire ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
        <div className="flex items-start gap-4">
          {canRetire ? (
            <CheckCircle className="w-8 h-8 text-forest flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-8 h-8 text-amber-500 flex-shrink-0" />
          )}
          <div>
            <h2 className="text-2xl font-bold text-granite mb-2">
              {canRetire ? 'You\'re on track!' : 'Some adjustments needed'}
            </h2>
            <p className="text-stone leading-relaxed">{result.summaryMessage}</p>
          </div>
        </div>
      </div>

      {/* Q&A Answer Cards */}
      <div className="mb-10">
        <h3 className="text-xl font-bold text-granite mb-6">Your Retirement Answers</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <AnswerCard
            icon={<Calendar className="w-6 h-6" />}
            question={`Can I retire at ${person1.retirementAge}?`}
            answer={answers.canRetireAtTarget.message}
            status={answers.canRetireAtTarget.possible ? 'good' : 'warning'}
          />
          <AnswerCard
            icon={<DollarSign className="w-6 h-6" />}
            question="How much more do I need to save?"
            answer={answers.howMuchMoreToSave.message}
            status={answers.howMuchMoreToSave.perYear === 0 ? 'good' : 'warning'}
          />
          <AnswerCard
            icon={<TrendingUp className="w-6 h-6" />}
            question="When is the earliest I can retire?"
            answer={answers.earliestRetirement.message}
            status={answers.earliestRetirement.age <= person1.retirementAge ? 'good' : 'neutral'}
          />
          <AnswerCard
            icon={<MapleLeaf className="w-6 h-6" />}
            question="What lifestyle can I sustain?"
            answer={answers.lifestyleAnalysis.message}
            status={answers.lifestyleAnalysis.comfortableMonthly >= person1.monthlyExpenses ? 'good' : 'warning'}
          />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <MetricCard
          label="Earliest Retirement Age"
          value={`${earliestRetirementAge}`}
          sub={earliestRetirementAge <= person1.retirementAge ? 'On or ahead of target' : `Target: ${person1.retirementAge}`}
          good={earliestRetirementAge <= person1.retirementAge}
        />
        <MetricCard
          label="Savings at Retirement"
          value={formatCurrency(projections[retirementAgeIndex]?.endBalance ?? 0)}
          sub={`At age ${person1.retirementAge}`}
        />
        <MetricCard
          label={runOutAge ? 'Savings Run Out' : 'Savings Last Until'}
          value={runOutAge ? `Age ${runOutAge}` : `Age ${person1.lifeExpectancy}+`}
          sub={runOutAge ? 'Consider saving more' : 'Fully funded'}
          good={!runOutAge}
        />
        <MetricCard
          label="Additional Savings Needed"
          value={additionalSavingsPerYear > 0 ? `${formatCurrency(additionalSavingsPerYear)}/yr` : '$0'}
          sub={additionalSavingsPerYear > 0 ? 'To reach your target' : 'No changes needed'}
          good={additionalSavingsPerYear === 0}
        />
      </div>

      {/* Savings Balance Chart */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
        <h3 className="text-lg font-semibold text-granite mb-4">Savings Balance Over Time</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="age" tick={{ fontSize: 12 }} label={{ value: 'Age', position: 'insideBottom', offset: -5 }} />
              <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
              <Tooltip formatter={tooltipFormatter} labelFormatter={(v) => `Age ${v}`} />
              <ReferenceLine x={person1.retirementAge} stroke="#d52b1e" strokeDasharray="5 5" label={{ value: 'Retire', fill: '#d52b1e', fontSize: 12 }} />
              <Area type="monotone" dataKey="balance" stroke="#1a5276" fill="#2980b9" fillOpacity={0.2} strokeWidth={2} name="Savings Balance" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Income vs Expenses Chart */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
        <h3 className="text-lg font-semibold text-granite mb-4">Income vs. Expenses</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="age" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
              <Tooltip formatter={tooltipFormatter} labelFormatter={(v) => `Age ${v}`} />
              <ReferenceLine x={person1.retirementAge} stroke="#d52b1e" strokeDasharray="5 5" />
              <Area type="monotone" dataKey="income" stroke="#1e8449" fill="#27ae60" fillOpacity={0.15} strokeWidth={2} name="Total Income" />
              <Area type="monotone" dataKey="expenses" stroke="#c0392b" fill="#e74c3c" fillOpacity={0.1} strokeWidth={2} name="Expenses + Tax" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Retirement Income Breakdown */}
      {incomeBreakdownData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
          <h3 className="text-lg font-semibold text-granite mb-4">Retirement Income Breakdown</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeBreakdownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="age" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
                <Tooltip formatter={tooltipFormatter} labelFormatter={(v) => `Age ${v}`} />
                <Legend />
                <Bar dataKey="CPP" stackId="a" fill="#2980b9" name="CPP" />
                <Bar dataKey="OAS" stackId="a" fill="#27ae60" name="OAS" />
                <Bar dataKey="Pension" stackId="a" fill="#8e44ad" name="Pension" />
                <Bar dataKey="Withdrawals" stackId="a" fill="#e67e22" name="Savings Withdrawals" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Premium: Monte Carlo */}
      {isPremium && monteCarloResult ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-granite">Monte Carlo Simulation</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-premium-gold text-white font-semibold">PRO</span>
          </div>
          <div className={`rounded-xl p-4 mb-4 ${
            monteCarloResult.successRate >= 80 ? 'bg-green-50' :
            monteCarloResult.successRate >= 50 ? 'bg-amber-50' : 'bg-red-50'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`text-3xl font-bold ${
                monteCarloResult.successRate >= 80 ? 'text-forest' :
                monteCarloResult.successRate >= 50 ? 'text-amber-600' : 'text-red-600'
              }`}>
                {monteCarloResult.successRate}%
              </div>
              <div className="text-sm text-stone">probability of success</div>
            </div>
            <p className="text-sm text-stone">{monteCarloResult.message}</p>
          </div>
          <div className="grid grid-cols-5 gap-3 mb-4">
            <MiniMetric label="10th %ile" value={formatCurrency(monteCarloResult.percentile10)} />
            <MiniMetric label="25th %ile" value={formatCurrency(monteCarloResult.percentile25)} />
            <MiniMetric label="Median" value={formatCurrency(monteCarloResult.percentile50)} />
            <MiniMetric label="75th %ile" value={formatCurrency(monteCarloResult.percentile75)} />
            <MiniMetric label="90th %ile" value={formatCurrency(monteCarloResult.percentile90)} />
          </div>
          {monteCarloChartData && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monteCarloChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="age" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 11 }} />
                  <ReferenceLine x={person1.retirementAge} stroke="#d52b1e" strokeDasharray="5 5" />
                  {monteCarloResult.simulations.map((_, i) => (
                    <Line
                      key={i}
                      type="monotone"
                      dataKey={`sim${i}`}
                      stroke={`hsl(${(i * 18) % 360}, 50%, 50%)`}
                      strokeWidth={1}
                      dot={false}
                      strokeOpacity={0.4}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : !isPremium && (
        <PremiumUpsell
          title="Monte Carlo Simulation"
          description="See how your plan holds up across 1,000 randomized market scenarios. Know your true probability of success."
          onUpgrade={onPremiumClick}
        />
      )}

      {/* Premium: RRSP/TFSA Optimization */}
      {isPremium && optimizationResult ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-granite">RRSP vs TFSA Optimization</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-premium-gold text-white font-semibold">PRO</span>
          </div>
          <div className="bg-frost rounded-xl p-4 mb-4">
            <p className="text-sm text-granite leading-relaxed">{optimizationResult.recommendation}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div className="border border-gray-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-stone mb-3">Current Strategy</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-stone">RRSP</span><span className="text-granite font-medium">{formatCurrency(optimizationResult.currentStrategy.rrspContribution)}/yr</span></div>
                <div className="flex justify-between"><span className="text-stone">TFSA</span><span className="text-granite font-medium">{formatCurrency(optimizationResult.currentStrategy.tfsaContribution)}/yr</span></div>
                <div className="flex justify-between"><span className="text-stone">Effective Tax Rate</span><span className="text-granite font-medium">{(optimizationResult.currentStrategy.effectiveTaxRate * 100).toFixed(1)}%</span></div>
              </div>
            </div>
            <div className="border border-forest/30 bg-green-50/50 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-forest mb-3">Optimized Strategy</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-stone">RRSP</span><span className="text-granite font-medium">{formatCurrency(optimizationResult.optimizedStrategy.rrspContribution)}/yr</span></div>
                <div className="flex justify-between"><span className="text-stone">TFSA</span><span className="text-granite font-medium">{formatCurrency(optimizationResult.optimizedStrategy.tfsaContribution)}/yr</span></div>
                <div className="flex justify-between"><span className="text-stone">Effective Tax Rate</span><span className="text-granite font-medium">{(optimizationResult.optimizedStrategy.effectiveTaxRate * 100).toFixed(1)}%</span></div>
              </div>
            </div>
          </div>
          {optimizationResult.taxSavings > 0 && (
            <div className="bg-green-50 rounded-xl p-3 mb-4 text-center">
              <p className="text-sm text-forest font-semibold">Potential tax savings: {formatCurrency(optimizationResult.taxSavings)}</p>
            </div>
          )}

          <div className="space-y-3">
            <div className="border border-gray-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-granite mb-2">CPP Timing Strategy</h4>
              <p className="text-sm text-stone">{optimizationResult.cppTimingAdvice}</p>
            </div>
            <div className="border border-gray-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-granite mb-2">OAS Timing Strategy</h4>
              <p className="text-sm text-stone">{optimizationResult.oasTimingAdvice}</p>
            </div>
          </div>
        </div>
      ) : !isPremium && (
        <PremiumUpsell
          title="RRSP vs TFSA Optimization & CPP/OAS Timing"
          description="Get personalized advice on the best RRSP/TFSA split for your tax bracket, plus optimal CPP/OAS start ages."
          onUpgrade={onPremiumClick}
        />
      )}

      {/* Year-by-Year Table (collapsible) */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
        <button
          onClick={() => setShowTable(!showTable)}
          className="flex items-center justify-between w-full text-left"
        >
          <h3 className="text-lg font-semibold text-granite">Year-by-Year Projection</h3>
          <span className="text-stone text-sm">{showTable ? 'Hide' : 'Show'} details</span>
        </button>
        {showTable && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="py-2 px-2 text-stone font-medium">Age</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">Balance</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">Contributions</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">Growth</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">CPP</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">OAS</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">Expenses</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">Taxes</th>
                  <th className="py-2 px-2 text-stone font-medium text-right">End Balance</th>
                </tr>
              </thead>
              <tbody>
                {projections.map((p) => (
                  <tr
                    key={p.age}
                    className={`border-b border-gray-50 ${
                      p.age === person1.retirementAge ? 'bg-maple-light/30 font-semibold' : ''
                    } ${p.endBalance <= 0 ? 'bg-red-50 text-red-700' : ''}`}
                  >
                    <td className="py-1.5 px-2">{p.age}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.startBalance)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.contributions)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.investmentGrowth)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.cppIncome)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.oasIncome)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.expenses)}</td>
                    <td className="py-1.5 px-2 text-right">{formatCurrency(p.taxes)}</td>
                    <td className="py-1.5 px-2 text-right font-medium">{formatCurrency(p.endBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
        <button
          onClick={onBack}
          className="px-8 py-3 rounded-xl border border-gray-300 text-granite font-semibold hover:bg-frost transition-colors"
        >
          Adjust My Plan
        </button>
        <button
          onClick={onStartOver}
          className="px-8 py-3 rounded-xl bg-maple text-white font-semibold hover:bg-maple-dark transition-colors"
        >
          Start Over
        </button>
      </div>

      {/* Disclaimer */}
      <div className="text-center pb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <MapleLeaf className="w-4 h-4 text-maple" />
          <span className="text-xs text-silver">CanRetire</span>
        </div>
        <p className="text-xs text-silver max-w-lg mx-auto">
          These projections are estimates based on the assumptions provided. Actual results will vary.
          This is not financial advice — please consult a certified financial planner.
        </p>
      </div>
    </div>
  );
}

function AnswerCard({
  icon,
  question,
  answer,
  status,
}: {
  icon: React.ReactNode;
  question: string;
  answer: string;
  status: 'good' | 'warning' | 'neutral';
}) {
  const borderColor = status === 'good' ? 'border-green-200' : status === 'warning' ? 'border-amber-200' : 'border-gray-200';
  const bgColor = status === 'good' ? 'bg-green-50/50' : status === 'warning' ? 'bg-amber-50/50' : 'bg-white';
  const iconColor = status === 'good' ? 'text-forest' : status === 'warning' ? 'text-amber-500' : 'text-lake';

  return (
    <div className={`rounded-xl border ${borderColor} ${bgColor} p-5 shadow-sm`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={iconColor}>{icon}</div>
        <h4 className="font-semibold text-granite text-sm">{question}</h4>
      </div>
      <p className="text-sm text-stone leading-relaxed">{answer}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  good,
}: {
  label: string;
  value: string;
  sub?: string;
  good?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <p className="text-sm text-stone mb-1">{label}</p>
      <p className={`text-2xl font-bold ${good === true ? 'text-forest' : good === false ? 'text-amber-600' : 'text-granite'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-silver mt-1">{sub}</p>}
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-xs text-stone">{label}</p>
      <p className="text-sm font-semibold text-granite">{value}</p>
    </div>
  );
}

function PremiumUpsell({ title, description, onUpgrade }: { title: string; description: string; onUpgrade: () => void }) {
  return (
    <div className="bg-gradient-to-br from-premium-gold-light/50 to-white rounded-2xl border border-premium-gold/20 p-6 mb-8">
      <div className="flex items-start gap-4">
        <Lock className="w-6 h-6 text-premium-gold flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-granite">{title}</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-premium-gold text-white font-semibold">PRO</span>
          </div>
          <p className="text-sm text-stone mb-3">{description}</p>
          <button
            onClick={onUpgrade}
            className="text-sm px-4 py-2 rounded-lg bg-premium-gold text-white font-semibold hover:bg-yellow-600 transition-colors"
          >
            Unlock Premium
          </button>
        </div>
      </div>
    </div>
  );
}
