import React from 'react';
import { HomeIcon, WalletIcon, ChartIcon, TrendingUpIcon, BookOpenIcon } from '../common/Icons';

interface BottomNavProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const navItems = [
  { name: 'Dashboard', icon: HomeIcon },
  { name: 'Budgeting', icon: WalletIcon },
  { name: 'Track Money', icon: ChartIcon },
  { name: 'Investing', icon: TrendingUpIcon },
  { name: 'Financial Literacy', icon: BookOpenIcon },
];

const NavItem: React.FC<{
  item: typeof navItems[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ item, isActive, onClick }) => {
  const colorClass = isActive ? 'text-brand-primary' : 'text-gray-500';
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center flex-1 space-y-1"
      aria-label={item.name}
    >
      <item.icon className={`w-6 h-6 transition-colors ${colorClass}`} />
      <span className={`text-xs font-semibold transition-colors ${colorClass}`}>
        {item.name}
      </span>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-24 bg-white/80 backdrop-blur-lg border-t border-gray-200/80 flex items-center justify-around z-40 pb-4">
      {navItems.map((item) => (
        <NavItem
          key={item.name}
          item={item}
          isActive={activeView === item.name}
          onClick={() => setActiveView(item.name)}
        />
      ))}
    </nav>
  );
};

export default BottomNav;