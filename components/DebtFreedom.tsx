
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserData, DebtFreedomPlan, Debt } from '../types';
import { Card, Button, Input, Select, Modal, ProgressBar } from './common/UI';
import { 
    FlagIcon, AwardIcon, CheckCircleIcon, WalletIcon, TrashIcon, PlusCircleIcon,
    SparklesIcon, TrendingDownIcon, LightbulbIcon, MessageCircleIcon, EditIcon, SendIcon, RefreshCwIcon,
    PieChartIcon, RocketIcon, CreditCardIcon, CheckIcon, TrendingUpIcon, DownloadIcon, FileTextIcon,
    BookOpenIcon, CalculatorIcon, HomeIcon, CompareIcon, ChartIcon
} from './common/Icons';
import { generateDebtFreedomPlan, getDebtPlanAdvice, DebtPlanAdviceResponse } from '../services/geminiService';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import { addMonths } from 'date-fns/addMonths';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

type ActiveTab = 'dashboard' | 'roadmap' | 'tools' | 'learnings';

// #region Intro View
const IntroView: React.FC<{ onNext: () => void }> = ({ onNext }) => {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStage(1), 200),
            setTimeout(() => setStage(2), 1500),
            setTimeout(() => setStage(3), 3000),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[70vh] text-center p-4">
            <div className={`transition-all duration-1000 ${stage >= 1 ? 'opacity-100' : 'opacity-0'}`}>
                <FlagIcon className="w-24 h-24 text-brand-primary" />
            </div>
            <h1 className={`text-2xl font-bold mt-4 transition-all duration-700 delay-500 max-w-md ${stage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                Debt isn’t just numbers. It’s a cage holding you back.
            </h1>
            <p className={`text-lg text-medium-text mt-2 transition-all duration-700 delay-1000 max-w-lg mx-auto ${stage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                With the right plan, every payment is a step towards freedom. Today, let’s start your journey.
            </p>
            <div className={`mt-8 transition-opacity duration-700 delay-[2000ms] ${stage >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                <Button size="lg" onClick={onNext}>Build My Freedom Plan</Button>
            </div>
        </div>
    );
};
// #endregion

// #region Setup View
const SetupView: React.FC<{
    userData: UserData; onUpdateUserData: (updates: Partial<UserData>) => void; onPlanGenerated: (plan: DebtFreedomPlan) => void; setIsLoading: (loading: boolean) => void;
}> = ({ userData, onUpdateUserData, onPlanGenerated, setIsLoading }) => {
    const [localDebts, setLocalDebts] = useState<Debt[]>(() => JSON.parse(JSON.stringify(userData.debts || [])));
    const [monthlyIncome, setMonthlyIncome] = useState(userData.monthlyIncome);
    const [monthlyExpenses, setMonthlyExpenses] = useState(userData.monthlyExpenses);
    const [extraPayment, setExtraPayment] = useState(0);

    const handleGeneratePlan = async () => {
        setIsLoading(true);
        const updatedUserData: UserData = { 
            ...userData, 
            monthlyIncome,
            monthlyExpenses: monthlyExpenses + extraPayment,
            debts: localDebts, 
            totalDebt: localDebts.reduce((sum, d) => sum + d.balance, 0),
        };
        onUpdateUserData(updatedUserData);
        try {
            const result = await generateDebtFreedomPlan(updatedUserData);
            onPlanGenerated(result);
        } catch (e) { console.error("Failed to generate plan:", e);
        } finally { setIsLoading(false); }
    };
    
    const handleDebtChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const newDebts = [...localDebts];
        const updatedValue = name === 'name' ? value : parseFloat(value) || 0;
        newDebts[index] = { ...newDebts[index], [name]: updatedValue };
        setLocalDebts(newDebts);
    };

    const handleAddDebt = () => setLocalDebts([...localDebts, { id: `new-${Date.now()}`, name: '', balance: 0, interestRate: 0, minPayment: 0, type: 'Credit Card' }]);
    const handleDeleteDebt = (index: number) => setLocalDebts(localDebts.filter((_, i) => i !== index));

    return (
        <div className="space-y-4 pb-28">
             <div className="text-center">
                <h1 className="text-2xl font-bold">Debt Freedom Setup</h1>
                <p className="text-medium-text text-sm mt-1">Provide your details to generate a hyper-personalized plan.</p>
            </div>
            <Card>
                <h2 className="text-lg font-bold mb-2">Your Cash Flow</h2>
                <div className="grid grid-cols-2 gap-2">
                    <Input label="Monthly Income (₹)" name="monthlyIncome" type="number" value={monthlyIncome || ''} onChange={e => setMonthlyIncome(Number(e.target.value))} />
                    <Input label="Monthly Expenses (₹)" name="monthlyExpenses" type="number" value={monthlyExpenses || ''} onChange={e => setMonthlyExpenses(Number(e.target.value))} />
                </div>
            </Card>
            <Card>
                <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold">Your Debts</h2>
                    <Button size="sm" variant="ghost" onClick={handleAddDebt}><PlusCircleIcon className="w-4 h-4 mr-1"/>Add Debt</Button>
                </div>
                 {localDebts.length === 0 ? <p className="text-center py-8 text-medium-text">No debts listed. Great!</p> : (
                    <div className="space-y-3">
                        {localDebts.map((debt, index) => (
                            <div key={index} className="grid grid-cols-2 gap-2 items-end p-2 rounded-lg bg-gray-50 border">
                                <Input label="Debt Name" name="name" value={debt.name} onChange={e => handleDebtChange(index, e)} className="col-span-2" placeholder="e.g., HDFC Credit Card" />
                                <Input label="Balance (₹)" name="balance" type="number" value={debt.balance || ''} onChange={e => handleDebtChange(index, e)} />
                                <Input label="Interest Rate (APR %)" name="interestRate" type="number" value={debt.interestRate || ''} onChange={e => handleDebtChange(index, e)} />
                                <div className="col-span-2 flex items-end gap-2">
                                    <Input label="Minimum Payment (₹)" name="minPayment" type="number" value={debt.minPayment || ''} onChange={e => handleDebtChange(index, e)} />
                                    <Button variant="ghost" className="text-red-500 hover:bg-red-100 h-12" onClick={() => handleDeleteDebt(index)}><TrashIcon className="w-5 h-5"/></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
            <Button size="lg" className="w-full" onClick={handleGeneratePlan} disabled={localDebts.length === 0 || localDebts.some(d => !d.name || !d.balance || !d.interestRate || !d.minPayment)}>
                <SparklesIcon className="w-5 h-5 mr-2"/>Generate My Freedom Plan
            </Button>
        </div>
    );
};
// #endregion

// #region New Dashboard Components
const Confetti: React.FC = () => {
    const colors = ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292', '#BA68C8'];
    const confettiPieces = useMemo(() => Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        style: {
            left: `${Math.random() * 100}%`,
            backgroundColor: colors[Math.floor(Math.random() * colors.length)],
            animation: `confetti-fall ${1 + Math.random() * 2}s ${Math.random() * 2}s linear forwards`,
            width: `${Math.floor(Math.random() * 8) + 5}px`,
            height: `${Math.floor(Math.random() * 8) + 5}px`,
        }
    })), []);

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
            {confettiPieces.map(piece => <div key={piece.id} className="absolute top-0 opacity-0" style={piece.style} />)}
        </div>
    );
};

const FreedomAcceleratorModal: React.FC<{
    isOpen: boolean; onClose: () => void; userData: UserData; plan: DebtFreedomPlan; onConfirm: (message: string) => void; initialAmount: number;
}> = ({ isOpen, onClose, userData, plan, onConfirm, initialAmount }) => {
    const [extraPayment, setExtraPayment] = useState(initialAmount);
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        if (isOpen) { setExtraPayment(initialAmount); setShowConfetti(false); }
    }, [initialAmount, isOpen]);

    const { newFreedomDate, monthsSaved } = useMemo(() => {
        const originalMonths = plan.monthlyBreakdown.length;
        if (extraPayment <= 0) return { newFreedomDate: plan.freedomDate, monthsSaved: 0 };
        
        let remainingMonths = 0; let tempBalance = userData.totalDebt;
        const monthlyPayment = (plan.monthlyBreakdown[0]?.totalPayment || 0) + extraPayment;
        const avgMonthlyInterestRate = ((plan.totalInterestPaid / plan.totalPrincipalPaid) / originalMonths);

        while(tempBalance > 0) {
            tempBalance += tempBalance * avgMonthlyInterestRate; tempBalance -= monthlyPayment; remainingMonths++;
            if (remainingMonths > 1200) break; // Safety break
        }
        
        const newDate = addMonths(new Date(), remainingMonths).toISOString();
        const monthsShorter = originalMonths - remainingMonths;

        return { newFreedomDate: newDate, monthsSaved: monthsShorter > 0 ? monthsShorter : 0 };
    }, [extraPayment, userData, plan]);

    const handleConfirm = () => { setShowConfetti(true); setTimeout(() => onConfirm(`Amazing! You just moved your Freedom Date ${monthsSaved} months earlier! 🎉`), 1500); };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Freedom Accelerator">
            {showConfetti && <Confetti />}
            <div className="space-y-4">
                <p className="text-sm text-center text-medium-text">See how extra payments impact your freedom date and savings.</p>
                <Input label={`Additional Payment (₹${extraPayment.toLocaleString()})`} type="range" min="0" max={(userData.monthlyIncome - userData.monthlyExpenses) * 2 || 50000} step="500" value={extraPayment} onChange={e => setExtraPayment(Number(e.target.value))} />
                <Card className="!bg-light-bg text-center">
                    <h4 className="font-bold mb-2">Projected Impact</h4>
                    <p className="text-xs text-medium-text">Original Date: {format(parseISO(plan.freedomDate), 'MMM yyyy')}</p>
                    <p className="font-bold text-2xl text-brand-primary my-1 animate-glow">{format(parseISO(newFreedomDate), 'MMM yyyy')}</p>
                    <p className="text-sm font-semibold text-truvo-green">You'll be free {monthsSaved} months sooner!</p>
                </Card>
                <Button onClick={handleConfirm} size="lg" className="w-full">Confirm & Celebrate</Button>
            </div>
        </Modal>
    );
};

const DebtAIChat: React.FC<{ plan: DebtFreedomPlan; userData: UserData; onAction: (type: 'ACCELERATE', payload: any) => void; }> = ({ plan, userData, onAction }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [history, setHistory] = useState<{ role: 'user' | 'model', text: string, action?: DebtPlanAdviceResponse['action'] }[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isExpanded && history.length === 0) setTimeout(() => setHistory([{ role: 'model', text: `Hi! I'm your Debt Freedom coach. Ask me how to get debt-free faster.` }]), 300);
    }, [isExpanded, history.length]);
    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [history, isLoading]);
    
    const handleSend = async () => {
        if (!query.trim() || isLoading) return;
        const currentQuery = query;
        setHistory(prev => [...prev, { role: 'user', text: currentQuery }]); setQuery(''); setIsLoading(true);
        try { const response = await getDebtPlanAdvice(currentQuery, plan, userData); setHistory(prev => [...prev, { role: 'model', ...response }]);
        } catch (e) { setHistory(prev => [...prev, { role: 'model', text: 'Sorry, I had an issue. Please try again.' }]);
        } finally { setIsLoading(false); }
    };

    return (
         <div className="w-full max-w-4xl mx-auto">
            <div className={`bg-white/95 backdrop-blur-xl rounded-t-2xl shadow-2xl border-t border-x border-gray-200/80 transition-all duration-300 ease-in-out overflow-hidden flex flex-col ${isExpanded ? 'h-[60vh]' : 'h-0'}`}>
                <header className="flex items-center justify-between p-4 border-b cursor-pointer" onClick={() => setIsExpanded(false)}>
                    <div className="flex items-center gap-3"><MessageCircleIcon className="w-6 h-6 text-brand-primary" /><h3 className="font-bold text-lg">Debt Freedom AI Coach</h3></div>
                </header>
                <main className="flex-1 p-4 overflow-y-auto space-y-4">
                    {history.map((msg, i) => (
                        <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'model' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><SparklesIcon className="w-5 h-5 text-gray-600"/></div>}
                            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-brand-primary text-white rounded-br-none' : 'bg-gray-100 shadow-sm rounded-bl-none'}`}>
                                <p>{msg.text}</p>
                                {msg.action?.type === 'ACCELERATE' && <Button size="sm" className="mt-2" onClick={() => onAction('ACCELERATE', msg.action?.payload)}><SparklesIcon className="w-4 h-4 mr-1" /> Yes, show me!</Button>}
                            </div>
                        </div>
                    ))}
                    {isLoading && <div className="p-3 bg-gray-200 rounded-2xl rounded-bl-none inline-block text-sm">...</div>}
                    <div ref={chatEndRef} />
                </main>
            </div>
            <footer className={`p-2 h-20 flex items-center bg-white/95 backdrop-blur-xl border-t border-gray-200/80 ${!isExpanded ? 'rounded-2xl border-x shadow-2xl' : ''}`}>
                <div className="w-full flex gap-2 items-center">
                    <Input label="" id="debt-ai-chat-query" placeholder="Ask 'how can I pay faster?'" className="!py-3" value={query} onFocus={() => setIsExpanded(true)} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
                    <Button onClick={handleSend} disabled={isLoading || !query} className="!p-3.5 shrink-0 rounded-full"><SendIcon className="w-5 h-5"/></Button>
                </div>
            </footer>
        </div>
    );
};

