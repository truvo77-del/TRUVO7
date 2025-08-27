
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserData, KingPlan } from '../types';
import { generateKingPlan, KingQuizAnswers } from '../services/geminiService';
import { Card, Button, Input, ProgressBar } from './common/UI';
import { 
    CrownIcon, ShieldIcon, RocketIcon, FlagIcon, SparklesIcon, BookOpenIcon,
    ICON_MAP, MessageCircleIcon, CheckCircleIcon, FileTextIcon, SendIcon, YouTubeIcon, LightbulbIcon, CheckIcon, WalletIcon, TrendingUpIcon
} from './common/Icons';

// #region Main Component
const PersonalFinance: React.FC<{ 
    userData: UserData; 
    onUpdateUserData: (updates: Partial<UserData>) => void; 
    setActiveView: (view: string) => void;
}> = ({ userData, onUpdateUserData, setActiveView }) => {
    const [view, setView] = useState<'intro' | 'quiz' | 'dashboard'>(
        () => userData.kingPlan ? 'dashboard' : 'intro'
    );
    const [isLoading, setIsLoading] = useState(false);

    const handleQuizComplete = async (answers: KingQuizAnswers) => {
        setIsLoading(true);
        try {
            const plan = await generateKingPlan(userData, answers);
            onUpdateUserData({ kingPlan: plan });
            setView('dashboard');
        } catch (error) {
            console.error("Failed to generate King Plan:", error);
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
            if (!userData.kingPlan) {
                setView('intro');
                return null;
            }
            return <KingDashboard 
                plan={userData.kingPlan} 
                userData={userData} 
                setActiveView={setActiveView} 
            />;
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
        <h1 className="text-3xl font-extrabold text-dark-text mt-4">Welcome to Your AI Personal Finance Hub</h1>
        <p className="text-lg text-medium-text mt-2 max-w-lg mx-auto">Rule your money, not the other way around. Answer a few questions to generate your hyper-personalized financial plan in under 3 minutes.</p>
        <Button size="lg" className="mt-8 animate-buttonGlow" onClick={onStart}>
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
        primaryGoal: 'Become Debt-Free',
    });

    const questions = [
        { key: 'age', q: "What's your age range?", options: ["18-25", "26-35", "36-50", "50+"], values: [22, 30, 43, 55] },
        { key: 'primaryGoal', q: "What is your primary financial goal?", options: ["Become Debt-Free", "Retirement", "Buy a Home", "Build Net Worth"] },
        { key: 'emergencyFund', q: "Do you have an emergency fund?", options: ["Yes, >6 months", "Yes, 4-6 months", "Yes, 1-3 months", "No"] },
        { key: 'riskAppetite', q: "What's your risk appetite?", options: ["Low", "Medium", "High"] },
        { key: 'dependents', q: "How many dependents do you have?", type: 'number' },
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

const KingDashboard: React.FC<{ plan: KingPlan; userData: UserData; setActiveView: (view: string) => void; }> = ({ plan, userData, setActiveView }) => {
    return (
        <div className="space-y-4 pb-20">
            <KingHeader summary={plan.summary_line} name={userData.name} />
            <FreedomVisualizationCard visualization={plan.freedom_visualization} />
            <PriorityActions actions={plan.top_actions} setActiveView={setActiveView} />
            <KingRoadmap roadmap={plan.roadmap} />
            <LearningResources sources={plan.learning_sources} />
            <PersonalFinanceAIChat />
            <ExecutionHub setActiveView={setActiveView} />
        </div>
    );
};

const KingHeader: React.FC<{ summary: string, name: string }> = ({ summary, name }) => {
    return (
        <Card className="flex items-center gap-4 bg-gray-800 text-white shadow-xl">
            <div className="p-3 bg-white/10 rounded-full">
                <CrownIcon className="w-8 h-8 text-brand-primary animate-glow" />
            </div>
            <div>
                 <h2 className="font-bold text-lg">Money King Plan</h2>
                 <p className="text-sm text-gray-300 transition-opacity duration-700">"{summary.replace('{{firstName}}', name)}"</p>
            </div>
        </Card>
    );
};

const FreedomVisualizationCard: React.FC<{ visualization: KingPlan['freedom_visualization']}> = ({ visualization }) => {
    const Icon = ICON_MAP[visualization.icon] || LightbulbIcon;
    return (
        <Card className="bg-gradient-to-br from-blue-50 to-green-50 animate-fadeInUp">
            <div className="flex items-start gap-4">
                <Icon className="w-10 h-10 text-brand-secondary flex-shrink-0" />
                <div>
                    <h3 className="font-bold text-lg text-dark-text">{visualization.title}</h3>
                    <p className="text-sm text-medium-text mt-1">{visualization.scenario}</p>
                </div>
            </div>
        </Card>
    )
}

const PriorityActions: React.FC<{actions: KingPlan['top_actions'], setActiveView: (view: string) => void;}> = ({ actions, setActiveView }) => {
    return (
        <Card>
            <h3 className="font-bold text-lg mb-3">Your Top Actions</h3>
             <div className="space-y-3">
                {actions.map((action) => {
                    const Icon = ICON_MAP[action.cta_payload.icon || 'SparklesIcon'] || SparklesIcon;
                    return (
                        <div key={action.id} onClick={() => setActiveView(action.cta_payload.view)} className="flex items-start gap-3 p-3 rounded-lg bg-light-bg hover:bg-gray-200 cursor-pointer border border-gray-200 transition-all hover:border-brand-primary/50">
                            <div className="p-2 bg-white rounded-full shadow-sm">
                                <Icon className="w-6 h-6 text-brand-primary flex-shrink-0" />
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold text-sm text-dark-text">{action.title}</p>
                                <p className="text-xs text-medium-text mt-1">{action.why}</p>
                                <p className="text-xs font-bold text-truvo-green mt-1">{action.impact_estimate}</p>
                            </div>
                        </div>
                    )
                })}
             </div>
        </Card>
    )
};

const KingRoadmap: React.FC<{ roadmap: KingPlan['roadmap'] }> = ({ roadmap }) => {
    return (
        <Card>
            <h3 className="font-bold text-lg mb-3">Your Financial Roadmap</h3>
            <div className="relative pl-5 border-l-2 border-gray-200/80">
                {roadmap.map(phase => (
                    <div key={phase.period} className="mb-8 last:mb-0">
                        <div className="absolute w-4 h-4 bg-white border-2 border-brand-primary rounded-full -left-[9px]"></div>
                        <p className="font-bold text-brand-primary -mt-1.5">{phase.period === '30' ? 'Foundations' : phase.period === '90' ? 'Growth' : 'Optimization'} Phase</p>
                        <p className="text-xs text-medium-text mb-2">Next {phase.period} days</p>
                        <ul className="space-y-2">
                             {phase.items.map(item => (
                                <li key={item.id} className="flex items-start gap-3 text-sm">
                                    <div className={`mt-1.5 w-2 h-2 rounded-full ${item.checked ? 'bg-truvo-green' : 'bg-gray-300'}`}></div>
                                    <div>
                                        <p className="text-dark-text">{item.title}</p>
                                        <p className="text-xs text-light-text">{item.impact}</p>
                                    </div>
                                </li>
                             ))}
                        </ul>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const LearningResources: React.FC<{sources: KingPlan['learning_sources']}> = ({ sources }) => {
    const getIcon = (type: KingPlan['learning_sources'][0]['type']) => {
        switch(type) {
            case 'YouTube': return YouTubeIcon;
            case 'Podcast': return MessageCircleIcon; // Placeholder
            case 'Newsletter': return FileTextIcon; // Placeholder
            case 'Book': return BookOpenIcon;
            default: return LightbulbIcon;
        }
    }
    return (
        <Card>
            <h3 className="font-bold text-lg mb-3 flex items-center"><LightbulbIcon className="w-5 h-5 mr-2 text-brand-primary" />AI Recommended Learning</h3>
            <div className="space-y-2">
                {sources.map(source => {
                    const Icon = getIcon(source.type);
                    return (
                        <a href={source.link} target="_blank" rel="noopener noreferrer" key={source.id} className="flex items-start gap-3 p-3 rounded-lg bg-light-bg hover:bg-gray-200 cursor-pointer">
                            <Icon className="w-6 h-6 text-brand-secondary flex-shrink-0 mt-1" />
                            <div>
                                <p className="font-semibold text-sm text-dark-text">{source.title} <span className="text-xs font-normal">({source.type})</span></p>
                                <p className="text-xs text-medium-text">{source.description}</p>
                            </div>
                        </a>
                    )
                })}
            </div>
        </Card>
    );
};

const PersonalFinanceAIChat: React.FC = () => {
    const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isLoading]);
    
    const handleSend = async () => {
        if (!query.trim() || isLoading) return;
        const currentQuery = query;
        setQuery('');
        setMessages(prev => [...prev, { role: 'user', text: currentQuery }]);
        setIsLoading(true);
        setTimeout(() => {
            setMessages(prev => [...prev, { role: 'model', text: `That's a great question about "${currentQuery.slice(0, 20)}...". Let's break it down.` }]);
            setIsLoading(false);
        }, 1200);
    };
    
    return (
        <Card className="shadow-lg">
             <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-full"><CrownIcon className="w-6 h-6 text-brand-secondary" /></div>
                <h3 className="font-bold text-lg">Your Personal Finance Mentor</h3>
            </div>
            <div className="bg-gray-100 p-2 rounded-lg h-40 overflow-y-auto space-y-2">
                 {messages.length === 0 && <p className="p-2 text-sm text-center text-gray-400">Ask me anything about your plan! e.g., "Explain my roadmap in simple terms"</p>}
                 {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><p className={`text-sm max-w-[80%] p-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white shadow-sm'}`}>{msg.text}</p></div>
                 ))}
                 {isLoading && <div className="p-2 bg-white rounded-lg inline-block text-sm shadow-sm">...</div>}
                 <div ref={chatEndRef} />
            </div>
            <div className="mt-3 flex gap-2">
                <Input 
                    label="" 
                    id="pf-ai-chat-2" 
                    placeholder="Ask about your plan..." 
                    value={query} 
                    onChange={e => setQuery(e.target.value)} 
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    className="!bg-white"
                />
                <Button variant="secondary" onClick={handleSend} disabled={isLoading}><SendIcon className="w-5 h-5"/></Button>
            </div>
        </Card>
    )
};


const ExecutionHub: React.FC<{ setActiveView: (view: string) => void }> = ({ setActiveView }) => {
    const commandCenters = [
        { name: "Debt Center", view: "Debt Freedom", icon: FlagIcon },
        { name: "Investing Hub", view: "Investing", icon: TrendingUpIcon },
        { name: "Savings Vault", view: "Savings Goals", icon: ShieldIcon },
        { name: "Protection Shield", view: "Insurance", icon: WalletIcon },
    ];
    return (
         <Card>
            <h3 className="font-bold text-lg mb-3">Execution Hub</h3>
            <div className="grid grid-cols-2 gap-3">
                {commandCenters.map(center => (
                    <div key={center.name} onClick={() => setActiveView(center.view)} className="flex flex-col items-center text-center p-3 bg-light-bg rounded-lg cursor-pointer hover:bg-gray-200 transition-all hover:-translate-y-px">
                        <center.icon className="w-8 h-8 text-brand-primary mb-1" />
                        <p className="text-xs font-semibold">{center.name}</p>
                    </div>
                ))}
            </div>
         </Card>
    );
};

export default PersonalFinance;
