
import React, { useState, useEffect, useMemo } from 'react';
import { UserData, Transaction, Asset } from '../types';
import { Card, ProgressBar, Button, Modal } from './common/UI';
import { getAITipOfTheDay } from '../services/geminiService';
import { 
    LightbulbIcon, PlusIcon, MinusIcon, WalletIcon, UserIcon, 
    ArrowRightIcon, TargetIcon, FlagIcon, TrendingUpIcon, ChevronRightIcon, FileTextIcon,
    TrendingDownIcon
} from './common/Icons';
import AddTransactionModal from './common/AddTransactionModal';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import { isSameMonth } from 'date-fns/isSameMonth';

interface DashboardProps {
  userData: UserData;
  onAddTransaction: (transaction: Transaction) => void;
  setActiveView: (view: string) => void;
}

const AITipCard: React.FC<{ tip: string }> = ({ tip }) => (
    <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-100 rounded-2xl p-4 flex items-start space-x-3 shadow-subtle">
        <LightbulbIcon className="w-6 h-6 text-brand-secondary flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-900 font-medium">{tip}</p>
    </div>
);

const MonthlyFlowCard: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
    const [view, setView] = useState<'monthly' | 'lifetime'>('monthly');

    const data = useMemo(() => {
        const now = new Date();
        let income = 0;
        let expense = 0;

        if (view === 'monthly') {
            transactions.forEach(t => {
                if (isSameMonth(parseISO(t.date), now)) {
                    if (t.type === 'income') income += t.amount;
                    else expense += t.amount;
                }
            });
        } else {
             transactions.forEach(t => {
                if (t.type === 'income') income += t.amount;
                else expense += t.amount;
            });
        }
        return { income, expense };
    }, [transactions, view]);

    return (
        <Card>
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Monthly Flow</h3>
                <div className="flex bg-gray-100 p-1 rounded-lg text-xs">
                    <button onClick={() => setView('monthly')} className={`px-2 py-1 rounded-md ${view === 'monthly' ? 'bg-white shadow-sm' : ''}`}>Month</button>
                    <button onClick={() => setView('lifetime')} className={`px-2 py-1 rounded-md ${view === 'lifetime' ? 'bg-white shadow-sm' : ''}`}>Lifetime</button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="text-center bg-green-50 p-3 rounded-lg">
                    <p className="text-sm font-semibold text-green-700 flex items-center justify-center gap-1"><TrendingUpIcon className="w-4 h-4"/> Income</p>
                    <p className="text-xl font-bold text-truvo-green mt-1">₹{data.income.toLocaleString('en-IN')}</p>
                </div>
                 <div className="text-center bg-red-50 p-3 rounded-lg">
                    <p className="text-sm font-semibold text-red-700 flex items-center justify-center gap-1"><TrendingDownIcon className="w-4 h-4"/> Expense</p>
                    <p className="text-xl font-bold text-red-500 mt-1">₹{data.expense.toLocaleString('en-IN')}</p>
                </div>
            </div>
        </Card>
    );
}


const NetWorthCard: React.FC<{ assets: number; debt: number; onClick: () => void; userAssets?: Asset[] }> = ({ assets, debt, onClick, userAssets }) => {
    const netWorth = assets - debt;
    const hasCalculated = userAssets && userAssets.length > 0;

    return (
        <Card onClick={onClick} className="cursor-pointer bg-gradient-to-br from-gray-800 to-black text-white shadow-lifted hover:shadow-2xl hover:-translate-y-1">
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-sm font-semibold opacity-80">{hasCalculated ? "Your Net Worth" : "Calculate Your Net Worth"}</p>
                    <p className="text-3xl font-bold mt-1">
                        {hasCalculated ? `₹${netWorth.toLocaleString('en-IN')}` : "Get Started"}
                    </p>
                </div>
                <div className="p-2 bg-white/20 rounded-full">
                    <ArrowRightIcon className="w-5 h-5" />
                </div>
            </div>
        </Card>
    );
};

