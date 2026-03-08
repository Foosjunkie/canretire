import type { PersonInfo, PlanType, Province, ScenarioInput, LifestylePreset } from '../types';
import { ArrowLeft, Lock, Users, MapleLeaf } from './icons';
import { useState } from 'react';

const PROVINCES: { value: Province; label: string }[] = [
  { value: 'AB', label: 'Alberta' },
  { value: 'BC', label: 'British Columbia' },
  { value: 'MB', label: 'Manitoba' },
  { value: 'NB', label: 'New Brunswick' },
  { value: 'NL', label: 'Newfoundland & Labrador' },
  { value: 'NS', label: 'Nova Scotia' },
  { value: 'NT', label: 'Northwest Territories' },
  { value: 'NU', label: 'Nunavut' },
  { value: 'ON', label: 'Ontario' },
  { value: 'PE', label: 'Prince Edward Island' },
  { value: 'QC', label: 'Quebec' },
  { value: 'SK', label: 'Saskatchewan' },
  { value: 'YT', label: 'Yukon' },
];

const LIFESTYLE_PRESETS: { value: LifestylePreset; label: string; monthly: number; description: string }[] = [
  { value: 'frugal', label: 'Frugal', monthly: 2500, description: 'Basic living, minimal discretionary' },
  { value: 'moderate', label: 'Moderate', monthly: 4000, description: 'Comfortable with some extras' },
  { value: 'comfortable', label: 'Comfortable', monthly: 6000, description: 'Travel, dining, hobbies' },
  { value: 'custom', label: 'Custom', monthly: 0, description: 'Enter your own amount' },
];

interface PlannerFormProps {
  planType: PlanType;
  person1: PersonInfo;
  person2: PersonInfo;
  scenario: ScenarioInput;
  isPremium: boolean;
  combinedExpenses: number;
  onPerson1Change: (p: PersonInfo) => void;
  onPerson2Change: (p: PersonInfo) => void;
  onScenarioChange: (s: ScenarioInput) => void;
  onCombinedExpensesChange: (e: number) => void;
  onCalculate: () => void;
  onBack: () => void;
  onPremiumClick: () => void;
}

export default function PlannerForm({
  planType,
  person1,
  person2,
  scenario,
  isPremium,
  combinedExpenses,
  onPerson1Change,
  onPerson2Change,
  onScenarioChange,
  onCombinedExpensesChange,
  onCalculate,
  onBack,
  onPremiumClick,
}: PlannerFormProps) {
  const isCouple = planType === 'couple';
  const coupleBlocked = isCouple && !isPremium;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-stone hover:text-granite mb-6 text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </button>

      <div className="flex items-center gap-3 mb-2">
        <MapleLeaf className="w-8 h-8 text-maple" />
        <h1 className="text-3xl font-bold text-granite">
          {isCouple ? 'Plan Your Retirement Together' : 'Plan Your Retirement'}
        </h1>
      </div>
      <p className="text-stone mb-8">
        Fill in your details below and we'll answer your biggest retirement questions.
      </p>

      {coupleBlocked && (
        <div className="bg-premium-gold-light border border-premium-gold/30 rounded-xl p-6 mb-8 flex items-start gap-4">
          <Lock className="w-6 h-6 text-premium-gold flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-granite mb-1">Couples Planning is a Premium Feature</h3>
            <p className="text-stone text-sm mb-3">
              Upgrade to plan your retirement together with your partner.
            </p>
            <button
              onClick={onPremiumClick}
              className="text-sm px-4 py-2 rounded-lg bg-premium-gold text-white font-semibold hover:bg-yellow-600 transition-colors"
            >
              Upgrade to Premium
            </button>
          </div>
        </div>
      )}

      <div className={`grid ${isCouple && !coupleBlocked ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-2xl'} gap-8`}>
        <PersonForm
          label={isCouple ? 'Partner 1' : 'Your Details'}
          person={person1}
          onChange={onPerson1Change}
        />

        {isCouple && !coupleBlocked && (
          <PersonForm
            label="Partner 2"
            person={person2}
            onChange={onPerson2Change}
          />
        )}
      </div>

      {isCouple && !coupleBlocked && (
        <div className="max-w-2xl mt-8">
          <h3 className="font-semibold text-granite mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-lake" />
            Combined Household
          </h3>
          <InputField
            label="Combined Monthly Expenses"
            value={combinedExpenses}
            onChange={(v) => onCombinedExpensesChange(v)}
            prefix="$"
            help="Total monthly household expenses for both partners"
          />
        </div>
      )}

      {/* Assumptions */}
      <div className="max-w-2xl mt-8 bg-frost rounded-xl p-6">
        <h3 className="font-semibold text-granite mb-4">Market Assumptions</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <InputField
            label="Annual Return Rate"
            value={scenario.returnRate}
            onChange={(v) => onScenarioChange({ ...scenario, returnRate: v })}
            suffix="%"
            step={0.1}
            help="Expected annual investment return (5-7% is typical for balanced portfolio)"
          />
          <InputField
            label="Annual Inflation Rate"
            value={scenario.inflationRate}
            onChange={(v) => onScenarioChange({ ...scenario, inflationRate: v })}
            suffix="%"
            step={0.1}
            help="Expected annual inflation rate (2% is Bank of Canada's target)"
          />
        </div>
      </div>

      <div className="max-w-2xl mt-8">
        <button
          onClick={onCalculate}
          disabled={coupleBlocked}
          className="w-full bg-maple text-white py-4 rounded-xl font-semibold text-lg hover:bg-maple-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          Get My Retirement Answers
        </button>
        <p className="text-xs text-silver text-center mt-3">
          All calculations run in your browser. Your data never leaves your device.
        </p>
      </div>
    </div>
  );
}

