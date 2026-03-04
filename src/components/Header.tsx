import { MapleLeaf } from './icons';

interface HeaderProps {
  onLogoClick: () => void;
  isPremium: boolean;
  onPremiumClick: () => void;
}

export default function Header({ onLogoClick, isPremium, onPremiumClick }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <button
          onClick={onLogoClick}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <MapleLeaf className="w-8 h-8 text-maple" />
          <span className="text-xl font-bold text-granite">
            can<span className="text-maple">retire</span>
          </span>
        </button>

        <nav className="flex items-center gap-4">
          {!isPremium && (
            <button
              onClick={onPremiumClick}
              className="text-sm px-4 py-1.5 rounded-full bg-premium-gold-light text-premium-gold font-semibold hover:bg-premium-gold hover:text-white transition-colors"
            >
              Upgrade to Premium
            </button>
          )}
          {isPremium && (
            <span className="text-sm px-4 py-1.5 rounded-full bg-premium-gold-light text-premium-gold font-semibold">
              Premium
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
