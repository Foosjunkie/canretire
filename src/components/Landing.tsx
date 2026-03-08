import { MapleLeaf, User, Users, TrendingUp, Shield, DollarSign, Calendar, ChevronRight, Lock } from './icons';
import type { PlanType } from '../types';

interface LandingProps {
  onStart: (planType: PlanType) => void;
}

export default function Landing({ onStart }: LandingProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-lake via-lake-light to-lake py-24 px-4">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10"><MapleLeaf className="w-32 h-32 text-white" /></div>
          <div className="absolute bottom-10 right-20"><MapleLeaf className="w-48 h-48 text-white" /></div>
          <div className="absolute top-40 right-40"><MapleLeaf className="w-20 h-20 text-white" /></div>
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-3 mb-6">
            <MapleLeaf className="w-14 h-14 text-maple" />
            <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tight">
              Can<span className="text-maple">Retire</span>
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-blue-100 mb-3 max-w-2xl mx-auto font-light">
            Your Canadian Retirement Planner
          </p>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">
            Answer your biggest retirement questions — with CPP, OAS, RRSP, TFSA, and provincial taxes built right in.
          </p>

          {/* Q&A Preview Cards */}
          <div className="grid sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10">
            <QuestionCard text="Can I retire at 60?" />
            <QuestionCard text="How much more do I need to save?" />
            <QuestionCard text="What lifestyle can I afford?" />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onStart('single')}
              className="group flex items-center justify-center gap-3 bg-white text-lake px-8 py-4 rounded-xl font-semibold text-lg hover:bg-frost transition-colors shadow-lg"
            >
              <User className="w-6 h-6" />
              Plan for Myself
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onStart('couple')}
              className="group flex items-center justify-center gap-3 bg-maple text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-maple-dark transition-colors shadow-lg"
            >
              <Users className="w-6 h-6" />
              Plan as a Couple
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* What You'll Learn */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 text-granite">
            Get answers to your retirement questions
          </h2>
          <p className="text-stone text-center mb-12 max-w-2xl mx-auto">
            Enter your financial details once, and CanRetire answers the questions that matter most.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Calendar className="w-8 h-8" />}
              title="When Can I Retire?"
              description="Find the earliest age you can retire based on your savings, income, and lifestyle. We'll show you exactly how to get there."
            />
            <FeatureCard
              icon={<DollarSign className="w-8 h-8" />}
              title="How Much Do I Need?"
              description="Know the exact annual and monthly savings needed to hit your retirement target. No more guessing."
            />
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8" />}
              title="What Can I Afford?"
              description="Discover the monthly lifestyle your savings can sustain. See the trade-off between spending now and retiring sooner."
            />
          </div>
        </div>
      </section>

      {/* Canadian-Built */}
      <section className="py-16 px-4 bg-frost">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-maple/10 text-maple px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <MapleLeaf className="w-4 h-4" />
              Built for Canada
            </div>
            <h2 className="text-3xl font-bold text-granite mb-3">
              Every Canadian program, every province
            </h2>
            <p className="text-stone max-w-xl mx-auto">
              Unlike generic tools, CanRetire understands the Canadian retirement system inside and out.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <CanadianFeature label="CPP / QPP" desc="Full early/late adjustment" />
            <CanadianFeature label="OAS + Clawback" desc="Deferral & income testing" />
            <CanadianFeature label="RRSP & TFSA" desc="Tax-advantaged accounts" />
            <CanadianFeature label="Provincial Taxes" desc="All 13 provinces & territories" />
          </div>
        </div>
      </section>

      {/* Free vs Premium */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3 text-granite">
            Free to start, powerful when you need more
          </h2>
          <p className="text-stone text-center mb-12">
            Core retirement planning is always free. Premium unlocks advanced analysis.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold mb-1 text-granite">Free</h3>
              <p className="text-3xl font-bold text-granite mb-1">$0</p>
              <p className="text-stone text-sm mb-6">Everything you need to get started</p>
              <ul className="space-y-3">
                <FreeFeature text="Individual retirement projections" />
                <FreeFeature text="CPP & OAS benefit estimates" />
                <FreeFeature text="Provincial tax calculations" />
                <FreeFeature text="Year-by-year savings forecast" />
                <FreeFeature text="Earliest retirement age finder" />
                <FreeFeature text="Lifestyle affordability analysis" />
                <FreeFeature text="Savings gap calculator" />
              </ul>
            </div>
            <div className="bg-gradient-to-br from-premium-gold-light to-white rounded-2xl p-8 shadow-sm border border-premium-gold/30">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-granite">Premium</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-premium-gold text-white font-semibold">PRO</span>
              </div>
              <p className="text-3xl font-bold text-granite mb-1">$9.99<span className="text-base font-normal text-stone">/mo</span></p>
              <p className="text-stone text-sm mb-6">Advanced tools for serious planning</p>
              <ul className="space-y-3">
                <PremiumFeature text="Couples joint retirement planning" />
                <PremiumFeature text="Monte Carlo market simulations" />
                <PremiumFeature text="RRSP vs TFSA optimization engine" />
                <PremiumFeature text="CPP/OAS timing strategy analysis" />
                <PremiumFeature text="Scenario comparison (side-by-side)" />
                <PremiumFeature text="Downloadable PDF reports" />
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-16 px-4 bg-frost">
        <div className="max-w-3xl mx-auto text-center">
          <Shield className="w-12 h-12 text-forest mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 text-granite">Your data stays private</h2>
          <p className="text-stone mb-2">
            All calculations run entirely in your browser. We never send your financial data to any server.
          </p>
          <p className="text-stone text-sm">
            No account required. No data stored. Your retirement plans are yours alone.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-granite text-silver py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MapleLeaf className="w-5 h-5 text-maple" />
            <span className="text-sm text-gray-400">CanRetire &mdash; Made in Canada</span>
          </div>
          <p className="text-xs text-gray-500 text-center md:text-right max-w-md">
            This tool provides estimates for educational purposes only. Consult a certified financial planner for personalized advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

function QuestionCard({ text }: { text: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-white text-sm font-medium">
      &ldquo;{text}&rdquo;
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="text-center p-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-frost text-lake mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2 text-granite">{title}</h3>
      <p className="text-stone text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function CanadianFeature({ label, desc }: { label: string; desc: string }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100 text-center">
      <p className="font-semibold text-granite text-sm">{label}</p>
      <p className="text-xs text-stone mt-1">{desc}</p>
    </div>
  );
}

function FreeFeature({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-granite">
      <span className="text-forest">&#10003;</span>
      {text}
    </li>
  );
}

function PremiumFeature({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-granite">
      <Lock className="w-4 h-4 text-premium-gold" />
      {text}
    </li>
  );
}
