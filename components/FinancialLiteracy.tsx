
import React, { useState, useEffect, useMemo } from 'react';
import { UserData, FinancialLiteracyPlan } from '../types';
import { generateFinancialLiteracyPlan, KingQuizAnswers } from '../services/geminiService';
import { Card, Button, Input, ProgressBar } from './common/UI';
import { 
    CrownIcon, ShieldIcon, RocketIcon, FlagIcon, SparklesIcon, WalletIcon, TrendingUpIcon,
    ICON_MAP
} from './common/Icons';

// #region Main Component
const PersonalFinance: React.FC<{ 
    userData: UserData; onUpdateUserData: (updates: Partial<UserData>) => void; setActiveView: (view: string) => void;
}> = ({ userData, onUpdateUserData, setActiveView }) => {
    const [view, setView] = useState<'intro' | 'quiz' | 'dashboard'>(
        () => userData.financialLiteracyPlan ? 'dashboard' : 'intro'
    );
    const [isLoading, setIsLoading] = useState(false);

    const handleQuizComplete = async (answers: KingQuizAnswers) => {
        setIsLoading(true);
        try {
            const plan = await generateFinancialLiteracyPlan(userData, answers);
            onUpdateUserData({ financialLiteracyPlan: plan });
            setView('dashboard');
        } catch (error) {
            console.error("Failed to generate King Plan:", error);
            // Handle error state if needed
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <LoadingState />;
    }

    switch(view) {
        case 'intro':
            return <KingIntro onStart={() => setView('quiz')} />;
        case 'quiz':
            return <KingQuiz userData={userData} onComplete={handleQuizComplete} />;
        case 'dashboard':
            if (!userData.financialLiteracyPlan) {
                setView('intro');
                return null;
            }
            return <KingDashboard plan={userData.financialLiteracyPlan} userData={userData} setActiveView={setActiveView} />;
        default:
            return <KingIntro onStart={() => setView('quiz')} />;
    }
};
// #endregion

// #region Sub-components
const LoadingState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[70vh] text-center p-4 animate-fadeIn">
        <div className="relative w-24 h-24">
            <div className="absolute inset-0 bg-gradient-to-br from-truvo-green to-truvo-blue rounded-full animate-spin opacity-70"></div>
            <div className="absolute inset-2 bg-light-bg rounded-full flex items-center justify-center">
                <SparklesIcon className="w-10 h-10 text-brand-primary animate-pulse" />
            </div>
        </div>
        <p className="font-bold text-dark-text mt-6 text-xl">Building Your Financial Kingdom...</p>
        <p className="text-medium-text mt-1">Our AI is analyzing your profile to forge your personalized Money King plan.</p>
    </div>
);

const KingIntro: React.FC<{ onStart: () => void }> = ({ onStart }) => (
    <div className="text-center p-4 min-h-[70vh] flex flex-col justify-center items-center animate-fadeInUp">
        <CrownIcon className="w-24 h-24 text-brand-primary animate-glow" />
        <h1 className="text-3xl font-extrabold text-dark-text mt-4">Welcome to Your Money KING</h1>
        <p className="text-lg text-medium-text mt-2 max-w-lg mx-auto">Rule your money, not the other way around. Answer a few questions to generate your hyper-personalized financial plan in under 3 minutes.</p>
        <Button size="lg" className="mt-8" onClick={onStart}>
            Forge My Kingdom
        </Button>
    </div>
);

