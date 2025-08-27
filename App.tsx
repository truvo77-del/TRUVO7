


import React, { useState, useEffect } from 'react';
import { UserData, BudgetCategory, Transaction, Asset, SavingsGoal } from './types';
import Intro from './components/Intro';
import Onboarding from './components/Onboarding';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import SideMenu from './components/SideMenu';
import Profile from './components/Profile';
import { Budgeting } from './components/Budgeting';
import TrackMoney from './components/TrackMoney';
import SavingsGoals from './components/SavingsGoals';
import Investing from './components/Investing';
import Insurance from './components/Insurance';
import DebtFreedom from './components/DebtFreedom';
import PersonalFinance from './components/PersonalFinance';
import AIAnalysis from './components/AIAnalysis';
import NetWorth from './components/NetWorth';
import AIChatFooter from './components/common/AIChatFooter';
import BottomNav from './components/BottomNav';
import { UserIcon } from './components/common/Icons';

type AppState = 'intro' | 'auth' | 'onboarding' | 'dashboard';

const Header: React.FC<{ name: string; onOpenSideMenu: () => void; activeView: string; }> = ({ name, onOpenSideMenu, activeView }) => (
    <header className="flex justify-between items-center p-4 sm:p-6 sticky top-0 bg-light-bg/80 backdrop-blur-sm z-30 border-b border-gray-200/80">
        <div>
            {activeView === 'Dashboard' ? (
                <>
                    <p className="text-medium-text text-sm sm:text-base">Welcome back,</p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-dark-text -mt-1">{name}!</h1>
                </>
            ) : (
                <h1 className="text-2xl sm:text-3xl font-bold text-dark-text">{activeView}</h1>
            )}
        </div>
        <button onClick={onOpenSideMenu} className="w-12 h-12 rounded-full bg-white shadow-subtle flex items-center justify-center hover:shadow-medium hover:-translate-y-px">
            <UserIcon className="w-6 h-6 text-dark-text" />
        </button>
    </header>
);


