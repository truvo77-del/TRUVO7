

import React from 'react';
import { HomeIcon, WalletIcon, ChartIcon, TrendingUpIcon, MenuIcon } from './common/Icons';

interface BottomNavProps {
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenSideMenu: () => void;
}

const navItems = [
  { name: 'Dashboard', icon: HomeIcon },
  { name: 'Budgeting', icon: WalletIcon },
  { name: 'Track Money', icon: ChartIcon },
  { name: 'Investing', icon: TrendingUpIcon },
  { name: 'Menu', icon: MenuIcon },
];

const NavItem: React.FC<{
  item: typeof navItems[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ item, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center flex-1 space-y-1 relative transition-all duration-200 ease-out h-full ${isActive ? 'text-brand-primary' : 'text-gray-500 hover:text-brand-primary'}`}
      aria-label={item.name}
      aria-current={isActive ? "page" : undefined}
    >
      <div className="relative">
        <item.icon className="w-6 h-6" />
        {isActive && <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-brand-primary rounded-full animate-fadeIn"></span>}
      </div>
      <span className="text-xs font-semibold">
        {item.name}
      </span>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView, onOpenSideMenu }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-lg border-t border-gray-200/80 flex items-center justify-around z-40">
      {navItems.map((item) => (
        <NavItem
          key={item.name}
          item={item}
          isActive={activeView === item.name && item.name !== 'Menu'}
          onClick={() => {
            if (item.name === 'Menu') {
              onOpenSideMenu();
            } else {
              setActiveView(item.name);
            }
          }}
        />
      ))}
    </nav>
  );
};

export default BottomNav;