const JourneyStep: React.FC<{
    icon: React.FC<{className?: string}>;
    title: string;
    description: string;
    onClick: () => void;
    isComplete?: boolean;
    progress?: number;
}> = ({ icon: Icon, title, description, onClick, isComplete, progress }) => {
    return (
        <div onClick={onClick} className="p-4 bg-white rounded-xl flex items-center gap-4 cursor-pointer hover:bg-gray-50/80 hover:-translate-y-px hover:shadow-medium card-hover shadow-subtle">
            <div className={`p-3 rounded-full ${isComplete ? 'bg-green-100' : 'bg-gray-100'}`}>
                <Icon className={`w-6 h-6 ${isComplete ? 'text-brand-primary' : 'text-gray-500'}`} />
            </div>
            <div className="flex-1">
                 <h3 className="font-semibold text-dark-text">{title}</h3>
                 <p className="text-sm text-medium-text">{description}</p>
                 {progress !== undefined && progress >= 0 && <ProgressBar progress={progress} className="mt-2 h-1.5" />}
            </div>
            <ChevronRightIcon className="w-5 h-5 text-gray-400" />
        </div>
    );
};

const TransactionListItem: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
    const Icon = FileTextIcon; // Simplified for now
    const isIncome = transaction.type === 'income';

    return (
        <div className="flex items-center space-x-3 py-3 card-hover -mx-2 px-2 rounded-lg">
            <div className="p-3 bg-gray-100 rounded-full">
                <Icon className={`w-5 h-5 ${isIncome ? 'text-truvo-green' : 'text-medium-text'}`} />
            </div>
            <div className="flex-1">
                <p className="font-semibold text-dark-text text-sm">{transaction.category}</p>
                <p className="text-xs text-light-text">{format(parseISO(transaction.date), 'MMM d, yyyy')}</p>
            </div>
            <p className={`font-bold text-md ${isIncome ? 'text-truvo-green' : 'text-dark-text'}`}>
                {isIncome ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
            </p>
        </div>
    );
};

const BudgetPromptModal: React.FC<{ isOpen: boolean; onClose: () => void; onGoToBudget: () => void; }> = ({ isOpen, onClose, onGoToBudget }) => (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a Budget First">
        <p className="text-medium-text">To track your expenses effectively, you need to set up a budget first. This helps you understand and control your spending.</p>
        <div className="flex justify-end gap-4 pt-6">
            <Button variant="ghost" onClick={onClose}>Later</Button>
            <Button onClick={onGoToBudget}>Go to Budgeting</Button>
        </div>
    </Modal>
);

