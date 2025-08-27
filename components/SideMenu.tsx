import React from 'react';
import { UserData } from '../types';
import { Button } from './common/UI';
import { 
    UserIcon, LogoutIcon, BrainCircuitIcon, TargetIcon, TrendingUpIcon, FlagIcon, 
    ShieldIcon, HomeIcon, WalletIcon, ChartIcon, RocketIcon, 
    BookIcon, CrownIcon
} from './common/Icons';

interface SideMenuProps {
    isOpen: boolean;
    onClose: () => void;
    userData: UserData;
    onNavigate: (view: string) => void;
    onLogout: () => void;
}

const MenuItem: React.FC<{ 
    label: string; 
    icon: React.FC<{className?: string}>; 
    onClick: () => void;
}> = ({ label, icon: Icon, onClick }) => (
    <button onClick={onClick} className="flex items-center w-full text-left p-3 rounded-xl hover:bg-gray-100 transition-colors duration-200">
        <Icon className="w-6 h-6 text-gray-500 mr-4" />
        <span className="font-semibold text-dark-text">{label}</span>
    </button>
);

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-4 mb-1 px-3">{title}</h2>
);

const SideMenu: React.FC<SideMenuProps> = ({ isOpen, onClose, userData, onNavigate, onLogout }) => {
    return (
        <>
            <div 
                className={`fixed inset-0 bg-black transition-opacity duration-300 z-50 ${isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            ></div>
            <div 
                className={`fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-light-bg shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="sidemenu-title"
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200">
                         <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-truvo-green to-truvo-blue flex items-center justify-center text-white shadow-lg">
                                <UserIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 id="sidemenu-title" className="text-lg font-bold text-dark-text">{userData.name}</h2>
                                <p className="text-xs text-medium-text">{userData.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto p-2">
                        <SectionHeader title="Understand & Control" />
                        <MenuItem label="Dashboard" icon={HomeIcon} onClick={() => onNavigate('Dashboard')} />
                        <MenuItem label="Budgeting" icon={WalletIcon} onClick={() => onNavigate('Budgeting')} />
                        <MenuItem label="Track Money" icon={ChartIcon} onClick={() => onNavigate('Track Money')} />

                        <SectionHeader title="Grow & Protect" />
                        <MenuItem label="Savings Goals" icon={TargetIcon} onClick={() => onNavigate('Savings Goals')} />
                        <MenuItem label="Investing" icon={RocketIcon} onClick={() => onNavigate('Investing')} />
                        <MenuItem label="Insurance" icon={ShieldIcon} onClick={() => onNavigate('Insurance')} />
                        <MenuItem label="Net Worth" icon={TrendingUpIcon} onClick={() => onNavigate('Net Worth')} />

                        <SectionHeader title="Optimize & Plan" />
                        <MenuItem label="Debt Freedom" icon={FlagIcon} onClick={() => onNavigate('Debt Freedom')} />
                        <MenuItem label="AI Personal Finance" icon={CrownIcon} onClick={() => onNavigate('AI Personal Finance')} />
                        <MenuItem label="AI Analysis" icon={BrainCircuitIcon} onClick={() => onNavigate('AI Analysis')} />
                        
                        <SectionHeader title="Account" />
                        <MenuItem label="Profile" icon={UserIcon} onClick={() => onNavigate('Profile')} />
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-gray-200">
                        <Button variant="ghost" className="w-full text-red-600 hover:bg-red-50 !justify-start" onClick={onLogout}>
                            <LogoutIcon className="mr-3" />
                            Logout
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SideMenu;