const KingQuiz: React.FC<{ userData: UserData; onComplete: (answers: KingQuizAnswers) => void; }> = ({ userData, onComplete }) => {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Partial<KingQuizAnswers>>({
        monthlyIncome: userData.monthlyIncome,
        monthlyExpenses: userData.monthlyExpenses,
        totalSavings: userData.totalSavings,
        totalDebt: userData.totalDebt.toString(),
    });

    const questions = [
        { key: 'age', q: "What's your age range?", options: ["18-25", "26-35", "36-50", "50+"], values: [22, 30, 43, 55] },
        { key: 'monthlyIncome', q: "Confirm your monthly net income (₹)", type: 'number' },
        { key: 'monthlyExpenses', q: "Confirm your monthly essential spending (₹)", type: 'number' },
        { key: 'totalSavings', q: "Confirm your total savings & investments (₹)", type: 'number' },
        { key: 'totalDebt', q: "Confirm your total outstanding debt (₹)", type: 'number' },
        { key: 'emergencyFund', q: "Do you have an emergency fund?", options: ["Yes, >6 months", "Yes, 4-6 months", "Yes, 1-3 months", "No"] },
        { key: 'primaryGoal', q: "What is your primary financial goal?", options: ["Become Debt-Free", "Retirement", "Buy a Home", "Build Net Worth"] },
        { key: 'riskAppetite', q: "What's your risk appetite?", options: ["Low", "Medium", "High"] },
        { key: 'dependents', q: "How many dependents do you have?", type: 'number' },
        { key: 'autoTransfers', q: "Will you use auto-transfers for savings/investing?", options: ["Auto", "Manual"] },
    ];
    
    const currentQ = questions[step];

    const handleNext = () => {
        if (step < questions.length - 1) {
            setStep(s => s + 1);
        } else {
            onComplete(answers as KingQuizAnswers);
        }
    };
    
    const handleAnswer = (value: any) => {
        setAnswers(prev => ({ ...prev, [currentQ.key]: value }));
        if(currentQ.options) {
             setTimeout(handleNext, 200);
        }
    };

    return (
        <Card className="p-6 animate-fadeInUp">
            <ProgressBar progress={((step + 1) / questions.length) * 100} className="mb-4" />
            <h2 className="text-lg font-bold text-dark-text text-center mb-4">{currentQ.q}</h2>
            <div className="space-y-3 min-h-[150px]">
                {currentQ.options ? (
                    currentQ.options.map((opt, i) => (
                        <Button key={opt} variant={answers[currentQ.key as keyof typeof answers] === (currentQ.values ? currentQ.values[i] : opt) ? 'primary' : 'ghost'} className="!justify-start p-3 text-left h-auto border w-full" onClick={() => handleAnswer(currentQ.values ? currentQ.values[i] : opt)}>
                            {opt}
                        </Button>
                    ))
                ) : (
                     <div className="flex flex-col items-center">
                        <Input label="" id={currentQ.key} type="number" value={answers[currentQ.key as keyof typeof answers] as number || ''} onChange={(e) => handleAnswer(Number(e.target.value))} />
                        <Button onClick={handleNext} className="mt-4">Confirm</Button>
                    </div>
                )}
            </div>
        </Card>
    );
};

