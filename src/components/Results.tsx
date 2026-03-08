import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend, ReferenceLine,
} from 'recharts';
import type { RetirementResult, PersonInfo } from '../types';
import { ArrowLeft, CheckCircle, AlertTriangle, MapleLeaf } from './icons';

interface ResultsProps {
  result: RetirementResult;
  person1: PersonInfo;
  planType: string;
  onBack: () => void;
  onStartOver: () => void;
}

export default function Results({ result, person1, onBack, onStartOver }: ResultsProps) {
  const { projections, canRetire, runOutAge, earliestRetirementAge, additionalSavingsPerYear } = result;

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

  const tooltipFormatter = (value: number | undefined) => `$${(value ?? 0).toLocaleString()}`;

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
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#1a5276"
                fill="#2980b9"
                fillOpacity={0.2}
                strokeWidth={2}
                name="Savings Balance"
              />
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

      {/* Year-by-Year Table */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm overflow-x-auto">
        <h3 className="text-lg font-semibold text-granite mb-4">Year-by-Year Projection</h3>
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
          <span className="text-xs text-silver">canretire</span>
        </div>
        <p className="text-xs text-silver max-w-lg mx-auto">
          These projections are estimates based on the assumptions provided. Actual results will vary.
          This is not financial advice — please consult a certified financial planner.
        </p>
      </div>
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
