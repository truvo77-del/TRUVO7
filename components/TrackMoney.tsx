
import React, { useState, useMemo, useEffect } from 'react';
import { UserData, Transaction, OptimizationPlanStep } from '../types';
import { Card, Button, Input } from './common/UI';
import { ICON_MAP, AnimatedEqualizerIcon, BrainCircuitIcon, RocketIcon, ShoppingBagIcon } from './common/Icons';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import { isSameMonth } from 'date-fns/isSameMonth';
import { addMonths } from 'date-fns/addMonths';
import { Line, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, ArcElement
} from 'chart.js';
import { generateFinancialReport, FinancialReport, generateOptimizationPlan } from '../services/geminiService';

// Registering all necessary Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, ArcElement);

interface TrackMoneyProps {
  userData: UserData;
  onAddTransaction: (transaction: Transaction) => void;
  onUpdateUserData: (updates: Partial<UserData>) => void;
  setActiveView: (view: string) => void;
}

const motivationalQuotes = [
  "A budget is telling your money where to go, instead of wondering where it went.",
  "The secret to getting ahead is getting started.",
  "Don't save what is left after spending; spend what is left after saving.",
  "Financial peace isn't the acquisition of stuff. It's learning to live on less than you make.",
];

// Chart options
const barAndLineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        title: { display: false },
        tooltip: {
            callbacks: {
                label: function(context: any) {
                    let label = context.dataset.label || '';
                    if (label) { label += ': '; }
                    if (context.parsed.y !== null) {
                        label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed.y);
                    }
                    return label;
                }
            }
        }
    },
    scales: {
        y: { grid: { }, ticks: { callback: (value: any) => `₹${Number(value) / 1000}k` } },
        x: { grid: { display: false } },
    },
    interaction: { intersect: false, mode: 'index' as const },
};

const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { position: 'bottom' as const, labels: { boxWidth: 12, padding: 15, font: { size: 10 } } },
        tooltip: {
            callbacks: {
                label: function(context: any) {
                    let label = context.label || '';
                    if (label) { label += ': '; }
                    if (context.parsed !== null) {
                        const total = context.chart.data.datasets[0].data.reduce((acc: number, val: number) => acc + val, 0);
                        const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                        label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed) + ` (${percentage}%)`;
                    }
                    return label;
                }
            }
        }
    }
};


