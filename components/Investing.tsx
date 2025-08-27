

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserData, ETF, MutualFund, RiskProfile, InvestmentPlan } from '../types';
import { Card, Button, Input, Select, ProgressBar, Modal } from './common/UI';
import { 
    BookmarkIcon, SearchIcon, CalculatorIcon, BookOpenIcon, PieChartIcon, 
    SparklesIcon, XIcon, PlusCircleIcon, TrendingUpIcon, TargetIcon, DownloadIcon
} from './common/Icons';
import { generateWatchlistAnalysis, WatchlistAnalysis, findInvestmentPath } from '../services/geminiService';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler } from 'chart.js';
import LearningCenter from './LearningCenter';
import { ALL_ETFS, ALL_MFS } from '../data/investments';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler);

type ActiveTab = 'watchlist' | 'explore' | 'tools' | 'learnings';

const Investing: React.FC<{ userData: UserData, onUpdateUserData: (updates: Partial<UserData>) => void }> = ({ userData, onUpdateUserData }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('watchlist');
    
    const renderContent = () => {
        switch(activeTab) {
            case 'watchlist': return <WatchlistTab userData={userData} />;
            case 'explore': return <ExploreTab userData={userData} onUpdateUserData={onUpdateUserData} />;
            case 'tools': return <ToolsTab userData={userData} />;
            case 'learnings': return <LearningsTab userData={userData} onUpdateUserData={onUpdateUserData} />;
            default: return null;
        }
    }

    return (
        <div className="animate-fadeIn space-y-4 pb-24">
            <div className="text-center">
                <h1 className="text-3xl font-extrabold text-dark-text">Investment Hub</h1>
                <p className="text-md text-medium-text mt-1">Your command center for wealth creation.</p>
            </div>

            <div className="sticky top-[88px] bg-light-bg/80 backdrop-blur-sm z-10 py-2 -mx-4 px-4 border-b border-gray-200">
                <div className="flex bg-gray-200 rounded-xl p-1">
                    <TabButton label="Watchlist" icon={BookmarkIcon} active={activeTab === 'watchlist'} onClick={() => setActiveTab('watchlist')} />
                    <TabButton label="Explore" icon={SearchIcon} active={activeTab === 'explore'} onClick={() => setActiveTab('explore')} />
                    <TabButton label="Tools" icon={CalculatorIcon} active={activeTab === 'tools'} onClick={() => setActiveTab('tools')} />
                    <TabButton label="Learnings" icon={BookOpenIcon} active={activeTab === 'learnings'} onClick={() => setActiveTab('learnings')} />
                </div>
            </div>
            
            <div key={activeTab} className="animate-fadeInUp">
                {renderContent()}
            </div>
        </div>
    );
};

