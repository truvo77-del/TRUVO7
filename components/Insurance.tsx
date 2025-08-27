

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserData, InsuranceProduct, AIInsuranceRec } from '../types';
import { generateInsuranceRecommendations, getInsuranceChatResponse } from '../services/geminiService';
import { Card, Button, Input, Select, ProgressBar, Modal } from './common/UI';
import { 
    ShieldIcon, ArrowRightIcon, BookOpenIcon, HeartPulseIcon, CarIcon, BriefcaseIcon, 
    UserIcon, UsersIcon, CheckCircleIcon, ICON_MAP, CalculatorIcon, TargetIcon, 
    CheckIcon, SendIcon, PlaneIcon, HouseIcon, FileTextIcon as PolicyIcon, RocketIcon
} from './common/Icons';

// #region Data
const INSURANCE_PRODUCTS: InsuranceProduct[] = [
    { id: 'life_term_1cr', name: 'Term Life Insurance', type: 'Life', description: 'Provides high coverage for a specific term. If the insured dies during this period, a death benefit is paid to the nominee.', keyFeatures: ['Tax benefits under Sec 80C', 'Riders for critical illness', 'Affordable premiums'], icon: 'UsersIcon', coverage: '₹1 Crore', premiumExample: 'Starts @ ₹473/month', policybazaarLink: 'https://termlife.policybazaar.com/' },
    { id: 'health_comprehensive', name: 'Comprehensive Health Insurance', type: 'Health', description: 'Covers medical and surgical expenses. Protects you from the burden of healthcare costs.', keyFeatures: ['Cashless hospitalization', 'Covers pre & post hospitalization', 'Maternity benefits included'], icon: 'HeartPulseIcon', coverage: '₹10 Lakhs', premiumExample: 'Starts @ ₹850/month', policybazaarLink: 'https://health.policybazaar.com/' },
    { id: 'personal_accident', name: 'Personal Accident Cover', type: 'Health', description: 'Provides financial compensation in case of death, permanent or temporary disability due to an accident.', keyFeatures: ['Lump sum payout', 'Covers fractures and burns', 'Worldwide coverage'], icon: 'ShieldIcon', coverage: '₹25 Lakhs', premiumExample: 'Starts @ ₹220/month', policybazaarLink: 'https://www.policybazaar.com/personal-accident-insurance/' },
    { id: 'critical_illness', name: 'Critical Illness Plan', type: 'Health', description: 'Provides a lump sum on diagnosis of a specified critical illness, helping cover treatment and other costs.', keyFeatures: ['Covers 30+ major illnesses', 'Lump sum payment on diagnosis', 'Tax benefits'], icon: 'HeartPulseIcon', coverage: '₹15 Lakhs', premiumExample: 'Starts @ ₹300/month', policybazaarLink: 'https://www.policybazaar.com/critical-illness-insurance/' },
    { id: 'vehicle_comprehensive', name: 'Comprehensive Car Insurance', type: 'Vehicle', description: 'Covers own damage and third-party liability. Mandatory for all vehicles in India.', keyFeatures: ['Protection against accidents, theft', 'Personal accident cover', 'No-claim bonus'], icon: 'CarIcon', coverage: 'As per IDV', premiumExample: 'Starts @ ₹2,094/year', policybazaarLink: 'https://www.policybazaar.com/motor-insurance/car-insurance/' },
    { id: 'travel_international', name: 'International Travel Insurance', type: 'Travel', description: 'Covers medical emergencies, trip cancellations, lost baggage, and other risks while traveling abroad.', keyFeatures: ['COVID-19 coverage', 'Cashless medical treatment', 'Covers flight delays & loss of passport'], icon: 'PlaneIcon', coverage: '$50,000', premiumExample: 'Starts @ ₹550/trip', policybazaarLink: 'https://www.policybazaar.com/travel-insurance/' },
    { id: 'property_home', name: 'Home Insurance', type: 'Property', description: 'Protects your house and its contents against natural calamities, theft, and other unforeseen events.', keyFeatures: ['Covers structure and contents', 'Protection against fire, floods, earthquakes', 'Alternative accommodation cover'], icon: 'HouseIcon', coverage: '₹50 Lakhs', premiumExample: 'Starts @ ₹2,500/year', policybazaarLink: 'https://www.policybazaar.com/home-insurance/' },
    { id: 'business_liability', name: 'Business Liability Insurance', type: 'Business', description: 'Protects your business from claims of negligence from clients or third parties.', keyFeatures: ['Covers legal costs', 'Protects business assets', 'Customizable plans'], icon: 'BriefcaseIcon', coverage: 'As per need', premiumExample: 'Varies', policybazaarLink: 'https://www.policybazaar.com/business-insurance/liability-insurance/' }
];

