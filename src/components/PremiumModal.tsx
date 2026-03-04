import { CheckCircle, Lock, MapleLeaf } from './icons';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivate: () => void;
}

export default function PremiumModal({ isOpen, onClose, onActivate }: PremiumModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl max-w-md w-full p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-premium-gold-light mb-4">
            <MapleLeaf className="w-8 h-8 text-premium-gold" />
          </div>
          <h2 className="text-2xl font-bold text-granite mb-2">Upgrade to Premium</h2>
          <p className="text-stone text-sm">
            Unlock advanced retirement planning tools designed for Canadians.
          </p>
        </div>

        <ul className="space-y-3 mb-8">
          <PremiumItem text="Couples joint retirement planning" />
          <PremiumItem text="Monte Carlo market simulations" />
          <PremiumItem text="RRSP vs TFSA optimization engine" />
          <PremiumItem text="CPP/OAS timing strategy analysis" />
          <PremiumItem text="Side-by-side scenario comparison" />
          <PremiumItem text="Downloadable PDF reports" />
        </ul>

        <div className="text-center mb-6">
          <p className="text-3xl font-bold text-granite">
            $9.99<span className="text-base font-normal text-stone">/month</span>
          </p>
          <p className="text-xs text-silver mt-1">Cancel anytime. 7-day free trial.</p>
        </div>

        <button
          onClick={onActivate}
          className="w-full bg-premium-gold text-white py-3 rounded-xl font-semibold text-lg hover:bg-yellow-600 transition-colors mb-3"
        >
          Start Free Trial
        </button>
        <button
          onClick={onClose}
          className="w-full text-stone py-2 text-sm hover:text-granite transition-colors"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}

function PremiumItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-3 text-sm text-granite">
      <CheckCircle className="w-5 h-5 text-forest flex-shrink-0" />
      {text}
    </li>
  );
}
