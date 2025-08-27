

import React, { useState, useMemo, useEffect } from 'react';
import { UserData, LearningModule, LearningCategory } from '../types';
import { Card, ProgressBar, Modal, Button, Input } from './common/UI';
import { 
    ICON_MAP, CheckCircleIcon, BookOpenIcon, SproutIcon, PieChartIcon, ClockIcon, ShieldIcon, 
    TrendingUpIcon, CompareIcon, AwardIcon, LightbulbIcon, RocketIcon, SparklesIcon, XIcon, CheckIcon 
} from './common/Icons';
import { LEARNING_MODULES, BADGE_CRITERIA } from '../data/learningModules';
import { generatePersonalizedLearningContent, generateKnowledgeCheckQuestion, KnowledgeCheck } from '../services/geminiService';
import { Line } from 'react-chartjs-2';

// #region Module Detail Modal
const ModuleDetailModal: React.FC<{
    module: LearningModule | null;
    userData: UserData;
    onClose: () => void;
    onMarkComplete: (id: string) => void;
    onMasterModule: (id: string) => void;
    isCompleted: boolean;
    isMastered: boolean;
    onOpenLab: (type: 'SIP' | 'Allocation') => void;
}> = ({ module, userData, onClose, onMarkComplete, onMasterModule, isCompleted, isMastered, onOpenLab }) => {
    
    const [content, setContent] = useState('');
    const [isLoadingContent, setIsLoadingContent] = useState(false);
    const [knowledgeCheck, setKnowledgeCheck] = useState<KnowledgeCheck | null>(null);
    const [isLoadingKC, setIsLoadingKC] = useState(false);
    const [userAnswer, setUserAnswer] = useState<string | null>(null);
    const [answerResult, setAnswerResult] = useState<'correct' | 'incorrect' | null>(null);

    useEffect(() => {
        if (module) {
            // Reset state for new module
            setUserAnswer(null);
            setAnswerResult(null);

            // Fetch personalized content
            setIsLoadingContent(true);
            generatePersonalizedLearningContent(module, userData).then(data => {
                setContent(data);
                setIsLoadingContent(false);
            });
            
            // Fetch knowledge check
            setIsLoadingKC(true);
            generateKnowledgeCheckQuestion(module).then(data => {
                setKnowledgeCheck(data);
                setIsLoadingKC(false);
            });
        }
    }, [module, userData]);
    
    if (!module) return null;
    const Icon = ICON_MAP[module.icon] || BookOpenIcon;
    
    const handleAnswerSubmit = () => {
        if (!userAnswer || !knowledgeCheck) return;
        if (userAnswer === knowledgeCheck.correctAnswer) {
            setAnswerResult('correct');
            onMasterModule(module.id);
        } else {
            setAnswerResult('incorrect');
        }
    };
    
    return (
        <Modal isOpen={!!module} onClose={onClose} title={module.title}>
            <div className="space-y-4">
                {isLoadingContent ? <p>Loading personalized content...</p> : <p className="text-sm text-medium-text">{content}</p>}
                
                <div>
                    <h3 className="font-semibold text-dark-text mb-2">Key Takeaways:</h3>
                    <ul className="space-y-2">{module.keyTakeaways.map((takeaway, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-medium-text">
                            <CheckCircleIcon className="w-4 h-4 text-truvo-green flex-shrink-0 mt-0.5" />{takeaway}
                        </li>
                    ))}</ul>
                </div>

                {module.hasLab && (
                    <Button variant='secondary' className="w-full" onClick={() => onOpenLab(module.id === 'advanced_sips' ? 'SIP' : 'Allocation')}>
                        <SparklesIcon className="w-5 h-5 mr-2"/> Open Financial Lab
                    </Button>
                )}
                
                {!isMastered && (
                     <Card className="bg-gray-50 mt-4">
                        <h3 className="font-semibold text-dark-text mb-2">Knowledge Check</h3>
                        {isLoadingKC ? <p>Loading question...</p> : knowledgeCheck ? (
                            <div>
                                <p className="text-sm font-semibold mb-3">{knowledgeCheck.question}</p>
                                <div className="space-y-2">{knowledgeCheck.options.map(opt => (
                                    <button key={opt} onClick={() => setUserAnswer(opt)} className={`w-full text-left p-2 rounded-lg text-sm border-2 transition-all ${userAnswer === opt ? 'bg-blue-200 border-blue-400' : 'bg-white hover:bg-gray-100 border-gray-200'}`}>
                                        {opt}
                                    </button>
                                ))}</div>
                                <Button onClick={handleAnswerSubmit} disabled={!userAnswer} className="w-full mt-3">Submit Answer</Button>
                                {answerResult && (
                                    <div className={`mt-3 p-2 rounded-lg text-sm ${answerResult === 'correct' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        <p className="font-bold">{answerResult === 'correct' ? 'Correct!' : 'Not quite.'}</p>
                                        <p>{knowledgeCheck.explanation}</p>
                                    </div>
                                )}
                            </div>
                        ) : <p>No knowledge check available.</p>}
                    </Card>
                )}

                {isMastered ? (
                    <div className="flex items-center justify-center gap-2 p-3 bg-green-100 text-green-800 rounded-lg font-semibold">
                        <AwardIcon className="w-6 h-6"/> You've Mastered this Topic!
                    </div>
                ) : !isCompleted && (
                    <Button variant="ghost" className="w-full" onClick={() => onMarkComplete(module.id)}>Mark as Completed</Button>
                )}
            </div>
        </Modal>
    );
};
// #endregion

// #region Financial Lab Modal
const FinancialLabModal: React.FC<{
    isOpen: boolean; onClose: () => void; labType: 'SIP' | 'Allocation' | null;
}> = ({ isOpen, onClose, labType }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Financial Lab" size="lg">
            {labType === 'SIP' && <SIPLab />}
            {labType === 'Allocation' && <AllocationLab />}
        </Modal>
    );
};

const SIPLab: React.FC = () => {
    const [amount, setAmount] = useState(10000);
    const [rate, setRate] = useState(12);
    const [years, setYears] = useState(15);

    const chartData = useMemo(() => {
        const labels = Array.from({ length: years + 1 }, (_, i) => `Y${i}`);
        const futureValueData = labels.map((_, i) => {
            const i_rate = rate / 100 / 12;
            const n = i * 12;
            if (n === 0) return 0;
            return amount * ((Math.pow(1 + i_rate, n) - 1) / i_rate) * (1 + i_rate);
        });
        const investedData = labels.map((_, i) => amount * i * 12);
        return { labels, datasets: [
            { label: 'Future Value', data: futureValueData, borderColor: '#3BB273', backgroundColor: 'rgba(59, 178, 115, 0.2)', fill: true, tension: 0.1 },
            { label: 'Invested', data: investedData, borderColor: '#A0AEC0', borderDash: [5, 5], fill: false, tension: 0.1 },
        ] };
    }, [amount, rate, years]);
    
    const finalValue = chartData.datasets[0].data[years];

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label={`SIP: ₹${amount.toLocaleString()}`} type="range" min="500" max="100000" step="500" value={amount} onChange={e => setAmount(Number(e.target.value))} />
                <Input label={`Return: ${rate}%`} type="range" min="1" max="30" value={rate} onChange={e => setRate(Number(e.target.value))} />
                <Input label={`Years: ${years}`} type="range" min="1" max="40" value={years} onChange={e => setYears(Number(e.target.value))} />
            </div>
             <div className="text-center">
                <p className="text-sm text-medium-text">Projected Value</p>
                <p className="text-3xl font-bold text-brand-primary">₹{finalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="h-48">
                <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            </div>
        </div>
    );
};

const AllocationLab: React.FC = () => {
    // This is a simplified lab for demonstration. A real one would be more complex.
    const [equity, setEquity] = useState(60);
    const [debt, setDebt] = useState(30);
    const [gold, setGold] = useState(10);
    
    // Simplified risk/return calculation
    const expectedReturn = (equity * 0.12 + debt * 0.07 + gold * 0.05).toFixed(2);
    const riskLevel = equity > 70 ? "Very High" : equity > 50 ? "High" : equity > 30 ? "Medium" : "Low";

    return (
        <div className="space-y-4">
             <Input label={`Equity: ${equity}%`} type="range" min="0" max="100" value={equity} onChange={e => setEquity(Number(e.target.value))} />
             <Input label={`Debt: ${debt}%`} type="range" min="0" max="100" value={debt} onChange={e => setDebt(Number(e.target.value))} />
             <Input label={`Gold: ${gold}%`} type="range" min="0" max="100" value={gold} onChange={e => setGold(Number(e.target.value))} />
             <p className="text-center text-sm text-medium-text">Total: {equity + debt + gold}% (Adjust to 100%)</p>
             <div className="grid grid-cols-2 gap-4 text-center">
                <Card><p>Expected Return</p><p className="font-bold text-lg">{expectedReturn}%</p></Card>
                <Card><p>Risk Level</p><p className="font-bold text-lg">{riskLevel}</p></Card>
             </div>
        </div>
    );
};
// #endregion

const LearningCenter: React.FC<{ userData: UserData, onUpdateUserData: (updates: Partial<UserData>) => void }> = ({ userData, onUpdateUserData }) => {
    const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);
    const [isLabOpen, setIsLabOpen] = useState(false);
    const [labType, setLabType] = useState<'SIP' | 'Allocation' | null>(null);
    
    const completedModules = useMemo(() => new Set(userData.completedLearningModules || []), [userData.completedLearningModules]);
    const masteredModules = useMemo(() => new Set(userData.masteredLearningModules || []), [userData.masteredLearningModules]);
    const earnedBadges = useMemo(() => userData.earnedBadges || [], [userData.earnedBadges]);

    const handleMarkComplete = (moduleId: string) => {
        if (completedModules.has(moduleId)) return;
        const newCompleted = [...Array.from(completedModules), moduleId];
        onUpdateUserData({ completedLearningModules: newCompleted });
    };

    const handleMasterModule = (moduleId: string) => {
        if (masteredModules.has(moduleId)) return;
        const newMastered = [...Array.from(masteredModules), moduleId];
        handleMarkComplete(moduleId); // Mastering also means completing

        const newCompleted = completedModules.has(moduleId) ? [...Array.from(completedModules)] : [...Array.from(completedModules), moduleId];
        
        const newBadges = [...earnedBadges];
        Object.entries(BADGE_CRITERIA).forEach(([badge, criteria]) => {
            if (!newBadges.includes(badge) && criteria.every(id => newCompleted.includes(id))) {
                newBadges.push(badge);
            }
        });
        onUpdateUserData({ completedLearningModules: newCompleted, masteredLearningModules: newMastered, earnedBadges: newBadges });
    };

    const nextStepModule = useMemo(() => LEARNING_MODULES.find(m => !completedModules.has(m.id) && !m.externalLink), [completedModules]);
    const groupedModules = useMemo(() => LEARNING_MODULES.reduce((acc, module) => {
        acc[module.category] = [...(acc[module.category] || []), module];
        return acc;
    }, {} as Record<LearningCategory, LearningModule[]>), []);
    
    const coreModulesCount = LEARNING_MODULES.filter(m => !m.externalLink).length;
    const overallProgress = (completedModules.size / coreModulesCount) * 100;
    const masteredProgress = (masteredModules.size / coreModulesCount) * 100;

    return (
        <div className="space-y-6 animate-fadeInUp pb-24">
            <ModuleDetailModal 
                module={selectedModule} 
                userData={userData}
                onClose={() => setSelectedModule(null)}
                onMarkComplete={handleMarkComplete}
                onMasterModule={handleMasterModule}
                isCompleted={selectedModule ? completedModules.has(selectedModule.id) : false}
                isMastered={selectedModule ? masteredModules.has(selectedModule.id) : false}
                onOpenLab={(type) => { setIsLabOpen(true); setLabType(type); }}
            />
            <FinancialLabModal isOpen={isLabOpen} onClose={() => setIsLabOpen(false)} labType={labType} />
            
            {nextStepModule && (
                <Card className="bg-gray-800 text-white shadow-lifted">
                    <h2 className="font-bold text-lg mb-2">Your Next Step</h2>
                    <div onClick={() => setSelectedModule(nextStepModule)} className="flex items-center gap-4 p-3 bg-white/10 rounded-lg cursor-pointer hover:bg-white/20">
                        <RocketIcon className="w-8 h-8 text-brand-primary flex-shrink-0" />
                        <div><p className="font-bold">{nextStepModule.title}</p><p className="text-sm text-gray-300">{nextStepModule.description}</p></div>
                    </div>
                </Card>
            )}

            <Card>
                <h3 className="font-bold text-lg mb-2">Progress Dashboard</h3>
                <div className="space-y-3">
                    <div>
                        <div className="flex justify-between text-sm font-semibold"><p>Mastered</p><p>{masteredProgress.toFixed(0)}%</p></div>
                        <ProgressBar progress={masteredProgress} className="h-2" />
                    </div>
                     <div>
                        <div className="flex justify-between text-xs font-semibold text-medium-text"><p>Completed</p><p>{overallProgress.toFixed(0)}%</p></div>
                        <ProgressBar progress={overallProgress} className="h-1.5" />
                    </div>
                </div>
            </Card>
            
            <div>
                <h2 className="font-bold text-xl p-2">Your Learning Path</h2>
                {Object.entries(groupedModules).map(([category, modules]) => (
                    <div key={category} className="mt-2">
                        <h3 className="font-bold text-lg p-2">{category}</h3>
                        <div className="space-y-2">
                            {modules.map(module => (
                                <ModuleCard key={module.id} module={module} isCompleted={completedModules.has(module.id)} isMastered={masteredModules.has(module.id)} onClick={() => setSelectedModule(module)} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ModuleCard: React.FC<{ module: LearningModule, isCompleted: boolean, isMastered: boolean, onClick: () => void }> = ({ module, isCompleted, isMastered, onClick }) => {
    const Icon = ICON_MAP[module.icon] || BookOpenIcon;
    const statusClass = isMastered ? 'bg-green-100 border-green-300' : isCompleted ? 'bg-green-50/50 border-green-200' : 'bg-white border-gray-200';
    const statusIcon = isMastered ? <AwardIcon className="w-6 h-6 text-yellow-500" /> : isCompleted ? <CheckCircleIcon className="w-6 h-6 text-truvo-green" /> : null;
    return (
        <Card onClick={onClick} className={`p-3 transition-all hover:shadow-md cursor-pointer border ${statusClass}`}>
             <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${isMastered ? 'bg-green-200' : 'bg-blue-100'}`}>
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isMastered ? 'text-green-700' : 'text-blue-600'}`} />
                </div>
                <div className="flex-1">
                    <p className={`font-semibold ${isCompleted ? 'text-gray-600' : 'text-dark-text'}`}>{module.title}</p>
                    <p className="text-xs text-medium-text">{module.description}</p>
                </div>
                {statusIcon}
            </div>
        </Card>
    );
};

export default LearningCenter;