const KNOWLEDGE_MODULES_CATEGORIZED = {
    "The Basics": [
        { id: 'what_is', title: 'What is Insurance?', description: 'Learn the basics of how insurance works as a safety net.', icon: 'BookOpenIcon' },
        { id: 'why_need', title: 'Why Do You Need It?', description: 'Understand how insurance protects you from financial shocks.', icon: 'ShieldIcon' },
    ],
    "Policy Deep Dives": [
        { id: 'key_types', title: 'Life vs. Health Insurance', description: 'Explore the two most critical insurance types.', icon: 'HeartPulseIcon' },
        { id: 'understand_terms', title: 'Understanding Policy Terms', description: 'Decode jargon like premium, deductible, and sum assured.', icon: 'PolicyIcon' },
    ],
    "Advanced Concepts": [
        { id: 'riders', title: 'Power of Riders', description: 'Learn how to enhance your base policy with add-ons.', icon: 'RocketIcon' },
        { id: 'claim_process', title: 'The Claim Process', description: 'Know the steps to make a successful claim when you need it.', icon: 'CheckCircleIcon' },
    ]
};

const INSURANCE_TOOLS = [
    { id: 'premium_calc', name: 'Premium Calculator', description: 'Estimate the premium for your desired coverage.', icon: 'CalculatorIcon' },
    { id: 'term_calc', name: 'Term Insurance Calculator', description: 'Find out how much term life cover you really need.', icon: 'UsersIcon' },
    { id: 'life_cover', name: 'Life Cover Estimator', description: 'Calculate the ideal life insurance coverage for your family.', icon: 'TargetIcon' },
    { id: 'health_calc', name: 'Health Insurance Calculator', description: 'Estimate costs for an adequate family health plan.', icon: 'HeartPulseIcon' },
    { id: 'car_calc', name: 'Car Insurance Calculator', description: 'Get premium estimates for your vehicle.', icon: 'CarIcon' },
    { id: 'retirement_calc', name: 'Retirement/Annuity Calculator', description: 'Plan your post-retirement income needs.', icon: 'TargetIcon' },
    { id: 'claim_estimator', name: 'Claim Settlement Estimator', description: 'Understand the potential payout from a policy.', icon: 'CheckCircleIcon' },
    { id: 'tax_calc', name: 'Tax Saving Calculator', description: 'See how insurance can help you save on taxes.', icon: 'BookOpenIcon' },
];
// #endregion

type InsuranceView = 'intro' | 'form' | 'dashboard';

const Insurance: React.FC<{ userData: UserData; onUpdateUserData: (updates: Partial<UserData>) => void; }> = ({ userData, onUpdateUserData }) => {
    const [view, setView] = useState<InsuranceView>('intro');
    
    useEffect(() => {
        if (userData.insuranceOnboardingComplete) {
            setView('dashboard');
        }
    }, [userData.insuranceOnboardingComplete]);

    const handleOnboardingComplete = (profile: UserData['insuranceProfile']) => {
        onUpdateUserData({ insuranceProfile: profile, insuranceOnboardingComplete: true });
        setView('dashboard');
    };
    
    const renderContent = () => {
        switch(view) {
            case 'intro': return <InsuranceIntro onNext={() => setView('form')} />;
            case 'form': return <InsuranceForm userData={userData} onComplete={handleOnboardingComplete} />;
            case 'dashboard': return <InsuranceDashboard userData={userData} />;
            default: return <InsuranceIntro onNext={() => setView('form')} />;
        }
    };

    return <div className="animate-fadeIn">{renderContent()}</div>;
};

// #region Onboarding Components
const InsuranceIntro: React.FC<{ onNext: () => void }> = ({ onNext }) => (
    <div className="text-center p-4 min-h-[70vh] flex flex-col justify-center items-center">
        <ShieldIcon className="w-24 h-24 text-brand-primary animate-glow"/>
        <h1 className="text-3xl font-extrabold text-dark-text mt-4">Secure Your Future with Smart Insurance</h1>
        <p className="text-lg text-medium-text mt-2 max-w-lg mx-auto">Let our AI guide you through the complex world of insurance to find the perfect protection for you and your family.</p>
        <Button size="lg" className="mt-8" onClick={onNext}>
            Start My Insurance Journey <ArrowRightIcon className="ml-2 w-5 h-5"/>
        </Button>
    </div>
);

