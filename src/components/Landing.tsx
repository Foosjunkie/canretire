import { MapleLeaf, User, Users, TrendingUp, Shield, DollarSign, Calendar, ChevronRight, Lock } from './icons';
import type { PlanType } from '../types';

interface LandingProps {
  onStart: (planType: PlanType) => void;
}

export default function Landing({ onStart }: LandingProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-lake via-lake-light to-lake py-20 px-4">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10"><MapleLeaf className="w-32 h-32 text-white" /></div>
          <div className="absolute bottom-10 right-20"><MapleLeaf className="w-48 h-48 text-white" /></div>
          <div className="absolute top-40 right-40"><MapleLeaf className="w-20 h-20 text-white" /></div>
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-3 mb-6">
            <MapleLeaf className="w-12 h-12 text-maple" />
            <h1 className="text-5xl font-bold text-white">
              can<span className="text-maple">retire</span>
            </h1>
          </div>
          <p className="text-xl text-blue-100 mb-4 max-w-2xl mx-auto">
            Your free Canadian retirement planner. Know exactly when you can retire, how much you need, and make it happen.
          </p>
          <p className="text-blue-200 mb-10">
            Built for Canadians — with CPP, OAS, RRSP, TFSA, and provincial taxes built right in.
          </p>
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

      {/* Features */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-granite">
            Everything you need to plan your retirement
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<DollarSign className="w-8 h-8" />}
              title="Canadian-First Calculations"
              description="CPP/QPP, OAS, GIS, RRSP, TFSA — all factored in with provincial tax rates for every province and territory."
            />
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8" />}
              title="Year-by-Year Projections"
              description="See exactly how your savings grow and when you can stop working. Visualize your entire financial future."
            />
            <FeatureCard
              icon={<Calendar className="w-8 h-8" />}
              title="Find Your Freedom Date"
              description="Discover the earliest age you can retire, how much more to save, or what lifestyle adjustments to make."
            />
          </div>
        </div>
      </section>

      {/* Free vs Premium */}
      <section className="py-16 px-4 bg-frost">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-granite">
            Free to start, powerful when you need more
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold mb-1 text-granite">Free Plan</h3>
              <p className="text-stone text-sm mb-6">Everything you need to get started</p>
              <ul className="space-y-3">
                <FreeFeature text="Individual retirement projections" />
                <FreeFeature text="CPP & OAS benefit estimates" />
                <FreeFeature text="Provincial tax calculations" />
                <FreeFeature text="Year-by-year savings forecast" />
                <FreeFeature text="Earliest retirement age finder" />
                <FreeFeature text="Additional savings calculator" />
              </ul>
            </div>
            <div className="bg-gradient-to-br from-premium-gold-light to-white rounded-2xl p-8 shadow-sm border border-premium-gold/30">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-granite">Premium Plan</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-premium-gold text-white font-semibold">PRO</span>
              </div>
              <p className="text-stone text-sm mb-6">Advanced tools for serious planning</p>
              <ul className="space-y-3">
                <PremiumFeature text="Couples joint retirement planning" />
                <PremiumFeature text="Monte Carlo simulations" />
                <PremiumFeature text="RRSP vs TFSA optimization" />
                <PremiumFeature text="CPP/OAS timing strategy" />
                <PremiumFeature text="Scenario comparison (side-by-side)" />
                <PremiumFeature text="Downloadable PDF reports" />
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <Shield className="w-12 h-12 text-forest mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 text-granite">Your data stays private</h2>
          <p className="text-stone">
            All calculations run in your browser. We never send your financial data to any server.
            Your retirement plans are yours alone.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-granite text-silver py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MapleLeaf className="w-5 h-5 text-maple" />
            <span className="text-sm text-gray-400">canretire &mdash; Made in Canada</span>
          </div>
          <p className="text-xs text-gray-500 text-center md:text-right max-w-md">
            This tool provides estimates for educational purposes only. Consult a certified financial planner for personalized advice.
          </p>
        </div>
      </footer>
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