export default function App(): React.ReactNode {
  const [appState, setAppState] = useState<AppState>('intro');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [onboardingData, setOnboardingData] = useState<Partial<UserData>>({});
  const [activeView, setActiveView] = useState('Dashboard');
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);

  useEffect(() => {
    const savedUserData = localStorage.getItem('truvoUserData');
    if (savedUserData) {
      setUserData(JSON.parse(savedUserData));
      setAppState('dashboard');
    } else {
      setAppState('intro');
    }
  }, []);

  const handleLogin = (data: UserData) => {
    const loggedInUser: UserData = { ...data, accountType: 'Standard' };
    setUserData(loggedInUser);
    localStorage.setItem('truvoUserData', JSON.stringify(loggedInUser));
    setAppState('dashboard');
  };

  const handleRegister = (data: Partial<UserData>) => {
    setOnboardingData(data);
    setAppState('onboarding');
  };
  
  const handleGuest = () => {
    setOnboardingData({});
    setAppState('onboarding');
  };

  const handleOnboardingComplete = (data: UserData) => {
    const completeUserData = {
      ...data,
      budget: data.budget || [],
      transactions: data.transactions || []
    };
    setUserData(completeUserData);
    localStorage.setItem('truvoUserData', JSON.stringify(completeUserData));
    setAppState('dashboard');
  };
  
  const handleLogout = () => {
    localStorage.removeItem('truvoUserData');
    setUserData(null);
    setActiveView('Dashboard');
    setIsSideMenuOpen(false);
    setAppState('auth');
  };

  const handleNavigate = (view: string) => {
    setActiveView(view);
    setIsSideMenuOpen(false);
  };

  const handleBudgetUpdate = (newBudget: BudgetCategory[]) => {
    if (userData) {
      const totalExpenses = newBudget.reduce((acc, cat) => acc + cat.spent, 0);
      const updatedUserData = { ...userData, budget: newBudget, monthlyExpenses: totalExpenses };
      setUserData(updatedUserData);
      localStorage.setItem('truvoUserData', JSON.stringify(updatedUserData));
    }
  };

  const handleAddTransaction = (transaction: Transaction) => {
    if (!userData) return;

    setUserData(currentUserData => {
      if (!currentUserData) return null;

      const newUserData = JSON.parse(JSON.stringify(currentUserData));
      newUserData.transactions = [...(newUserData.transactions || []), transaction];
      if (transaction.type === 'expense' && transaction.budgetId) {
        const category = newUserData.budget?.find((c: BudgetCategory) => c.id === transaction.budgetId);
        if (category) {
          category.spent += transaction.amount;
        }
        newUserData.monthlyExpenses = newUserData.budget?.reduce((acc: number, cat: BudgetCategory) => acc + cat.spent, 0) || 0;
      }
      
      localStorage.setItem('truvoUserData', JSON.stringify(newUserData));
      return newUserData;
    });
  };

  const handleUserDataUpdate = (updates: Partial<UserData>) => {
    if (userData) {
      const updatedUserData = { ...userData, ...updates };
      setUserData(updatedUserData);
      localStorage.setItem('truvoUserData', JSON.stringify(updatedUserData));
    }
  };

  const handleAddToSavingsGoal = (goalId: string, amount: number) => {
    if (!userData || !userData.savingsGoals) return;

    const updatedGoals = userData.savingsGoals.map(g => 
      g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
    );
    
    handleUserDataUpdate({ savingsGoals: updatedGoals });
  };

  const renderContent = () => {
    if (!userData) return null;

    let content;
    switch (activeView) {
      case 'Dashboard':
        content = <Dashboard 
          userData={userData} 
          onAddTransaction={handleAddTransaction} 
          setActiveView={handleNavigate} 
        />;
        break;
      case 'Profile':
        content = <Profile userData={userData} onUpdateUserData={handleUserDataUpdate} />;
        break;
      case 'Budgeting':
        content = <Budgeting userData={userData} onBudgetUpdate={handleBudgetUpdate} onAddTransaction={handleAddTransaction} />;
        break;
      case 'Track Money':
        content = <TrackMoney userData={userData} onAddTransaction={handleAddTransaction} onUpdateUserData={handleUserDataUpdate} setActiveView={handleNavigate} />;
        break;
      case 'AI Analysis':
        content = <AIAnalysis userData={userData} onUpdateUserData={handleUserDataUpdate} setActiveView={handleNavigate} />;
        break;
      case 'Savings Goals':
        content = <SavingsGoals 
          userData={userData} 
          onUpdateUserData={handleUserDataUpdate} 
          onAddTransaction={handleAddTransaction}
        />;
        break;
      case 'Net Worth':
        content = <NetWorth userData={userData} onUpdateUserData={handleUserDataUpdate} />;
        break;
      case 'Investing':
        content = <Investing userData={userData} onUpdateUserData={handleUserDataUpdate} />;
        break;
      case 'Insurance':
        content = <Insurance userData={userData} onUpdateUserData={handleUserDataUpdate} />;
        break;
      case 'Debt Freedom':
        content = <DebtFreedom userData={userData} onUpdateUserData={handleUserDataUpdate} />;
        break;
      case 'AI Personal Finance':
        content = <PersonalFinance 
          userData={userData} 
          onUpdateUserData={handleUserDataUpdate} 
          setActiveView={handleNavigate}
        />;
        break;
      default:
        content = (
          <div className="flex items-center justify-center h-full">
            <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
              <h2 className="text-2xl font-bold text-dark-text">{activeView}</h2>
              <p className="mt-2 text-medium-text">This feature is coming soon. Stay tuned!</p>
            </div>
          </div>
        );
    }
    return <div key={activeView} className="animate-fadeInUp">{content}</div>;
  };

  const renderScreen = () => {
    switch(appState) {
        case 'intro':
            return <Intro onAnimationEnd={() => setAppState('auth')} />;
        case 'auth':
            return <Auth onLogin={handleLogin} onRegister={handleRegister} onGuest={handleGuest} />;
        case 'onboarding':
            return <Onboarding onComplete={handleOnboardingComplete} initialData={onboardingData} />;
        case 'dashboard':
            if (userData) {
                const showAIChatFooter = !['Debt Freedom', 'AI Personal Finance'].includes(activeView);
                return (
                    <div className="flex flex-col min-h-screen">
                      <SideMenu 
                        isOpen={isSideMenuOpen} 
                        onClose={() => setIsSideMenuOpen(false)} 
                        userData={userData}
                        onNavigate={handleNavigate}
                        onLogout={handleLogout}
                      />
                      <Header 
                          name={userData.name} 
                          onOpenSideMenu={() => setIsSideMenuOpen(true)}
                          activeView={activeView}
                      />
                      <main className="flex-1 p-4 sm:p-6 pb-28">
                        {renderContent()}
                        {showAIChatFooter && (
                          <div className="mt-8">
                            <AIChatFooter 
                              userData={userData} 
                              onAddTransaction={handleAddTransaction}
                              onAddToSavingsGoal={handleAddToSavingsGoal}
                              setActiveView={handleNavigate}
                            />
                          </div>
                        )}
                      </main>
                      <BottomNav
                        activeView={activeView}
                        setActiveView={handleNavigate}
                        onOpenSideMenu={() => setIsSideMenuOpen(true)}
                      />
                    </div>
                );
            }
            handleLogout();
            return null;
        default:
            return <Intro onAnimationEnd={() => setAppState('auth')} />;
    }
  }

  return (
    <div className="w-full min-h-screen bg-light-bg text-dark-text">
      {renderScreen()}
    </div>
  );
}