const InsuranceForm: React.FC<{ userData: UserData; onComplete: (profile: UserData['insuranceProfile']) => void }> = ({ userData, onComplete }) => {
    const [step, setStep] = useState(0);
    const [profile, setProfile] = useState<UserData['insuranceProfile']>({
        age: 30, income: userData.monthlyIncome, familyStatus: 'Single', dependents: 0, hasExisting: false, goals: []
    });

    const questions = [
        { key: 'familyStatus', q: "What's your family status?", options: ['Single', 'Married', 'Married with Kids'] },
        { key: 'age', q: "What's your age?" },
        { key: 'dependents', q: "How many people depend on your income?" },
        { key: 'hasExisting', q: "Do you have any existing insurance policies?", options: ['Yes', 'No'] },
        { key: 'goals', q: "What are your primary goals for getting insurance?", options: ['Health Safety', 'Wealth Protection', 'Retirement', 'Business Cover'], multiple: true },
    ];
    
    const handleNext = () => setStep(s => s + 1);

    const handleSelect = (key: keyof typeof profile, value: any) => {
        if (key === 'goals') {
            const currentGoals = profile.goals || [];
            const newGoals = currentGoals.includes(value) ? currentGoals.filter(g => g !== value) : [...currentGoals, value];
            setProfile(p => ({ ...p, goals: newGoals }));
        } else {
             setProfile(p => ({ ...p, [key]: value }));
             setTimeout(handleNext, 300);
        }
    };

    const isOptionActive = (key: string, option: string): boolean => {
        const value = profile[key as keyof typeof profile];
        if (key === 'goals' && Array.isArray(value)) return value.includes(option);
        if (key === 'hasExisting') return (option === 'Yes' && value === true) || (option === 'No' && value === false);
        return value === option;
    };
    
    const currentQuestion = questions[step];
    if (!currentQuestion) {
        onComplete(profile);
        return <div className="text-center p-8">Building your dashboard...</div>;
    }

    return (
        <Card className="p-6">
            <ProgressBar progress={((step + 1) / questions.length) * 100} className="mb-4" />
            <h2 className="text-xl font-bold text-dark-text text-center mb-4">{currentQuestion.q}</h2>
            <div className="space-y-3">
                {currentQuestion.options ? (
                    currentQuestion.options.map(opt => (
                        <Button
                            key={opt}
                            variant={isOptionActive(currentQuestion.key, opt) ? 'primary' : 'ghost'}
                            className="!justify-start p-3 text-left h-auto border-2 w-full"
                            onClick={() => handleSelect(currentQuestion.key as keyof typeof profile, currentQuestion.key === 'hasExisting' ? opt === 'Yes' : opt)}
                        >{opt}</Button>
                    ))
                ) : (
                    <div className="flex flex-col items-center">
                        <Input label="" id="age-input" type="range" min="18" max="70" value={profile.age} onChange={e => setProfile(p => ({...p, age: Number(e.target.value)}))}/>
                        <span className="font-bold text-2xl my-2">{profile.age} years</span>
                        <Button onClick={handleNext}>Confirm</Button>
                    </div>
                )}
                 {currentQuestion.multiple && <Button onClick={handleNext} className="w-full mt-4">Next</Button>}
            </div>
        </Card>
    );
};
// #endregion