function PersonForm({
  label,
  person,
  onChange,
}: {
  label: string;
  person: PersonInfo;
  onChange: (p: PersonInfo) => void;
}) {
  const [lifestyle, setLifestyle] = useState<LifestylePreset>('custom');

  const update = <K extends keyof PersonInfo>(key: K, value: PersonInfo[K]) =>
    onChange({ ...person, [key]: value });

  const handleLifestyleChange = (preset: LifestylePreset) => {
    setLifestyle(preset);
    if (preset !== 'custom') {
      const found = LIFESTYLE_PRESETS.find(p => p.value === preset);
      if (found) update('monthlyExpenses', found.monthly);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h3 className="font-semibold text-granite mb-4 text-lg">{label}</h3>

      <div className="space-y-4">
        <InputField
          label="Name (optional)"
          value={person.name}
          onTextChange={(v) => update('name', v)}
          type="text"
        />

        <div className="grid grid-cols-3 gap-3">
          <InputField
            label="Current Age"
            value={person.currentAge}
            onChange={(v) => update('currentAge', v)}
          />
          <InputField
            label="Retire At"
            value={person.retirementAge}
            onChange={(v) => update('retirementAge', v)}
          />
          <InputField
            label="Plan Until"
            value={person.lifeExpectancy}
            onChange={(v) => update('lifeExpectancy', v)}
            help="Life expectancy"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-granite mb-1">Province</label>
          <select
            value={person.province}
            onChange={(e) => update('province', e.target.value as Province)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lake-light focus:border-transparent"
          >
            {PROVINCES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        <hr className="border-gray-100" />
        <h4 className="text-sm font-semibold text-stone uppercase tracking-wide">Income & Savings</h4>

        <InputField
          label="Annual Employment Income"
          value={person.annualIncome}
          onChange={(v) => update('annualIncome', v)}
          prefix="$"
        />

        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="RRSP Balance"
            value={person.rrspBalance}
            onChange={(v) => update('rrspBalance', v)}
            prefix="$"
          />
          <InputField
            label="TFSA Balance"
            value={person.tfsaBalance}
            onChange={(v) => update('tfsaBalance', v)}
            prefix="$"
          />
        </div>

        <InputField
          label="Other Savings & Investments"
          value={person.currentSavings}
          onChange={(v) => update('currentSavings', v)}
          prefix="$"
        />

        <InputField
          label="Annual Savings Rate"
          value={person.annualSavingsRate}
          onChange={(v) => update('annualSavingsRate', v)}
          prefix="$"
          help="How much you save per year toward retirement"
        />

        <InputField
          label="Employer Pension (annual, in retirement)"
          value={person.pensionIncome}
          onChange={(v) => update('pensionIncome', v)}
          prefix="$"
          help="Annual pension from employer, received in retirement"
        />

        <hr className="border-gray-100" />
        <h4 className="text-sm font-semibold text-stone uppercase tracking-wide">Monthly Lifestyle</h4>

        <div className="grid grid-cols-4 gap-2">
          {LIFESTYLE_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handleLifestyleChange(preset.value)}
              className={`text-center p-2 rounded-lg border text-xs transition-colors ${
                lifestyle === preset.value
                  ? 'border-lake bg-lake/5 text-lake font-semibold'
                  : 'border-gray-200 text-stone hover:border-gray-300'
              }`}
            >
              <div className="font-medium">{preset.label}</div>
              {preset.value !== 'custom' && (
                <div className="text-[10px] mt-0.5">${preset.monthly.toLocaleString()}/mo</div>
              )}
            </button>
          ))}
        </div>

        <InputField
          label="Monthly Expenses"
          value={person.monthlyExpenses}
          onChange={(v) => {
            update('monthlyExpenses', v);
            setLifestyle('custom');
          }}
          prefix="$"
          help="Your current monthly spending (adjusted for inflation automatically)"
        />

        <hr className="border-gray-100" />
        <h4 className="text-sm font-semibold text-stone uppercase tracking-wide">Government Benefits</h4>

        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="CPP Start Age"
            value={person.cppStartAge}
            onChange={(v) => update('cppStartAge', v)}
            help="60-70 (65 is standard)"
          />
          <InputField
            label="OAS Start Age"
            value={person.oasStartAge}
            onChange={(v) => update('oasStartAge', v)}
            help="65-70 (65 is standard)"
          />
        </div>
      </div>
    </div>
  );
}

interface InputFieldProps {
  label: string;
  value: number | string;
  onChange?: (v: number) => void;
  onTextChange?: (v: string) => void;
  prefix?: string;
  suffix?: string;
  help?: string;
  step?: number;
  type?: 'number' | 'text';
}

function InputField({
  label,
  value,
  onChange,
  onTextChange,
  prefix,
  suffix,
  help,
  step = 1,
  type = 'number',
}: InputFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-granite mb-1">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone text-sm">{prefix}</span>
        )}
        <input
          type={type}
          value={value}
          step={step}
          onChange={(e) => {
            if (type === 'text' && onTextChange) {
              onTextChange(e.target.value);
            } else if (onChange) {
              onChange(Number(e.target.value));
            }
          }}
          className={`w-full border border-gray-300 rounded-lg py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lake-light focus:border-transparent ${
            prefix ? 'pl-7' : 'px-3'
          } ${suffix ? 'pr-8' : 'pr-3'}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone text-sm">{suffix}</span>
        )}
      </div>
      {help && <p className="text-xs text-silver mt-1">{help}</p>}
    </div>
  );
}
