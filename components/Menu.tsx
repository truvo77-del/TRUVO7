

import React from 'react';
import { UserData } from '../types';
import { Card, Button } from './common/UI';
import { 
    UserIcon, LogoutIcon, BrainCircuitIcon, TargetIcon, TrendingUpIcon, FlagIcon, 
    ShieldIcon, ChevronRightIcon, HomeIcon, WalletIcon, ChartIcon, RocketIcon, 
    BookIcon, CrownIcon
} from './common/Icons';

interface MenuProps {
    userData: UserData;
    setActiveView: (view: string) => void;
    onLogout: () => void;
}

const QuickLink: React.FC<{ 
    label: string; 
    subtitle: string;
    icon: React.FC<{className?: string}>; 
    onClick: () => void 
}> = ({ label, subtitle, icon: Icon, onClick }) => (
    <button onClick={onClick} className="flex items-center w-full text-left p-3 rounded-xl hover:bg-gray-100 transition-colors duration-200">
        <div className="p-3 bg-gray-100 rounded-lg mr-4">
            <Icon className="w-6 h-6 text-brand-primary" />
        </div>
        <div className="flex-1">
            <h3 className="font-bold text-dark-text">{label}</h3>
            <p className="text-sm text-medium-text">{subtitle}</p>
        </div>
        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
    </button>
);

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-3">{title}</h2>
);


const Menu: React.FC<MenuProps> = ({ userData, setActiveView, onLogout }) => {
    return (
        <div className="animate-fadeInUp space-y-6 pb-6">
            <Card>
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-truvo-green to-truvo-blue flex items-center justify-center text-white shadow-lg shadow-green-200">
                            <UserIcon className="w-8 h-8" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-dark-text">{userData.name}</h2>
                        <p className="text-sm text-medium-text">{userData.email}</p>
                    </div>
                </div>
            </Card>
            
            <Card className="!p-3">
                <SectionHeader title="Core Tools" />
                <QuickLink label="Dashboard" subtitle="Your financial overview" icon={HomeIcon} onClick={() => setActiveView('Dashboard')} />
                <QuickLink label="AI Financial Brain" subtitle="Deep analysis & forecasts" icon={BrainCircuitIcon} onClick={() => setActiveView('AI Analysis')} />
                <QuickLink label="Money King Plan" subtitle="Your personalized freedom plan" icon={CrownIcon} onClick={() => setActiveView('Personal Finance')} />
            </Card>

            <Card className="!p-3">
                <SectionHeader title="Wealth Management" />
                <QuickLink label="Budgeting" subtitle="Manage your monthly budget" icon={WalletIcon} onClick={() => setActiveView('Budgeting')} />
                <QuickLink label="Track Money" subtitle="Log and review transactions" icon={ChartIcon} onClick={() => setActiveView('Track Money')} />
                <QuickLink label="Net Worth" subtitle="Track your assets & liabilities" icon={TrendingUpIcon} onClick={() => setActiveView('Net Worth')} />
            </Card>
            
            <Card className="!p-3">
                <SectionHeader title="Growth Engine" />
                <QuickLink label="Savings Goals" subtitle="Save for your dreams" icon={TargetIcon} onClick={() => setActiveView('Savings Goals')} />
                <QuickLink label="Investing" subtitle="Grow your wealth for the future" icon={RocketIcon} onClick={() => setActiveView('Investing')} />
                <QuickLink label="Debt Freedom" subtitle="Create a plan to become debt-free" icon={FlagIcon} onClick={() => setActiveView('Debt Freedom')} />
            </Card>
            
            <Card className="!p-3">
                 <SectionHeader title="Learning & Protection" />
                <QuickLink label="Insurance Hub" subtitle="Protect your financial future" icon={ShieldIcon} onClick={() => setActiveView('Insurance')} />
                <QuickLink label="Learning Center" subtitle="Boost your financial literacy" icon={BookIcon} onClick={() => setActiveView('Learning Center')} />
            </Card>

            <div className="text-center">
                <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={onLogout}>
                    <LogoutIcon className="mr-2" />
                    Logout
                </Button>
            </div>
        </div>
    );
};

export default Menu;