const Dashboard: React.FC<DashboardProps> = ({ userData, onAddTransaction, setActiveView }) => {
  const [aiTips, setAiTips] = useState(['Loading your daily tip...']);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isBudgetPromptOpen, setIsBudgetPromptOpen] = useState(false);
  
  useEffect(() => {
    getAITipOfTheDay(userData).then(tips => {
        if (tips && tips.length > 0) {
            setAiTips(tips);
        } else {
            setAiTips(["Your financial journey is unique. Track consistently to unlock personalized insights."]);
        }
    });
  }, [userData]);

  useEffect(() => {
    if (aiTips.length > 1) {
        const timer = setInterval(() => {
            setCurrentTipIndex(prevIndex => (prevIndex + 1) % aiTips.length);
        }, 7000); // Change tip every 7 seconds
        return () => clearInterval(timer);
    }
  }, [aiTips]);

  const handleSaveTransaction = (transaction: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
        ...transaction,
        id: Date.now().toString(),
        date: new Date().toISOString(),
    };
    onAddTransaction(newTransaction);
    setIsIncomeModalOpen(false);
    setIsExpenseModalOpen(false);
  };

  const handleAddExpenseClick = () => {
    if (!userData.budget || userData.budget.length === 0) {
        setIsBudgetPromptOpen(true);
    } else {
        setIsExpenseModalOpen(true);
    }
  };

  const handleGoToBudget = () => {
      setIsBudgetPromptOpen(false);
      setActiveView('Budgeting');
  };
  
  const budgetTotal = userData.budget?.reduce((sum, cat) => sum + cat.budget, 0) || 0;
  const budgetSpent = userData.budget?.reduce((sum, cat) => sum + cat.spent, 0) || 0;
  const budgetProgress = budgetTotal > 0 ? (budgetSpent / budgetTotal) * 100 : 0;
  const emergencyFund = userData.savingsGoals?.find(g => g.name === 'Emergency Fund');
  const emergencyFundProgress = emergencyFund ? (emergencyFund.currentAmount / emergencyFund.targetAmount) * 100 : 0;

  const recentTransactions = useMemo(() => {
    return [...(userData.transactions || [])].sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()).slice(0, 5);
  }, [userData.transactions]);

  return (
    <div className="space-y-4 pb-24 animate-fadeInUp">
      <div key={currentTipIndex} className="animate-fadeIn">
        <AITipCard tip={aiTips[currentTipIndex]} />
      </div>

      <NetWorthCard assets={userData.totalAssets} debt={userData.totalDebt} onClick={() => setActiveView('Net Worth')} userAssets={userData.assets} />
      <MonthlyFlowCard transactions={userData.transactions || []} />

      <div className="grid grid-cols-2 gap-4">
        <Button variant="ghost" className="!bg-green-100 !text-green-800" onClick={() => setIsIncomeModalOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />Add Income
        </Button>
        <Button variant="ghost" className="!bg-red-100 !text-red-800" onClick={handleAddExpenseClick}>
          <MinusIcon className="w-5 h-5 mr-2" />Add Expense
        </Button>
      </div>
      
      <Card>
          <h3 className="font-bold text-lg mb-3">Your Journey</h3>
          <div className="space-y-3">
              <JourneyStep
                  icon={FlagIcon}
                  title="Create Your Budget"
                  description="Tell your money where to go."
                  isComplete={!!(userData.budget && userData.budget.length > 0)}
                  progress={budgetProgress}
                  onClick={() => setActiveView('Budgeting')}
              />
              <JourneyStep
                  icon={TargetIcon}
                  title="Build Emergency Fund"
                  description="Your financial safety net."
                  isComplete={emergencyFundProgress >= 100}
                  progress={emergencyFundProgress}
                  onClick={() => setActiveView('Savings Goals')}
              />
              <JourneyStep
                  icon={TrendingUpIcon}
                  title="Start Investing"
                  description="Make your money work for you."
                  isComplete={!!(userData.investments && userData.investments.length > 0)}
                  onClick={() => setActiveView('Investing')}
              />
          </div>
      </Card>
      
      <Card>
          <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-lg">Recent Transactions</h3>
              <Button variant="ghost" size="sm" className="text-sm" onClick={() => setActiveView('Track Money')}>View All</Button>
          </div>
          <div className="divide-y divide-gray-100">
              {recentTransactions.length > 0 ? (
                  recentTransactions.map(t => <TransactionListItem key={t.id} transaction={t} />)
              ) : (
                  <p className="text-center text-medium-text py-6">No transactions yet. Add one to get started!</p>
              )}
          </div>
      </Card>

      <AddTransactionModal 
        isOpen={isIncomeModalOpen}
        onClose={() => setIsIncomeModalOpen(false)}
        onSave={handleSaveTransaction}
        type="income"
        budgetCategories={[]}
      />
      <AddTransactionModal 
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSave={handleSaveTransaction}
        type="expense"
        budgetCategories={userData.budget || []}
      />
      <BudgetPromptModal isOpen={isBudgetPromptOpen} onClose={() => setIsBudgetPromptOpen(false)} onGoToBudget={handleGoToBudget} />
    </div>
  );
};

export default Dashboard;