const KingDashboard: React.FC<{ plan: FinancialLiteracyPlan; userData: UserData; setActiveView: (view: string) => void; }> = ({ plan, userData, setActiveView }) => {
    const headlines = [
        plan.headline,
        "Small steps compound into kingdom-level wealth.",
        `Debt down 1% can mean freedom months sooner.`
    ];
    const [headlineIndex, setHeadlineIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setHeadlineIndex(prev => (prev + 1) % headlines.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [headlines.length]);
    
    return (
        <div className="space-y-4 pb-20">
            <KingHeader score={plan.kingScore} headline={headlines[headlineIndex]} />

            <Card className="!p-0">
                <div className="p-3">
                    <h3 className="text-sm font-bold text-dark-text">Your 3 Priority Actions</h3>
                    <p className="text-xs text-medium-text">{plan.summary}</p>
                </div>
                 <div className="space-y-2 p-3">
                    {plan.prioritizedActions.map((action, i) => {
                        const Icon = ICON_MAP[action.icon] || SparklesIcon;
                        return (
                            <div key={i} onClick={() => setActiveView(action.actionView)} className="flex items-center gap-3 p-2 rounded-lg bg-light-bg hover:bg-gray-200 cursor-pointer">
                                <Icon className="w-6 h-6 text-brand-primary flex-shrink-0" />
                                <div>
                                    <p className="font-semibold text-sm text-dark-text">{action.title}</p>
                                    <p className="text-xs text-medium-text">{action.description}</p>
                                </div>
                            </div>
                        )
                    })}
                 </div>
            </Card>

            <KingRoadmap roadmap={plan.roadmap} projections={plan.projections} />
            
            <ExecutionHub setActiveView={setActiveView} />
        </div>
    );
};

const KingHeader: React.FC<{ score: number, headline: string }> = ({ score, headline }) => {
    const getScoreColor = (s: number) => {
        if (s > 75) return 'text-truvo-green';
        if (s > 50) return 'text-yellow-500';
        return 'text-red-500';
    };

    return (
        <Card className="flex items-center gap-4 bg-gray-800 text-white">
            <div className={`relative w-20 h-20 flex-shrink-0`}>
                <svg viewBox="0 0 36 36" className="w-full h-full">
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#4B5563" strokeWidth="2"></path>
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="url(#logoGradient)" strokeWidth="2.5" strokeDasharray={`${score}, 100`}></path>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}</span>
                    <span className="text-xs font-semibold text-gray-400">Score</span>
                </div>
            </div>
            <div>
                 <h2 className="font-bold text-lg">Money King Says:</h2>
                 <p className="text-sm text-gray-300 h-10 transition-opacity duration-700" key={headline}>"{headline}"</p>
            </div>
        </Card>
    );
};

const KingRoadmap: React.FC<{ roadmap: FinancialLiteracyPlan['roadmap'], projections: FinancialLiteracyPlan['projections'] }> = ({ roadmap, projections }) => {
    const [activeTab, setActiveTab] = useState<'30day' | '90day' | '365day'>('30day');
    const tabs = { '30day': '30 Days', '90day': '90 Days', '365day': '1 Year' };

    return (
        <Card>
            <h3 className="font-bold text-lg mb-2">Your King's Roadmap</h3>
            <div className="flex bg-gray-100 p-1 rounded-lg mb-3">
                {Object.keys(tabs).map(key => (
                    <button key={key} onClick={() => setActiveTab(key as any)} className={`flex-1 text-xs font-semibold p-2 rounded-md ${activeTab === key ? 'bg-white shadow' : ''}`}>
                        {tabs[key as keyof typeof tabs]}
                    </button>
                ))}
            </div>
            <ul className="space-y-2 min-h-[100px]">
                {roadmap[activeTab].map((task, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm animate-fadeIn">
                        <span className="text-brand-primary mt-1"><SparklesIcon className="w-4 h-4" /></span>
                        {task}
                    </li>
                ))}
            </ul>
        </Card>
    );
};

const ExecutionHub: React.FC<{ setActiveView: (view: string) => void }> = ({ setActiveView }) => {
    const commandCenters = [
        { name: "Debt Command Center", view: "Debt Freedom", icon: FlagIcon },
        { name: "Invest Command Center", view: "Investing", icon: TrendingUpIcon },
        { name: "Emergency Vault", view: "Savings Goals", icon: ShieldIcon },
        { name: "Protect Shield", view: "Insurance", icon: WalletIcon },
    ];
    return (
         <Card>
            <h3 className="font-bold text-lg mb-3">Execution Hub</h3>
            <div className="grid grid-cols-2 gap-3">
                {commandCenters.map(center => (
                    <div key={center.name} onClick={() => setActiveView(center.view)} className="flex flex-col items-center text-center p-3 bg-light-bg rounded-lg cursor-pointer hover:bg-gray-200">
                        <center.icon className="w-8 h-8 text-brand-primary mb-1" />
                        <p className="text-xs font-semibold">{center.name}</p>
                    </div>
                ))}
            </div>
         </Card>
    );
};

export default PersonalFinance;
