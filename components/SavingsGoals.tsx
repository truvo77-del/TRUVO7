
import React, { useState, useMemo, useEffect } from 'react';
import { UserData, SavingsGoal, Transaction } from '../types';
import { Card, ProgressBar, Button, Modal, Input, Select } from './common/UI';
import { 
    ICON_MAP, SAVINGS_ICON_OPTIONS, ShieldIcon, PiggyBankIcon, PlusCircleIcon, EditIcon, PlusIcon
} from './common/Icons';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import SavingsIntro from './SavingsIntro';
import FDEducationCard from './FDEducationCard';

// #region Helper Modals and Components
const AddFundsModal: React.FC<{
    isOpen: boolean; onClose: () => void; onSave: (amount: number) => void; goal: SavingsGoal | null;
}> = ({ isOpen, onClose, onSave, goal }) => {
    const [amount, setAmount] = useState('');
    if (!goal) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Add Funds to ${goal.name}`}>
            <form onSubmit={(e) => { e.preventDefault(); onSave(parseFloat(amount) || 0); setAmount(''); onClose(); }} className="space-y-4">
                <Input label="Amount (₹)" name="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus />
                <div className="flex justify-end gap-4 pt-4"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Add Funds</Button></div>
            </form>
        </Modal>
    );
};

const GoalModal: React.FC<{
    isOpen: boolean; onClose: () => void; onSave: (data: Omit<SavingsGoal, 'id' | 'currentAmount'>) => void; goal: SavingsGoal | null;
}> = ({ isOpen, onClose, onSave, goal }) => {
    const [formData, setFormData] = useState({ name: '', targetAmount: '', icon: SAVINGS_ICON_OPTIONS[0].value });

    useEffect(() => {
        if (isOpen) setFormData(goal ? { name: goal.name, targetAmount: goal.targetAmount.toString(), icon: goal.icon } : { name: '', targetAmount: '', icon: SAVINGS_ICON_OPTIONS[0].value });
    }, [goal, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ name: formData.name, targetAmount: parseFloat(formData.targetAmount) || 0, icon: formData.icon });
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={goal ? "Edit Goal" : "Create New Savings Goal"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Goal Name" name="name" onChange={handleChange} value={formData.name} placeholder="e.g., Vacation to Japan" required autoFocus />
                <Input label="Target Amount (₹)" name="targetAmount" type="number" value={formData.targetAmount} onChange={handleChange} required />
                <Select label="Icon" name="icon" value={formData.icon} onChange={handleChange}>
                    {SAVINGS_ICON_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </Select>
                <div className="flex justify-end gap-4 pt-4"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Save Goal</Button></div>
            </form>
        </Modal>
    );
};
// #endregion

const motivationalQuotes = [
    "A goal without a plan is just a wish.",
    "The secret of your future is hidden in your daily routine.",
    "Do not save what is left after spending, but spend what is left after saving.",
    "Financial freedom is a mental, emotional, and educational process."
];

interface SavingsGoalsProps {
    userData: UserData;
    onUpdateUserData: (updates: Partial<UserData>) => void;
    onAddTransaction: (transaction: Transaction) => void;
}

const SavingsGoals: React.FC<SavingsGoalsProps> = ({ userData, onUpdateUserData, onAddTransaction }) => {
    const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
    const [showIntro, setShowIntro] = useState(!userData.savingsGoals?.some(g => g.id === 'emergency_fund'));
    const [quoteIndex, setQuoteIndex] = useState(0);

    const allGoals = userData.savingsGoals || [];
    const emergencyFund = useMemo(() => allGoals.find(g => g.id === 'emergency_fund'), [allGoals]);
    const recommendedEmergencyFund = userData.monthlyExpenses > 0 ? userData.monthlyExpenses * 6 : 50000;
    
    const [isEmergencySetupModalOpen, setIsEmergencySetupModalOpen] = useState(false);
    const [emergencyTarget, setEmergencyTarget] = useState(recommendedEmergencyFund.toString());

    useEffect(() => {
        const timer = setInterval(() => {
            setQuoteIndex(prev => (prev + 1) % motivationalQuotes.length);
        }, 7000);
        return () => clearInterval(timer);
    }, []);

    const handleUpdate = (updatedGoals: SavingsGoal[], updatedUserData: Partial<UserData> = {}) => {
        const totalSavings = updatedGoals.reduce((sum, g) => sum + g.currentAmount, 0);
        onUpdateUserData({ savingsGoals: updatedGoals, totalSavings, ...updatedUserData });
    };

    const handleSetupEmergencyFundClick = () => {
        if (emergencyFund) return;
        setEmergencyTarget(recommendedEmergencyFund.toString());
        setIsEmergencySetupModalOpen(true);
    };
    
    const handleConfirmEmergencyFundSetup = () => {
        const newEmergencyFund: SavingsGoal = {
            id: 'emergency_fund', name: 'Emergency Fund', icon: 'ShieldIcon',
            targetAmount: parseFloat(emergencyTarget) || recommendedEmergencyFund, currentAmount: 0,
            savingMethod: 'Liquid FD', interestRate: 6.5, provider: 'Quantum',
        };
        handleUpdate([...allGoals, newEmergencyFund], { isEmergencyFundComplete: false });
        setIsEmergencySetupModalOpen(false);
    };

    const handleSaveGoal = (formData: Omit<SavingsGoal, 'id' | 'currentAmount'>) => {
        const updatedGoals = selectedGoal 
            ? allGoals.map(g => g.id === selectedGoal.id ? { ...g, ...formData } : g)
            : [...allGoals, { ...formData, id: Date.now().toString(), currentAmount: 0 }];
        handleUpdate(updatedGoals);
        setSelectedGoal(null);
        setIsGoalModalOpen(false);
    };

    const handleAddFunds = (amount: number) => {
        if (!selectedGoal) return;
        const updatedGoals = allGoals.map(g => g.id === selectedGoal.id ? { ...g, currentAmount: g.currentAmount + amount } : g);
        handleUpdate(updatedGoals);
        setSelectedGoal(null);
    };

    const openGoalModal = (goal: SavingsGoal | null) => {
        setSelectedGoal(goal);
        setIsGoalModalOpen(true);
    };

    const openAddFundsModal = (goal: SavingsGoal) => {
        setSelectedGoal(goal);
        setIsAddFundsModalOpen(true);
    };

    if (showIntro) {
        return <SavingsIntro onComplete={() => setShowIntro(false)} />;
    }
    
    return (
        <div className="animate-fadeIn space-y-4 pb-24">
            <AddFundsModal isOpen={isAddFundsModalOpen} onClose={() => setIsAddFundsModalOpen(false)} onSave={handleAddFunds} goal={selectedGoal} />
            <GoalModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} onSave={handleSaveGoal} goal={selectedGoal} />
            <Modal isOpen={isEmergencySetupModalOpen} onClose={() => setIsEmergencySetupModalOpen(false)} title="Set Up Your Financial Shield">
                <p className="text-medium-text mb-4">We recommend an emergency fund of <strong>6 months of your expenses</strong>. This is your financial safety net. You can adjust this target if needed.</p>
                <Input 
                    label="Emergency Fund Target (₹)" 
                    type="number"
                    value={emergencyTarget}
                    onChange={(e) => setEmergencyTarget(e.target.value)}
                />
                <Button onClick={handleConfirmEmergencyFundSetup} className="w-full mt-4">Confirm & Create Fund</Button>
            </Modal>
            
            <h1 className="text-2xl font-bold text-dark-text">Savings Goals</h1>
            <p className="text-medium-text text-sm -mt-3 h-5 transition-opacity duration-700" key={quoteIndex}>
                {motivationalQuotes[quoteIndex]}
            </p>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-100">
                <h2 className="text-lg font-bold text-dark-text flex items-center mb-2">
                    <ShieldIcon className="w-5 h-5 mr-2 text-brand-primary"/>Your Financial Shield
                </h2>
                {emergencyFund ? (
                    <div>
                        <ProgressBar progress={(emergencyFund.currentAmount / emergencyFund.targetAmount) * 100} />
                        <div className="flex justify-between items-center text-sm mt-2">
                            <p><span className="font-bold">₹{emergencyFund.currentAmount.toLocaleString('en-IN')}</span> of ₹{emergencyFund.targetAmount.toLocaleString('en-IN')}</p>
                            <Button size="sm" onClick={() => openAddFundsModal(emergencyFund)}><PlusIcon className="w-4 h-4 mr-1"/>Add Funds</Button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <p className="text-sm text-medium-text" dangerouslySetInnerHTML={{ __html: `
                            Your financial shield should cover <strong>6 months of expenses</strong> for true peace of mind. This protects you from unexpected job loss or medical emergencies without derailing your goals.
                        `}} />
                        <Button onClick={handleSetupEmergencyFundClick} className="mt-4 w-full">Set Up Emergency Fund</Button>
                    </div>
                )}
            </Card>

            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-dark-text">Your Other Goals</h2>
                    <Button variant="ghost" className="text-brand-primary" onClick={() => openGoalModal(null)}><PlusCircleIcon className="w-5 h-5 mr-1"/>New Goal</Button>
                </div>
                <div className="space-y-4">
                    {allGoals.filter(g => g.id !== 'emergency_fund').map(goal => (
                        <GoalCard key={goal.id} goal={goal} onAddFunds={() => openAddFundsModal(goal)} onEdit={() => openGoalModal(goal)}/>
                    ))}
                    {allGoals.filter(g => g.id !== 'emergency_fund').length === 0 && (
                        <div className="text-center py-8 text-medium-text border-2 border-dashed border-gray-300 rounded-xl">
                            <PiggyBankIcon className="w-12 h-12 mx-auto text-gray-400 mb-2"/>
                            <p className="font-semibold">Ready to dream bigger?</p>
                            <p className="text-xs">Create goals for a vacation, a new car, or more!</p>
                        </div>
                    )}
                </div>
            </Card>

            <FDEducationCard />
        </div>
    );
};

const GoalCard: React.FC<{ goal: SavingsGoal, onAddFunds: () => void, onEdit: () => void }> = ({ goal, onAddFunds, onEdit }) => {
    const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
    const Icon = ICON_MAP[goal.icon] || PiggyBankIcon;
    return (
        <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-full"><Icon className="w-5 h-5 text-brand-primary" /></div>
                    <div>
                        <h3 className="font-bold text-dark-text text-sm">{goal.name}</h3>
                        <p className="text-xs text-light-text">{goal.targetDate ? format(parseISO(goal.targetDate), 'd MMM yyyy') : 'No date'}</p>
                    </div>
                </div>
                <button onClick={onEdit} className="p-1 text-gray-400 hover:text-dark-text"><EditIcon className="w-4 h-4" /></button>
            </div>
            <p className="text-lg font-bold text-dark-text mt-2">₹{goal.currentAmount.toLocaleString('en-IN')}</p>
            <ProgressBar progress={progress} className="my-1"/>
            <div className="flex justify-between items-center">
                <p className="text-xs text-light-text">Target: ₹{goal.targetAmount.toLocaleString('en-IN')}</p>
                <Button size="sm" variant="ghost" className="text-brand-primary -mr-2" onClick={onAddFunds}><PlusIcon className="w-4 h-4 mr-0.5"/>Funds</Button>
            </div>
        </div>
    );
};

export default SavingsGoals;