// #region Dashboard Components
const InsuranceDashboard: React.FC<{ userData: UserData; }> = ({ userData }) => {
    const [activeTab, setActiveTab] = useState('AI Recommended');
    const [recommendations, setRecommendations] = useState<AIInsuranceRec[] | null>(null);
    const [activeTool, setActiveTool] = useState<{name: string} | null>(null);
    const [isToolModalOpen, setIsToolModalOpen] = useState(false);

    useEffect(() => {
        const fetchRecs = async () => {
            if (userData.insuranceProfile) {
                const recs = await generateInsuranceRecommendations(userData.insuranceProfile);
                setRecommendations(recs);
            }
        };
        fetchRecs();
    }, [userData.insuranceProfile]);
    
    const openToolModal = (tool: {name: string}) => {
        setActiveTool(tool);
        setIsToolModalOpen(true);
    };

    return (
        <div className="space-y-4 pb-24">
            <h1 className="text-3xl font-extrabold text-dark-text text-center">Your Insurance Hub</h1>
            <div className="flex bg-gray-200 rounded-xl p-1 sticky top-[88px] z-20 backdrop-blur-sm bg-opacity-80">
                <TabButton label="AI Recommended" active={activeTab === 'AI Recommended'} onClick={() => setActiveTab('AI Recommended')} />
                <TabButton label="Explore All" active={activeTab === 'Explore All'} onClick={() => setActiveTab('Explore All')} />
                <TabButton label="Tools" active={activeTab === 'Tools'} onClick={() => setActiveTab('Tools')} />
                <TabButton label="Knowledge" active={activeTab === 'Knowledge Hub'} onClick={() => setActiveTab('Knowledge Hub')} />
            </div>
            
            <Modal isOpen={isToolModalOpen} onClose={() => setIsToolModalOpen(false)} title={activeTool?.name || "Calculator"}>
                <CalculatorModalContent />
            </Modal>
            
            <div className="animate-fadeInUp">
                {activeTab === 'AI Recommended' && <AIRecommendations recommendations={recommendations} />}
                {activeTab === 'Explore All' && <ExploreAllPlans />}
                {activeTab === 'Tools' && <InsuranceTools onToolClick={openToolModal} />}
                {activeTab === 'Knowledge Hub' && <KnowledgeHub />}
            </div>
        </div>
    );
};

const AIRecommendations: React.FC<{ recommendations: AIInsuranceRec[] | null }> = ({ recommendations }) => {
    if (!recommendations) {
        return <div className="text-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary mx-auto"></div><p className="mt-2 text-medium-text">Our AI is crafting your recommendations...</p></div>;
    }
    return (
        <div className="space-y-4">
            {recommendations.map(rec => {
                const product = INSURANCE_PRODUCTS.find(p => p.id === rec.productId);
                if (!product) return null;
                const Icon = ICON_MAP[product.icon] || ShieldIcon;
                return (
                    <Card key={rec.productId} className="border-2 border-brand-primary/50 bg-gradient-to-br from-blue-50 to-green-50 animate-fadeInUp">
                        <div className="flex items-start gap-4">
                            <Icon className="w-10 h-10 text-brand-primary flex-shrink-0" />
                            <div>
                                <h3 className="font-bold text-lg text-dark-text">{product.name}</h3>
                                {rec.recommendedCoverage && <p className="font-semibold text-brand-primary">{rec.recommendedCoverage}</p>}
                                <p className="text-sm text-medium-text mt-2 italic">"{rec.reason}"</p>
                            </div>
                        </div>
                        <Button variant="action" className="w-full mt-4" onClick={() => window.open(product.policybazaarLink, '_blank', 'noopener,noreferrer')}>
                            Start on Policybazaar
                        </Button>
                    </Card>
                );
            })}
            <InsuranceAIChat />
        </div>
    );
};

const ExploreAllPlans: React.FC = () => (
    <div className="space-y-4">
        {INSURANCE_PRODUCTS.map((product, index) => {
            const Icon = ICON_MAP[product.icon] || ShieldIcon;
            return (
                <div key={product.id} className="animate-fadeInUp" style={{animationDelay: `${index * 100}ms`}}>
                    <Card className="p-0 overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                        <div className="p-4 bg-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-white rounded-full"><Icon className="w-8 h-8 text-brand-primary" /></div>
                            <div><h3 className="font-extrabold text-lg text-dark-text">{product.name}</h3><p className="text-xs font-semibold text-medium-text bg-white/60 px-2 py-0.5 rounded-full inline-block">{product.type} Insurance</p></div>
                        </div>
                        <div className="p-4 space-y-3">
                            <p className="text-sm text-medium-text">{product.description}</p>
                            <div className="flex justify-between items-center bg-gray-100 p-2 rounded-lg text-sm">
                                <div><p className="text-xs text-light-text">Coverage up to</p><p className="font-bold text-dark-text">{product.coverage}</p></div>
                                <div><p className="text-xs text-light-text">Premium</p><p className="font-bold text-dark-text">{product.premiumExample}</p></div>
                            </div>
                             <Button variant="action" size="sm" className="w-full" onClick={() => window.open(product.policybazaarLink, '_blank', 'noopener,noreferrer')}>
                                Start on Policybazaar
                            </Button>
                        </div>
                    </Card>
                </div>
            );
        })}
    </div>
);