// Main Component
const TrackMoney: React.FC<TrackMoneyProps> = ({ userData, onAddTransaction, onUpdateUserData, setActiveView }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeChart, setActiveChart] = useState<'bar' | 'flow' | 'pie'>('bar');
    const [report, setReport] = useState<FinancialReport | null>(null);
    const [isReportLoading, setIsReportLoading] = useState(false);
    const [plan, setPlan] = useState<OptimizationPlanStep[] | null>(null);
    const [isPlanLoading, setIsPlanLoading] = useState(true);
    const [quoteIndex, setQuoteIndex] = useState(0);

    useEffect(() => {
        const quoteTimer = setInterval(() => {
            setQuoteIndex(prev => (prev + 1) % motivationalQuotes.length);
        }, 6000); // Change every 6 seconds
        return () => clearInterval(quoteTimer);
    }, []);

    const handleGenerateReport = async () => {
        setIsReportLoading(true);
        setReport(null);
        try {
            const result = await generateFinancialReport(userData);
            setReport(result);
        } catch (e) { console.error(e); } finally {
            setIsReportLoading(false);
        }
    };

    useEffect(() => {
        const fetchPlan = async () => {
            setIsPlanLoading(true);
            try {
                const result = await generateOptimizationPlan(userData);
                setPlan(result);
            } catch (e) { console.error(e); } finally {
                setIsPlanLoading(false);
            }
        };
        fetchPlan();
    }, [userData]);

    const allTransactions = userData.transactions || [];
    const filteredTransactions = useMemo(() => {
        return [...allTransactions]
            .filter(t => searchTerm === '' || t.category.toLowerCase().includes(searchTerm.toLowerCase()) || t.notes?.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
    }, [allTransactions, searchTerm]);

    const { monthlyIncome, essentials, investing, luxury } = useMemo(() => {
        const now = new Date();
        const currentMonthIncome = userData.transactions?.filter(t => isSameMonth(parseISO(t.date), now) && t.type === 'income').reduce((sum, t) => sum + t.amount, 0) || userData.monthlyIncome;
        const relevantExpenses = allTransactions.filter(t => isSameMonth(parseISO(t.date), now) && t.type === 'expense');
        
        const expenseGroups = { essentials: 0, investing: 0, luxury: 0 };
        relevantExpenses.forEach(transaction => {
            const budgetCat = userData.budget?.find(b => b.id === transaction.budgetId);
            if (budgetCat) {
                switch (budgetCat.group) {
                    case 'Essential Budget': expenseGroups.essentials += transaction.amount; break;
                    case 'Asset Budget': expenseGroups.investing += transaction.amount; break;
                    case 'Luxury Budget': expenseGroups.luxury += transaction.amount; break;
                }
            } else {
                 expenseGroups.luxury += transaction.amount;
            }
        });

        return { monthlyIncome: currentMonthIncome, ...expenseGroups };
    }, [allTransactions, userData.budget, userData.monthlyIncome]);
    
    const chartData = useMemo(() => {
        const now = new Date();
        const labels = Array.from({ length: 6 }, (_, i) => format(addMonths(now, i - 5), 'MMM'));
        
        const incomeData = Array(6).fill(0);
        const expenseData = Array(6).fill(0);
        
        allTransactions.forEach(t => {
            const date = parseISO(t.date);
            const monthDiff = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());

            if (monthDiff >= 0 && monthDiff < 6) {
                const index = 5 - monthDiff;
                if (t.type === 'income') incomeData[index] += t.amount;
                else expenseData[index] += t.amount;
            }
        });
        
        const flowData = incomeData.map((income, i) => income - expenseData[i]);
        
        const currentMonthExpenses = allTransactions.filter(t => isSameMonth(parseISO(t.date), now) && t.type === 'expense');
        const expensesByCategory = currentMonthExpenses.reduce((acc, t) => {
            const categoryName = t.category || 'Uncategorized';
            acc[categoryName] = (acc[categoryName] || 0) + t.amount;
            return acc;
        }, {} as { [key: string]: number });

        return {
            bar: { labels, datasets: [ { label: 'Income', data: incomeData, backgroundColor: '#3BB273' }, { label: 'Expenses', data: expenseData, backgroundColor: '#EF4444' } ] },
            flow: { labels, datasets: [{ label: 'Net Cash Flow', data: flowData, borderColor: '#4FC3F7', backgroundColor: 'rgba(79, 195, 247, 0.2)', fill: true, tension: 0.4 }] },
            pie: {
                byGroup: { labels: ['Essential', 'Investing', 'Luxury'], datasets: [{ data: [essentials, investing, luxury], backgroundColor: ['#3BB273', '#4FC3F7', '#FFB74D'], borderColor: '#FFFFFF', borderWidth: 2 }] },
                byCategory: {
                    labels: Object.keys(expensesByCategory),
                    datasets: [{ data: Object.values(expensesByCategory), backgroundColor: ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292', '#BA68C8', '#7986CB', '#4DB6AC', '#FF8A65', '#A1887F', '#90A4AE'], borderColor: '#FFFFFF', borderWidth: 2 }]
                }
            }
        };
    }, [allTransactions, essentials, investing, luxury]);

    return (
        <div className="animate-fadeIn space-y-5 pb-24">
            <div>
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-dark-text">Track Your Money</h1>
                    <AnimatedEqualizerIcon />
                </div>
                <p key={quoteIndex} className="text-medium-text text-sm mt-1 animate-fadeIn h-5">
                    {motivationalQuotes[quoteIndex]}
                </p>
            </div>
            
            <SnapshotCard income={monthlyIncome} essentials={essentials} investing={investing} luxury={luxury} />
            
            <AIReportCard report={report} isLoading={isReportLoading} onGenerate={handleGenerateReport} />

            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-dark-text">6-Month Cash Flow</h2>
                    <div className="flex bg-gray-200 p-1 rounded-lg">
                        <ChartToggleButton label="Bar" active={activeChart === 'bar'} onClick={() => setActiveChart('bar')} />
                        <ChartToggleButton label="Flow" active={activeChart === 'flow'} onClick={() => setActiveChart('flow')} />
                        <ChartToggleButton label="Pie" active={activeChart === 'pie'} onClick={() => setActiveChart('pie')} />
                    </div>
                </div>
                {activeChart === 'pie' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="h-64">
                            <h3 className="text-center font-semibold text-sm text-medium-text mb-2">By Group</h3>
                            <Pie options={pieChartOptions} data={chartData.pie.byGroup} />
                        </div>
                        <div className="h-64">
                            <h3 className="text-center font-semibold text-sm text-medium-text mb-2">By Category</h3>
                            <Pie options={pieChartOptions} data={chartData.pie.byCategory} />
                        </div>
                    </div>
                ) : (
                    <div className="h-64">
                        {activeChart === 'bar' && <Bar options={barAndLineOptions} data={chartData.bar} />}
                        {activeChart === 'flow' && <Line options={barAndLineOptions} data={chartData.flow} />}
                    </div>
                )}
            </Card>

            <Card>
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-lg font-bold text-dark-text">Transaction History</h2>
                </div>
                <Input label="" id="search" name="search" placeholder="Search by category or notes..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto pr-2 mt-2">
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map(t => <TransactionListItem key={t.id} transaction={t} />)
                    ) : (
                        <div className="text-center py-12 text-medium-text"><p className="font-semibold">No transactions found.</p></div>
                    )}
                </div>
            </Card>
            
            <OptimizationPlanCard plan={plan} isLoading={isPlanLoading} setActiveView={setActiveView} />
        </div>
    );
};