const TabButton: React.FC<{ label: string, icon: React.FC<{className?:string}>, active: boolean, onClick: () => void }> = ({ label, icon: Icon, active, onClick }) => (
    <button onClick={onClick} className={`flex-1 text-center px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${active ? 'bg-white shadow text-brand-primary' : 'text-medium-text'}`}>
        <Icon className="w-4 h-4" />
        {label}
    </button>
);

// #endregion

// #region Tab Content Components
const DashboardTab: React.FC<{ plan: DebtFreedomPlan; userData: UserData; onAccelerate: () => void; }> = ({ plan, userData, onAccelerate }) => {
    const debtPaid = (userData.initialTotalDebt || userData.totalDebt) - userData.totalDebt;
    const debtPaidPercentage = userData.initialTotalDebt ? (debtPaid / userData.initialTotalDebt) * 100 : 0;
    const interestSaved = plan.totalInterestWithMinPayments - plan.totalInterestPaid;
    
    const pieData = {
        labels: plan.monthlyBreakdown[0].payments.map(p => p.debtName),
        datasets: [{ data: plan.monthlyBreakdown[0].payments.map(p => p.remainingBalance), backgroundColor: ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292'], borderColor: '#FFFFFF', borderWidth: 2 }]
    };

    return (
        <div className="space-y-4">
            <Card className="bg-gradient-to-br from-gray-800 to-black text-white shadow-xl">
                <div className="text-center">
                    <p className="text-sm font-semibold opacity-80">Your Freedom Date</p>
                    <p className="text-4xl font-bold my-1 animate-glow">{format(parseISO(plan.freedomDate), 'MMM yyyy')}</p>
                    <p className="text-xs opacity-70">You’ve already crushed <span className="font-bold text-lg">{debtPaidPercentage.toFixed(0)}%</span> of your debt!</p>
                </div>
                <ProgressBar progress={debtPaidPercentage} className="mt-4 h-2" />
                <div className="mt-4 pt-3 border-t border-white/20 grid grid-cols-2 gap-2 text-center">
                    <div><p className="text-xs opacity-70">Debt Remaining</p><p className="font-bold text-lg">₹{userData.totalDebt.toLocaleString()}</p></div>
                    <div><p className="text-xs opacity-70">Projected Interest Saved</p><p className="font-bold text-lg text-truvo-green">₹{interestSaved.toLocaleString()}</p></div>
                </div>
            </Card>
            <Card>
                <h3 className="font-bold text-lg mb-2">Your Strategy: The {plan.recommendedStrategy} Method</h3>
                <p className="text-sm text-medium-text mb-3">{plan.strategyRationale}</p>
                <Button onClick={onAccelerate} variant="action" className="w-full">
                    <RocketIcon className="w-5 h-5 mr-2" /> Accelerate Your Freedom
                </Button>
            </Card>
            <Card>
                <h3 className="font-bold text-lg mb-2">Debt Breakdown</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="h-40"><Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} /></div>
                    <div className="space-y-2">
                        {plan.monthlyBreakdown[0].payments.map((p, index) => (
                            <div key={p.debtId} className="flex items-center">
                                <span className="w-3 h-3 rounded-full mr-2" style={{backgroundColor: pieData.datasets[0].backgroundColor[index]}}></span>
                                <p className="text-sm font-semibold flex-1">{p.debtName}</p>
                                <p className="text-sm text-medium-text">₹{p.remainingBalance.toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>
        </div>
    );
};

const RoadmapTab: React.FC<{ plan: DebtFreedomPlan; userData: UserData; onUpdateUserData: (u: Partial<UserData>) => void; onAccelerate: () => void; }> = ({ plan, userData, onUpdateUserData, onAccelerate }) => {
    const [currentMonth, setCurrentMonth] = useState(userData.completedMonths || 0);
    const currentMonthRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setTimeout(() => {
            currentMonthRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300); // Delay to allow animation
    }, []);

    const milestonesByMonth = useMemo(() => {
        return plan.milestones.reduce((acc, milestone) => {
            acc[milestone.monthToAchieve] = milestone;
            return acc;
        }, {} as { [key: number]: { name: string; description: string; } });
    }, [plan.milestones]);

    const handleMarkComplete = () => {
        const nextMonth = currentMonth + 1;
        if (nextMonth < plan.monthlyBreakdown.length) {
            setCurrentMonth(nextMonth);
            onUpdateUserData({ completedMonths: nextMonth });
        }
    };
    
    if (currentMonth >= plan.monthlyBreakdown.length) {
        return (
            <Card className="text-center bg-green-50">
                <AwardIcon className="w-12 h-12 mx-auto text-truvo-green mb-2"/>
                <h3 className="text-xl font-bold text-green-800">Congratulations! You are DEBT-FREE!</h3>
                <p className="text-green-700">You've completed your plan. A new financial chapter begins now.</p>
            </Card>
        );
    }
    
    return (
        <div className="space-y-4">
            <Card>
                <h3 className="font-bold text-lg">Your Freedom Roadmap</h3>
                <p className="text-sm text-medium-text mb-3">Follow these steps to stay on track.</p>
                <div className="grid grid-cols-2 gap-2 mt-3">
                     <Button onClick={onAccelerate} variant="ghost" className="!bg-yellow-100 !text-yellow-800"><RocketIcon className="w-4 h-4 mr-1"/>Accelerate</Button>
                     <Button onClick={handleMarkComplete}><CheckIcon className="w-4 h-4 mr-1"/>Next Month</Button>
                </div>
                 <div className="flex gap-2 mt-3 border-t pt-3">
                     <Button variant="ghost" className="w-full !justify-start text-sm"><DownloadIcon className="w-4 h-4 mr-2"/>Export as PDF</Button>
                     <Button variant="ghost" className="w-full !justify-start text-sm"><FileTextIcon className="w-4 h-4 mr-2"/>Export as Screenshot</Button>
                </div>
            </Card>
            
            <div className="relative pl-6">
                <div className="absolute top-0 bottom-0 left-2 w-0.5 bg-gray-200"></div>
                {plan.monthlyBreakdown.map((month, index) => {
                    const isCompleted = index < currentMonth; const isCurrent = index === currentMonth;
                    const milestone = milestonesByMonth[index + 1];
                    return (
                        <React.Fragment key={index}>
                            {milestone && (
                                <div className="relative mb-6">
                                    <div className="absolute -left-[29px] top-1 w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center ring-4 ring-yellow-100">
                                        <AwardIcon className="w-3 h-3 text-white" />
                                    </div>
                                    <Card className="border-2 border-yellow-400 bg-yellow-50">
                                        <p className="font-bold text-yellow-800">Milestone: {milestone.name}</p>
                                        <p className="text-sm text-yellow-700">{milestone.description}</p>
                                    </Card>
                                </div>
                            )}
                            <div className="relative mb-6" ref={isCurrent ? currentMonthRef : null}>
                                <div className={`absolute -left-[29px] top-1 w-5 h-5 rounded-full flex items-center justify-center ${isCurrent ? 'bg-brand-primary ring-4 ring-blue-100' : isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}>
                                    {isCompleted && <CheckIcon className="w-3 h-3 text-white"/>}
                                </div>
                                <Card className={`transition-all duration-300 ${isCurrent ? 'border-2 border-brand-primary' : ''}`}>
                                    <p className={`font-bold ${isCurrent ? 'text-brand-primary' : ''}`}>{format(new Date(month.year, month.month -1), 'MMMM yyyy')}</p>
                                    <div className="grid grid-cols-2 text-center my-2">
                                        <div><p className="text-xs">Payment</p><p className="font-semibold">₹{month.totalPayment.toLocaleString()}</p></div>
                                        <div><p className="text-xs">End Balance</p><p className="font-semibold">₹{month.totalRemainingBalance.toLocaleString()}</p></div>
                                    </div>
                                    {month.monthlyFocus && <p className="text-xs text-center p-2 bg-blue-50 rounded-md font-semibold text-blue-800">Focus: {month.monthlyFocus}</p>}
                                </Card>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
};

const ToolsTab: React.FC = () => {
    const tools = [
        { title: "Snowball vs. Avalanche Simulator", icon: CompareIcon, description: "Visually compare two popular debt payoff strategies to see which saves you more." },
        { title: "Loan Consolidation Calculator", icon: WalletIcon, description: "Check if consolidating your debts into a single loan could lower your payments and interest." },
        { title: "Extra Payment Calculator", icon: RocketIcon, description: "See how much faster you can become debt-free by adding extra to your monthly payments." },
        { title: "Debt-to-Income Ratio Calculator", icon: PieChartIcon, description: "Understand a key metric lenders use to assess your financial health." },
    ];
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tools.map(tool => (
                <Card key={tool.title} className="hover:shadow-md cursor-pointer hover:-translate-y-1">
                    <div className="flex flex-col items-center text-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-2"><tool.icon className="w-8 h-8 text-brand-secondary"/></div>
                        <h3 className="font-bold text-dark-text">{tool.title}</h3>
                        <p className="text-sm text-medium-text mt-1">{tool.description}</p>
                    </div>
                </Card>
            ))}
        </div>
    );
};

const LearningsTab: React.FC = () => {
    const modules = [
        { title: "How to Negotiate Interest Rates with Banks", icon: MessageCircleIcon, description: "Learn scripts and strategies to potentially lower the APR on your credit cards and loans." },
        { title: "Understanding Your Credit Score", icon: ChartIcon, description: "Deep dive into how your credit score is calculated and how debt impacts it." },
        { title: "5 Side Hustles to Boost Your Income", icon: TrendingUpIcon, description: "Explore practical ways to earn extra money that you can use to accelerate your debt payoff." },
        { title: "Good Debt vs. Bad Debt", icon: AwardIcon, description: "Not all debt is created equal. Learn to distinguish between debt that builds assets and debt that drains wealth." },
    ];
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modules.map(mod => (
                <Card key={mod.title} className="hover:shadow-md cursor-pointer hover:-translate-y-1">
                     <div className="flex flex-col items-center text-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-2"><mod.icon className="w-8 h-8 text-brand-secondary"/></div>
                        <h3 className="font-bold text-dark-text">{mod.title}</h3>
                        <p className="text-sm text-medium-text mt-1">{mod.description}</p>
                    </div>
                </Card>
            ))}
        </div>
    );
};
// #endregion

// #region Main Component
const DebtFreedomDashboard: React.FC<{
    plan: DebtFreedomPlan; userData: UserData; onUpdateUserData: (updates: Partial<UserData>) => void; onOpenAccelerator: (payload: { amount: number }) => void;
}> = ({ plan, userData, onUpdateUserData, onOpenAccelerator }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <DashboardTab plan={plan} userData={userData} onAccelerate={() => onOpenAccelerator({ amount: Math.round((userData.monthlyIncome - userData.monthlyExpenses) * 0.1 / 1000) * 1000 })}/>;
            case 'roadmap': return <RoadmapTab plan={plan} userData={userData} onUpdateUserData={onUpdateUserData} onAccelerate={() => onOpenAccelerator({ amount: Math.round((userData.monthlyIncome - userData.monthlyExpenses) * 0.1 / 1000) * 1000 })} />;
            case 'tools': return <ToolsTab />;
            case 'learnings': return <LearningsTab />;
            default: return null;
        }
    };

    return (
        <div className="space-y-4 pb-48">
            <div className="text-center">
                <h1 className="text-3xl font-extrabold text-dark-text">Debt Freedom Command Center</h1>
                <p className="text-md text-medium-text mt-1">Your central hub for eliminating debt.</p>
            </div>
            <div className="sticky top-[88px] bg-light-bg/80 backdrop-blur-sm z-10 py-2 -mx-4 px-4 border-b border-gray-200">
                <div className="flex bg-gray-200 rounded-xl p-1">
                    <TabButton label="Dashboard" icon={HomeIcon} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                    <TabButton label="Roadmap" icon={FlagIcon} active={activeTab === 'roadmap'} onClick={() => setActiveTab('roadmap')} />
                    <TabButton label="Tools" icon={CalculatorIcon} active={activeTab === 'tools'} onClick={() => setActiveTab('tools')} />
                    <TabButton label="Learnings" icon={BookOpenIcon} active={activeTab === 'learnings'} onClick={() => setActiveTab('learnings')} />
                </div>
            </div>
            <div key={activeTab} className="animate-fadeInUp">{renderContent()}</div>
        </div>
    );
};

const DebtFreedom: React.FC<{
    userData: UserData; onUpdateUserData: (updates: Partial<UserData>) => void;
}> = ({ userData, onUpdateUserData }) => {
    const [view, setView] = useState<'intro' | 'setup' | 'dashboard'>(() => userData.debtFreedomPlan ? 'dashboard' : 'intro');
    const [isLoading, setIsLoading] = useState(false);
    const [acceleratorOpen, setAcceleratorOpen] = useState(false);
    const [acceleratorAmount, setAcceleratorAmount] = useState(0);

    const handlePlanGenerated = (plan: DebtFreedomPlan) => {
        onUpdateUserData({ debtFreedomPlan: plan, initialTotalDebt: userData.totalDebt });
        setView('dashboard');
    };
    
    const handleOpenAccelerator = (payload: { amount: number }) => {
        setAcceleratorAmount(payload.amount); setAcceleratorOpen(true);
    };

    if (isLoading) {
        return (
             <div className="flex flex-col items-center justify-center h-full min-h-[70vh] text-center p-4">
                <div className="relative w-24 h-24">
                    <div className="absolute inset-0 bg-gradient-to-br from-truvo-green to-truvo-blue rounded-full animate-spin opacity-70"></div>
                    <div className="absolute inset-2 bg-light-bg rounded-full flex items-center justify-center"><SparklesIcon className="w-10 h-10 text-brand-primary animate-pulse"/></div>
                </div>
                <p className="font-bold text-dark-text mt-6 text-xl">Crafting Your Freedom Blueprint...</p>
                <p className="text-medium-text mt-1">Our AI is running thousands of simulations to find your fastest path out of debt.</p>
            </div>
        );
    }
    
    const renderContent = () => {
        switch (view) {
            case 'intro': return <IntroView onNext={() => setView('setup')} />;
            case 'setup': return <SetupView userData={userData} onUpdateUserData={onUpdateUserData} onPlanGenerated={handlePlanGenerated} setIsLoading={setIsLoading} />;
            case 'dashboard':
                if (userData.debtFreedomPlan) {
                    return <DebtFreedomDashboard plan={userData.debtFreedomPlan} userData={userData} onUpdateUserData={onUpdateUserData} onOpenAccelerator={handleOpenAccelerator}/>;
                }
                setView('intro'); return null;
        }
    };

    return (
        <div className="animate-fadeIn">
            {userData.debtFreedomPlan && (
                <FreedomAcceleratorModal 
                    isOpen={acceleratorOpen} onClose={() => setAcceleratorOpen(false)} userData={userData} plan={userData.debtFreedomPlan}
                    onConfirm={(msg) => { alert(msg); setAcceleratorOpen(false); }} initialAmount={acceleratorAmount}
                />
            )}
            {renderContent()}
            {view === 'dashboard' && userData.debtFreedomPlan && (
                <div className="fixed bottom-20 left-0 right-0 z-30 px-2 sm:px-4">
                    <DebtAIChat plan={userData.debtFreedomPlan} userData={userData} onAction={(type, payload) => {
                        if (type === 'ACCELERATE') handleOpenAccelerator(payload);
                    }} />
                </div>
            )}
        </div>
    );
};

export default DebtFreedom;