const CalculatorToolCard: React.FC<{ tool: typeof INSURANCE_TOOLS[0], onClick: () => void }> = ({ tool, onClick }) => {
    const Icon = ICON_MAP[tool.icon] || CalculatorIcon;
    return (
        <Card onClick={onClick} className="cursor-pointer hover:shadow-md hover:-translate-y-1 flex flex-col items-center text-center animate-fadeInUp">
            <div className="p-3 bg-blue-100 rounded-full mb-2"><Icon className="w-8 h-8 text-brand-secondary" /></div>
            <h3 className="font-bold text-dark-text">{tool.name}</h3>
            <p className="text-xs text-medium-text mt-1 flex-grow">{tool.description}</p>
        </Card>
    );
};

const InsuranceTools: React.FC<{ onToolClick: (tool: any) => void }> = ({ onToolClick }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {INSURANCE_TOOLS.map(tool => <CalculatorToolCard key={tool.id} tool={tool} onClick={() => onToolClick(tool)} />)}
    </div>
);

const CalculatorModalContent: React.FC = () => (
    <div className="space-y-4 animate-fadeIn">
        <p className="text-sm text-center text-medium-text">This is a placeholder for the calculator. In a real app, each tool would have a unique, interactive interface.</p>
        <Input label="Your Age" type="number" placeholder="e.g., 30" />
        <Input label="Desired Coverage (₹)" type="number" placeholder="e.g., 10000000" />
        <Button className="w-full">Calculate</Button>
    </div>
);


const KnowledgeHub: React.FC = () => (
    <div className="space-y-4">
        {Object.entries(KNOWLEDGE_MODULES_CATEGORIZED).map(([category, modules]) => (
            <div key={category}>
                <h3 className="font-bold text-lg px-2 mb-2">{category}</h3>
                <div className="space-y-3">
                    {modules.map(mod => {
                        const Icon = ICON_MAP[mod.icon] || BookOpenIcon;
                        return (
                            <Card key={mod.id} className="hover:bg-gray-50 cursor-pointer animate-fadeInUp">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-gray-100 rounded-lg"><Icon className="w-6 h-6 text-gray-600" /></div>
                                    <div><h4 className="font-semibold text-dark-text">{mod.title}</h4><p className="text-xs text-medium-text">{mod.description}</p></div>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            </div>
        ))}
    </div>
);

const InsuranceAIChat: React.FC = () => {
    const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const currentInput = input;
        setMessages(prev => [...prev, {role: 'user', text: currentInput}]);
        setInput('');
        setIsLoading(true);
        try {
            const response = await getInsuranceChatResponse(currentInput);
            setMessages(prev => [...prev, {role: 'model', text: response}]);
        } catch(e) {
            setMessages(prev => [...prev, {role: 'model', text: 'Sorry, I faced an error. Please try again.'}]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="shadow-2xl bg-gradient-to-br from-gray-800 to-black text-white">
            <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-white/20 rounded-full"><ShieldIcon className="w-6 h-6 text-brand-secondary" /></div>
                <h3 className="font-bold text-lg">Your Insurance Expert</h3>
            </div>
            <div className="bg-gray-900/50 p-2 rounded-lg h-40 overflow-y-auto space-y-2">
                 {messages.length === 0 && <p className="p-2 text-sm text-center text-gray-400">Ask me anything about insurance! e.g., "What is a cover amount?"</p>}
                 {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><p className={`text-sm max-w-[80%] p-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700'}`}>{msg.text}</p></div>
                 ))}
                 {isLoading && <div className="p-2 bg-gray-700 rounded-lg inline-block text-sm">...</div>}
                 <div ref={chatEndRef} />
            </div>
            <div className="mt-3 flex gap-2">
                <Input 
                    label="" 
                    id="insurance-chat" 
                    placeholder="Ask about term life, coverage..." 
                    value={input} 
                    onChange={e => setInput(e.target.value)} 
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    className="!bg-gray-700 !text-white !border-gray-600 focus:!border-brand-secondary"
                />
                <Button variant="secondary" onClick={handleSend} disabled={isLoading}><SendIcon className="w-5 h-5"/></Button>
            </div>
        </Card>
    );
};

const TabButton: React.FC<{ label: string, active: boolean, onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`flex-1 text-center px-2 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${active ? 'bg-white shadow text-brand-primary' : 'text-medium-text'}`}>
        {label}
    </button>
);
// #endregion

export default Insurance;