// #region Sub-components
const SnapshotCard: React.FC<{ income: number, essentials: number, investing: number, luxury: number }> = ({ income, essentials, investing, luxury }) => {
    const totalExpenses = essentials + investing + luxury;
    return (
        <Card className="!p-4">
            <p className="text-sm text-medium-text">This Month's Snapshot</p>
            <div className="mt-2 grid grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-light-text">Income</p>
                    <p className="text-2xl font-bold text-truvo-green">₹{income.toLocaleString('en-IN')}</p>
                </div>
                <div>
                    <p className="text-xs text-light-text">Expenses</p>
                    <p className="text-2xl font-bold text-red-500">₹{totalExpenses.toLocaleString('en-IN')}</p>
                </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-medium-text">Essential Expenses</span>
                    <span className="font-semibold text-dark-text">₹{essentials.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-medium-text">Investing & Assets</span>
                    <span className="font-semibold text-dark-text">₹{investing.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-medium-text">Luxury & Other</span>
                    <span className="font-semibold text-dark-text">₹{luxury.toLocaleString('en-IN')}</span>
                </div>
            </div>
        </Card>
    )
};

const ChartToggleButton: React.FC<{label:string, active:boolean, onClick:()=>void}> = ({label, active, onClick}) => (
  <button onClick={onClick} className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${active ? 'bg-white shadow text-brand-primary' : 'text-medium-text'}`}>
    {label}
  </button>
);

const AIReportCard: React.FC<{ report: FinancialReport | null, isLoading: boolean, onGenerate: () => void }> = ({ report, isLoading, onGenerate }) => (
    <Card>
        <h2 className="text-lg font-bold text-dark-text mb-2 flex items-center"><BrainCircuitIcon className="w-5 h-5 mr-2 text-brand-primary"/>AI Financial Report</h2>
        {isLoading ? (
            <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
            </div>
        ) : report ? (
            <div className="space-y-2 animate-fadeIn">
                <p className="text-sm text-medium-text italic bg-blue-50 p-2 rounded-lg">"{report.executiveSummary}"</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-medium-text">
                    {report.keyObservations.map((obs, i) => <li key={i}>{obs}</li>)}
                </ul>
                <p className="text-sm font-semibold text-dark-text p-2 bg-green-50 rounded-lg">{report.strategicRecommendation}</p>
            </div>
        ) : (
            <Button onClick={onGenerate} className="w-full">Generate My Report</Button>
        )}
    </Card>
);

const TransactionListItem: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
    const Icon = ICON_MAP[transaction.icon] || ShoppingBagIcon;
    const isIncome = transaction.type === 'income';

    return (
        <div className="flex items-center space-x-3 py-3 card-hover -mx-2 px-2 rounded-lg">
            <div className={`p-3 rounded-full ${isIncome ? 'bg-green-100' : 'bg-gray-100'}`}>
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

const OptimizationPlanCard: React.FC<{ plan: OptimizationPlanStep[] | null, isLoading: boolean, setActiveView: (view: string) => void }> = ({ plan, isLoading, setActiveView }) => (
    <Card>
        <h2 className="text-lg font-bold text-dark-text mb-2 flex items-center"><RocketIcon className="w-5 h-5 mr-2 text-brand-secondary"/>Your Optimization Plan</h2>
        {isLoading ? (
            <p className="text-sm text-medium-text">Generating your action plan...</p>
        ) : plan ? (
            <div className="space-y-3">
                {plan.map((step, i) => {
                    const Icon = ICON_MAP[step.icon] || RocketIcon;
                    return (
                        <div key={i} className="flex items-start gap-3">
                            <Icon className="w-8 h-8 text-brand-primary flex-shrink-0 mt-1" />
                            <div>
                                <p className="text-xs text-medium-text font-semibold">{step.why}</p>
                                <p className="text-sm font-bold text-dark-text">{step.what}</p>
                                <Button size="sm" variant="ghost" className="!p-0 text-brand-primary h-auto mt-1" onClick={() => setActiveView(step.actionView)}>{step.actionText}</Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : (
            <p className="text-sm text-medium-text">Unable to generate a plan. Please try again later.</p>
        )}
    </Card>
);

export default TrackMoney;