// #region Tab Components
const WatchlistTab: React.FC<{ userData: UserData }> = ({ userData }) => {
    const watchlist = userData.watchlist || [];
    const allFunds = [...ALL_ETFS, ...ALL_MFS];
    const watchlistedFunds = allFunds.filter(f => watchlist.includes(f.id));

    return (
        <div className="space-y-4">
            <Card>
                <h3 className="font-bold text-lg mb-3 flex items-center"><BookmarkIcon className="w-5 h-5 mr-2" />Your Watchlist</h3>
                {watchlistedFunds.length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {watchlistedFunds.map(fund => (
                            <div key={fund.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="font-semibold text-sm text-dark-text">{('friendlyName' in fund) ? fund.friendlyName : fund.name}</p>
                                    <p className="text-xs text-light-text">{fund.name}</p>
                                </div>
                                <p className={`font-bold text-sm ${fund.returns1Y > 0 ? 'text-truvo-green' : 'text-red-500'}`}>{fund.returns1Y}% (1Y)</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-center text-medium-text py-4">Add funds from the 'Explore' tab to your watchlist.</p>
                )}
            </Card>

            <WatchlistAllocationChart watchlistedFunds={watchlistedFunds} />
            <AIWatchlistAnalysis watchlistedFunds={watchlistedFunds} />
        </div>
    );
};

const ExploreTab: React.FC<{ userData: UserData, onUpdateUserData: (updates: Partial<UserData>) => void }> = ({ userData, onUpdateUserData }) => {
    const [fundType, setFundType] = useState<'ETF' | 'MF'>('ETF');
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('All');
    const [selectedFund, setSelectedFund] = useState<ETF | MutualFund | null>(null);
    
    const categories = useMemo(() => {
        const allFunds = fundType === 'ETF' ? ALL_ETFS : ALL_MFS;
        const uniqueCategories = [...new Set(allFunds.map(f => f.category))];
        return ['All', ...uniqueCategories];
    }, [fundType]);

    const handleToggleWatchlist = (fundId: string) => {
        const currentWatchlist = userData.watchlist || [];
        const newWatchlist = currentWatchlist.includes(fundId)
            ? currentWatchlist.filter(id => id !== fundId)
            : [...currentWatchlist, fundId];
        onUpdateUserData({ watchlist: newWatchlist });
    };

    const filteredFunds = useMemo(() => {
        const funds = fundType === 'ETF' ? ALL_ETFS : ALL_MFS;
        return funds.filter(fund => 
            (fund.name.toLowerCase().includes(searchTerm.toLowerCase()) || ('friendlyName' in fund ? fund.friendlyName.toLowerCase().includes(searchTerm.toLowerCase()) : false)) &&
            (categoryFilter === 'All' || fund.category === categoryFilter)
        );
    }, [fundType, searchTerm, categoryFilter]);
    
    return (
        <div className="space-y-4">
            <FundDetailModal fund={selectedFund} onClose={() => setSelectedFund(null)} />
            
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button onClick={() => setFundType('ETF')} className={`flex-1 p-2 text-sm font-semibold rounded-md transition-colors ${fundType === 'ETF' ? 'bg-white shadow' : 'text-gray-600'}`}>ETFs ({ALL_ETFS.length})</button>
                <button onClick={() => setFundType('MF')} className={`flex-1 p-2 text-sm font-semibold rounded-md transition-colors ${fundType === 'MF' ? 'bg-white shadow' : 'text-gray-600'}`}>Mutual Funds ({ALL_MFS.length})</button>
            </div>
            <Input icon={<SearchIcon className="w-4 h-4 text-gray-400"/>} label="" id="search" placeholder={`Search ${fundType}s...`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
                {categories.map(cat => <Button key={cat} size="sm" variant={categoryFilter === cat ? 'primary' : 'ghost'} onClick={() => setCategoryFilter(cat)} className="flex-shrink-0">{cat}</Button>)}
            </div>
            <div className="space-y-3">
                {filteredFunds.map(fund => <FundCard key={fund.id} fund={fund} onDetailsClick={() => setSelectedFund(fund)} onWatchlistToggle={handleToggleWatchlist} isWatchlisted={userData.watchlist?.includes(fund.id) || false}/>)}
            </div>
        </div>
    );
};

const ToolsTab: React.FC<{ userData: UserData }> = ({ userData }) => {
    const [activeTool, setActiveTool] = useState<{ title: string, component: React.FC } | null>(null);
    const [filter, setFilter] = useState('All');

    const tools = [
        { id: 'sip', title: 'SIP Calculator', description: 'Estimate returns on systematic investment plans.', icon: CalculatorIcon, category: 'Returns', component: SipCalculator },
        { id: 'lumpsum', title: 'Lumpsum Calculator', description: 'Check the future value of a one-time investment.', icon: CalculatorIcon, category: 'Returns', component: LumpsumCalculator },
        { id: 'cagr', title: 'CAGR Calculator', description: 'Measure the compounded growth of any investment.', icon: TrendingUpIcon, category: 'Returns', component: SipCalculator }, // Placeholder
        { id: 'tax', title: 'Capital Gains Tax Calculator', description: 'Calculate tax liability on your investment profits.', icon: PieChartIcon, category: 'Tax', component: SipCalculator }, // Placeholder
        { id: 'retirement', title: 'Retirement Corpus Calculator', description: 'Project how much you need for a worry-free retirement.', icon: TargetIcon, category: 'Planning', component: SipCalculator }, // Placeholder
        { id: 'goal', title: 'Financial Goal Calculator', description: 'Find out the SIP needed to reach your financial goals.', icon: TargetIcon, category: 'Planning', component: SipCalculator }, // Placeholder
    ];
    
    const categories = ['All', 'Returns', 'Tax', 'Planning'];

    const filteredTools = filter === 'All' ? tools : tools.filter(t => t.category === filter);

    return (
        <div className="space-y-4">
            <Modal isOpen={!!activeTool} onClose={() => setActiveTool(null)} title={activeTool?.title || 'Calculator'} size="lg">
                {activeTool && <activeTool.component />}
            </Modal>
            
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
                {categories.map(cat => <Button key={cat} size="sm" variant={filter === cat ? 'primary' : 'ghost'} onClick={() => setFilter(cat)} className="flex-shrink-0">{cat}</Button>)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTools.map((tool) => (
                    <ToolCard 
                        key={tool.id} 
                        title={tool.title} 
                        icon={tool.icon} 
                        description={tool.description} 
                        onClick={() => setActiveTool({ title: tool.title, component: tool.component })}
                    />
                ))}
            </div>
        </div>
    );
};

const LearningsTab: React.FC<{ userData: UserData, onUpdateUserData: (updates: Partial<UserData>) => void }> = ({ userData, onUpdateUserData }) => {
    return <LearningCenter userData={userData} onUpdateUserData={onUpdateUserData} />;
};
// #endregion

// #region Reusable UI & Logic Components
const TabButton: React.FC<{ label: string, icon: React.FC<{className?:string}>, active: boolean, onClick: () => void }> = ({ label, icon: Icon, active, onClick }) => (
    <button onClick={onClick} className={`flex-1 text-center px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${active ? 'bg-white shadow text-brand-primary' : 'text-medium-text'}`}>
        <Icon className="w-4 h-4" />
        {label}
    </button>
);

const FundCard: React.FC<{ fund: ETF | MutualFund; onDetailsClick: () => void; onWatchlistToggle: (id: string) => void; isWatchlisted: boolean; }> = ({ fund, onDetailsClick, onWatchlistToggle, isWatchlisted }) => {
    const isEtf = 'friendlyName' in fund;
    const riskColor = fund.riskLevel === 'Low' ? 'text-green-600 bg-green-100' : fund.riskLevel === 'Medium' ? 'text-yellow-600 bg-yellow-100' : 'text-red-600 bg-red-100';
    
    return (
        <Card className="p-4 transition-all hover:shadow-md hover:border-gray-300 border border-transparent">
            <div>
                <h3 className="font-bold text-dark-text pr-4">{isEtf ? fund.friendlyName : fund.name}</h3>
                <p className="text-xs text-light-text">{fund.name}</p>
                <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-semibold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">{fund.companyProfile}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${riskColor}`}>{fund.riskLevel} Risk</span>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center my-4 border-y py-3 border-gray-100">
                <div><p className="text-xs text-medium-text">1Y Return</p><p className="font-bold text-sm text-truvo-green">{fund.returns1Y}%</p></div>
                <div><p className="text-xs text-medium-text">5Y Return</p><p className="font-bold text-sm text-dark-text">{fund.returns5Y}%</p></div>
                <div><p className="text-xs text-medium-text">10Y Return</p><p className="font-bold text-sm text-dark-text">{fund.returns10Y ? `${fund.returns10Y}%` : 'N/A'}</p></div>
            </div>
            <div className="flex justify-between items-center gap-2">
                 <Button size="sm" variant={isWatchlisted ? 'primary' : 'ghost'} className="w-full" onClick={() => onWatchlistToggle(fund.id)}>
                    <BookmarkIcon className="w-4 h-4 mr-1.5" fill={isWatchlisted ? 'currentColor' : 'none'} /> 
                    {isWatchlisted ? 'Saved' : 'Save to Watchlist'}
                </Button>
                <Button size="sm" variant='ghost' className="w-full" onClick={onDetailsClick}>Details</Button>
            </div>
        </Card>
    );
};

const FundDetailModal: React.FC<{ fund: ETF | MutualFund | null; onClose: () => void; }> = ({ fund, onClose }) => {
    if (!fund) return null;
    const isEtf = 'friendlyName' in fund;
    
    return (
        <Modal isOpen={!!fund} onClose={onClose} title={isEtf ? fund.friendlyName : fund.name} size="lg">
            <div className='space-y-4'>
                <p className='text-sm text-medium-text'>{fund.description}</p>
                <div>
                    <h4 className='font-bold text-dark-text mb-2'>Top Holdings</h4>
                    <div className='space-y-1'>
                        {fund.holdings.map(h => (
                            <div key={h.name} className='flex justify-between text-sm p-2 bg-gray-50 rounded-md'>
                                <span className='text-medium-text'>{h.name}</span>
                                <span className='font-semibold text-dark-text'>{h.percentage}%</span>
                            </div>
                        ))}
                    </div>
                </div>
                 <Button className='w-full' onClick={() => window.open(fund.deepLink, '_blank', 'noopener,noreferrer')}>Invest Now on Groww</Button>
            </div>
        </Modal>
    );
};


const WatchlistAllocationChart: React.FC<{ watchlistedFunds: (ETF | MutualFund)[] }> = ({ watchlistedFunds }) => {
    const pieData = useMemo(() => {
        if (watchlistedFunds.length === 0) return null;
        
        const categoryCounts = watchlistedFunds.reduce((acc, fund) => {
            const category = fund.category;
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const labels = Object.keys(categoryCounts);
        const data = Object.values(categoryCounts);

        return {
            labels,
            datasets: [{
                data,
                backgroundColor: ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292', '#BA68C8', '#7986CB'],
                borderColor: '#F7F9FC', borderWidth: 2,
            }]
        };
    }, [watchlistedFunds]);

    return (
        <Card>
            <h3 className="font-bold text-lg mb-2 flex items-center"><PieChartIcon className="w-5 h-5 mr-2" />Watchlist Allocation</h3>
            {pieData ? (
                <div className="h-48"><Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }}/></div>
            ) : (
                <div className="text-center py-6 text-medium-text">
                    <p>Add funds to your watchlist to see a visual breakdown of your potential portfolio.</p>
                </div>
            )}
        </Card>
    );
};

const AIWatchlistAnalysis: React.FC<{ watchlistedFunds: (ETF | MutualFund)[] }> = ({ watchlistedFunds }) => {
    const [analysis, setAnalysis] = useState<WatchlistAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleAnalyze = async () => {
        setIsLoading(true);
        setAnalysis(null);
        const result = await generateWatchlistAnalysis(watchlistedFunds);
        setAnalysis(result);
        setIsLoading(false);
    };

    return (
        <Card>
            <h3 className="font-bold text-lg mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2" />Personalized AI Analysis</h3>
            {!analysis && !isLoading && (
                 <Button className="w-full" onClick={handleAnalyze} disabled={watchlistedFunds.length === 0}>
                    Analyze My Watchlist
                </Button>
            )}
            {isLoading && (
                 <div className="flex items-center justify-center h-24">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
                 </div>
            )}
            {analysis && (
                <div className="space-y-3 animate-fadeIn">
                    <p className="text-sm text-medium-text p-2 bg-blue-50 rounded-lg italic">"{analysis.summary}"</p>
                    <div>
                        <h4 className="font-semibold text-sm mb-1">Suggested Allocation:</h4>
                        <div className="space-y-1">
                        {analysis.suggestedAllocation.map(alloc => (
                            <div key={alloc.category}>
                                <div className="flex justify-between text-xs font-semibold mb-0.5">
                                    <span>{alloc.category}</span>
                                    <span>{alloc.percentage}%</span>
                                </div>
                                <ProgressBar progress={alloc.percentage} className="h-1.5" />
                            </div>
                        ))}
                        </div>
                    </div>
                    <p className="text-xs text-medium-text p-2 bg-gray-100 rounded-lg"><span className="font-bold">Rationale:</span> {analysis.rationale}</p>
                </div>
            )}
        </Card>
    );
};

const ToolCard: React.FC<{title: string, icon: React.FC<{className?:string}>, description:string, onClick?: () => void}> = ({ title, icon: Icon, description, onClick }) => (
    <Card className='cursor-pointer hover:shadow-md hover:-translate-y-1 flex flex-col' onClick={onClick}>
        <div className="flex items-center gap-3">
            <Icon className='w-8 h-8 text-brand-primary flex-shrink-0'/>
            <h3 className="font-bold text-lg">{title}</h3>
        </div>
        <p className="text-sm text-medium-text mt-2 flex-grow">{description}</p>
    </Card>
);

const LumpsumCalculator: React.FC = () => {
    const [principal, setPrincipal] = useState(100000);
    const [rate, setRate] = useState(12);
    const [years, setYears] = useState(10);

    const { futureValue, totalInvestment, wealthGained, chartData } = useMemo(() => {
        const p = principal;
        const r = rate / 100;
        const t = years;
        
        const finalValue = p * Math.pow((1 + r), t);
        const investment = p;
        const gain = finalValue - investment;

        const labels = Array.from({ length: t + 1 }, (_, i) => `Year ${i}`);
        const data = Array.from({ length: t + 1 }, (_, i) => p * Math.pow((1 + r), i));

        return {
            futureValue: finalValue,
            totalInvestment: investment,
            wealthGained: gain,
            chartData: {
                labels,
                datasets: [
                    {
                        label: 'Investment Value',
                        data,
                        borderColor: '#3BB273',
                        backgroundColor: 'rgba(59, 178, 115, 0.2)',
                        fill: true,
                        tension: 0.1,
                    },
                ],
            },
        };
    }, [principal, rate, years]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <Input label={`Principal Amount (₹${principal.toLocaleString('en-IN')})`} type="range" min="1000" max="10000000" step="1000" value={principal} onChange={e => setPrincipal(Number(e.target.value))} />
                <Input label={`Expected Return Rate (${rate}% p.a.)`} type="range" min="1" max="30" value={rate} onChange={e => setRate(Number(e.target.value))} />
                <Input label={`Time Period (${years} years)`} type="range" min="1" max="40" value={years} onChange={e => setYears(Number(e.target.value))} />
            </div>
            <div className="space-y-4">
                <Card>
                    <p className="text-sm text-medium-text">Future Value</p>
                    <p className="text-3xl font-bold text-brand-primary">₹{futureValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                    <div className="mt-2 text-xs flex justify-between">
                        <span>Invested: ₹{totalInvestment.toLocaleString('en-IN')}</span>
                        <span className="font-semibold text-truvo-green">Gains: ₹{wealthGained.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                </Card>
                <div className="h-40">
                    <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
                 <Button variant="ghost" className="w-full !justify-start text-sm"><DownloadIcon className="w-4 h-4 mr-2"/>Export as PDF</Button>
            </div>
        </div>
    );
};

const SipCalculator: React.FC = () => {
    const [amount, setAmount] = useState(10000);
    const [rate, setRate] = useState(12);
    const [years, setYears] = useState(10);

    const { futureValue, invested, wealthGained, chartData } = useMemo(() => {
        const i = rate / 100 / 12;
        const n = years * 12;
        const fv = amount * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
        const inv = amount * n;
        const gain = fv - inv;

        const labels = Array.from({ length: years + 1 }, (_, i) => `Year ${i}`);
        const futureValueData = labels.map((_, i) => {
            const currentN = i * 12;
            return amount * ((Math.pow(1 + i, currentN) - 1) / i) * (1 + i);
        });
        const investedData = labels.map((_, i) => amount * i * 12);
        
        return {
            futureValue: fv,
            invested: inv,
            wealthGained: gain,
            chartData: {
                labels,
                datasets: [
                    {
                        label: 'Future Value',
                        data: futureValueData,
                        borderColor: '#3BB273',
                        backgroundColor: 'rgba(59, 178, 115, 0.2)',
                        fill: true,
                        tension: 0.1
                    },
                    {
                        label: 'Invested Amount',
                        data: investedData,
                        borderColor: '#A0AEC0',
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.1
                    },
                ]
            }
        };
    }, [amount, rate, years]);
    
    return (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <Input label={`Monthly Investment (₹${amount.toLocaleString('en-IN')})`} type="range" min="500" max="100000" step="500" value={amount} onChange={e => setAmount(Number(e.target.value))} />
                <Input label={`Expected Return (${rate}% p.a.)`} type="range" min="1" max="30" value={rate} onChange={e => setRate(Number(e.target.value))} />
                <Input label={`Time Period (${years} years)`} type="range" min="1" max="40" value={years} onChange={e => setYears(Number(e.target.value))} />
            </div>
             <div className="space-y-4">
                <Card>
                    <p className="text-sm text-medium-text">Future Value</p>
                    <p className="text-3xl font-bold text-brand-primary">₹{futureValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                     <div className="mt-2 text-xs flex justify-between">
                        <span>Invested: ₹{invested.toLocaleString('en-IN')}</span>
                        <span className="font-semibold text-truvo-green">Gains: ₹{wealthGained.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                </Card>
                 <div className="h-40">
                    <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
                 <Button variant="ghost" className="w-full !justify-start text-sm"><DownloadIcon className="w-4 h-4 mr-2"/>Export as PDF</Button>
            </div>
        </div>
    );
};

const RiskProfileQuiz: React.FC<{userData: UserData}> = ({userData}) => {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Partial<RiskProfile>>({});
    const [plan, setPlan] = useState<InvestmentPlan|null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const questions = [
        { key: 'age', q: "What is your age?", options: ["Under 25", "25-35", "36-50", "50+"], values:[22, 30, 43, 55] },
        { key: 'duration', q: "For how long do you plan to invest?", options: ["1-3 years", "3-7 years", "7+ years"] },
        { key: 'comfort', q: "If your portfolio dropped 20% in a month, what would you do?", options: ["Sell everything", "Sell some", "Hold", "Buy more"], values: ['Low', 'Medium', 'High', 'High'] },
        { key: 'goalType', q: "What is your primary goal?", options: ["Retirement", "Wealth Growth", "Education", "Other"] },
    ];
    
    const handleAnswer = (option: string, value: any) => {
        const newAnswers = {...answers, [questions[step].key]: value || option};
        setAnswers(newAnswers);
        if(step < questions.length - 1) {
            setStep(s => s+1);
        } else {
            handleSubmit(newAnswers as RiskProfile);
        }
    }
    
    const handleSubmit = async (finalAnswers: RiskProfile) => {
        setIsLoading(true);
        const result = await findInvestmentPath(finalAnswers, userData.monthlyIncome);
        setPlan(result);
        setIsLoading(false);
    }
    
    if(isLoading) return <div className="flex justify-center items-center h-48"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div></div>
    if(plan) return <InvestmentPlanResult plan={plan} />;

    const currentQ = questions[step];
    return (
        <div>
            <ProgressBar progress={(step+1)/questions.length * 100} className="mb-4" />
            <h3 className="font-bold text-lg mb-4">{currentQ.q}</h3>
            <div className="space-y-2">
                {currentQ.options.map((opt, i) => (
                    <Button key={opt} variant="ghost" className="!justify-start p-3 text-left h-auto border w-full" onClick={() => handleAnswer(opt, currentQ.values ? currentQ.values[i] : null)}>
                        {opt}
                    </Button>
                ))}
            </div>
        </div>
    );
};

const InvestmentPlanResult: React.FC<{plan: InvestmentPlan}> = ({plan}) => {
    return (
        <div className="space-y-3">
            <h3 className="text-xl font-bold text-center">Your Personalized Plan: <span className="text-brand-primary">{plan.riskProfileSummary}</span></h3>
            <p className="text-sm text-medium-text text-center">{plan.rationale}</p>
            <Card>
                <h4 className="font-bold mb-2">Suggested Monthly SIP: ₹{plan.suggestedSip.toLocaleString('en-IN')}</h4>
                <div className="grid grid-cols-3 text-center">
                    <div><p className="text-xs text-red-500">Worst Case</p><p className="font-semibold">₹{(plan.projections.worst/100000).toFixed(1)}L</p></div>
                    <div><p className="text-xs text-medium-text">Average</p><p className="font-semibold">₹{(plan.projections.average/100000).toFixed(1)}L</p></div>
                    <div><p className="text-xs text-green-500">Best Case</p><p className="font-semibold">₹{(plan.projections.best/100000).toFixed(1)}L</p></div>
                </div>
            </Card>
            <Card>
                <h4 className="font-bold mb-2">ETF Allocation</h4>
                {plan.etfAllocations.map(alloc => {
                    const etf = ALL_ETFS.find(e => e.id === alloc.etfId);
                    if(!etf) return null;
                    return <div key={alloc.etfId} className="flex justify-between items-center mb-1"><p>{etf.friendlyName} ({etf.name})</p><p className="font-bold">{alloc.percentage}%</p></div>
                })}
            </Card>
        </div>
    );
}

// #endregion

export default Investing;
