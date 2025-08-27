

import React, { useState, useEffect, useMemo } from 'react';
import { UserData, KingAnalysis } from '../types';
import { Card, Button, ProgressBar } from './common/UI';
import { 
    BrainCircuitIcon, CrownIcon, ShieldIcon, RocketIcon, AwardIcon, TargetIcon, 
    TrendingUpIcon, TrendingDownIcon, FlagIcon, BookOpenIcon, SparklesIcon, CheckCircleIcon,
    DownloadIcon
} from './common/Icons';
import { generateKingAnalysis } from '../services/geminiService';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import { differenceInYears } from 'date-fns/differenceInYears';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

type AnalysisView = 'intro' | 'insufficient_data' | 'loading' | 'dashboard';

// #region Main Component
const AIAnalysis: React.FC<{
    userData: UserData;
    onUpdateUserData: (updates: Partial<UserData>) => void;
    setActiveView: (view: string) => void;
}> = ({ userData, onUpdateUserData, setActiveView }) => {
    const [view, setView] = useState<AnalysisView>(userData.kingAnalysis ? 'dashboard' : 'intro');
    const [analysisData, setAnalysisData] = useState<KingAnalysis | null>(userData.kingAnalysis || null);

    const handleStartAnalysis = async () => {
        const transactions = userData.transactions || [];
        const uniqueDays = new Set(transactions.map(t => t.date.split('T')[0]));
        if (transactions.length < 7 || uniqueDays.size < 7) {
            setView('insufficient_data');
            return;
        }

        setView('loading');
        try {
            const result = await generateKingAnalysis(userData);
            setAnalysisData(result);
            onUpdateUserData({ kingAnalysis: result });
            setView('dashboard');
        } catch (error) {
            console.error("Analysis failed:", error);
            setView('intro'); // Revert to intro on error
        }
    };

    switch (view) {
        case 'intro':
            return <IntroScreen onStart={handleStartAnalysis} name={userData.name} />;
        case 'insufficient_data':
            return <InsufficientDataScreen setActiveView={setActiveView} />;
        case 'loading':
            return <LoadingScreen />;
        case 'dashboard':
            return analysisData ? <DashboardScreen analysis={analysisData} setActiveView={setActiveView} name={userData.name} /> : <IntroScreen onStart={handleStartAnalysis} name={userData.name}/>;
        default:
            return <IntroScreen onStart={handleStartAnalysis} name={userData.name}/>;
    }
};
// #endregion

// #region View Components
const IntroScreen: React.FC<{ onStart: () => void; name: string }> = ({ onStart, name }) => {
    const rotatingLines = [
        `${name}, small steps today buy years of calm tomorrow.`,
        `Every EMI you crush loosens one chain.`,
        `Your money should serve your life — not the other way round.`
    ];
    const [lineIndex, setLineIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setLineIndex(p => (p + 1) % rotatingLines.length), 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-4 animate-fadeInUp">
            <CrownIcon className="w-24 h-24 text-brand-primary animate-glow" />
            <h1 className="text-3xl font-extrabold text-dark-text mt-4">Money King Analysis</h1>
            <p className="text-lg text-medium-text mt-2 max-w-lg mx-auto">Your personal CFO is ready to turn your financial data into a clear, actionable plan.</p>
            <p className="text-md text-medium-text mt-6 font-semibold h-12 transition-opacity duration-700" key={lineIndex}>"{rotatingLines[lineIndex]}"</p>
            <Button size="lg" className="mt-4" onClick={onStart}>Start My Analysis</Button>
        </div>
    );
};

const LoadingScreen: React.FC = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-4">
        <div className="relative w-24 h-24">
            <div className="absolute inset-0 bg-gradient-to-br from-truvo-green to-truvo-blue rounded-full animate-spin opacity-70"></div>
            <div className="absolute inset-2 bg-light-bg rounded-full flex items-center justify-center">
                <BrainCircuitIcon className="w-10 h-10 text-brand-primary animate-pulse" />
            </div>
        </div>
        <p className="font-bold text-dark-text mt-6 text-xl">Running Diagnostics...</p>
        <p className="text-medium-text mt-1">Analyzing transactions, forecasting futures, and finding your top opportunities.</p>
    </div>
);

const InsufficientDataScreen: React.FC<{ setActiveView: (v: string) => void }> = ({ setActiveView }) => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-4 animate-fadeInUp">
        <CrownIcon className="w-24 h-24 text-gray-300" />
        <h1 className="text-2xl font-bold text-dark-text mt-4">Analysis Paused</h1>
        <p className="text-lg text-medium-text mt-2 max-w-lg mx-auto">Your financial mirror is still a bit foggy. The Money King requires at least 7 days of transactions to provide a sharp, accurate analysis.</p>
        <p className="text-medium-text mt-4">Please add more transactions to unlock your full financial picture.</p>
        <Button size="lg" className="mt-6" onClick={() => setActiveView('Track Money')}>Add Transactions</Button>
    </div>
);

const DashboardScreen: React.FC<{ analysis: KingAnalysis, setActiveView: (v: string) => void, name: string }> = ({ analysis, setActiveView, name }) => (
    <div className="space-y-6 pb-24 animate-fadeIn">
        <CrownSummary score={analysis.king_score} forecast={analysis.probabilistic_forecast} summary={analysis.summary_line.replace("{{firstName}}", name)} />
        <TopActions actions={analysis.top_actions} setActiveView={setActiveView} />
        <BlockersAndOpportunities blockers={analysis.blockers} opportunities={analysis.opportunities} setActiveView={setActiveView} />
        <ProbabilisticForecasts forecast={analysis.probabilistic_forecast} />
        <SensitivityAnalysis sensitivity={analysis.sensitivity} />
        <VisualSnapshot snapshot={analysis.visual_snapshot} />
        <LearningHub recs={analysis.learning_recs} setActiveView={setActiveView} />
        <ExportAndNextSteps setActiveView={setActiveView} />
    </div>
);
// #endregion

// #region Dashboard Sub-components
const CrownSummary: React.FC<{ score: KingAnalysis['king_score'], forecast: KingAnalysis['probabilistic_forecast'], summary: string }> = ({ score, forecast, summary }) => {
    const scoreColor = score.overall > 75 ? 'text-truvo-green' : score.overall > 50 ? 'text-yellow-500' : 'text-red-500';
    const subScores = [
        { label: 'Liquidity', value: score.liquidity },
        { label: 'Debt', value: score.debt_load },
        { label: 'Growth', value: score.growth },
        { label: 'Protection', value: score.protection },
    ];
    return (
        <Card className="bg-gray-800 text-white shadow-xl">
            <div className="text-center mb-4">
                <h2 className="font-bold text-lg">Money King Summary</h2>
                <p className="text-sm text-gray-300 h-10 flex items-center justify-center" key={summary}>"{summary}"</p>
            </div>
            <div className="flex justify-around items-center text-center">
                 <div>
                    <p className="text-xs text-gray-400">King Score</p>
                    <p className={`text-5xl font-bold ${scoreColor}`}>{score.overall}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-400">Freedom Date</p>
                    <p className="text-3xl font-bold">{format(parseISO(forecast.freedom_date_median), 'yyyy')}</p>
                    <p className="text-xs text-gray-400">({formatDistanceToNow(parseISO(forecast.freedom_date_median))} to go)</p>
                </div>
            </div>
             <div className="mt-4 pt-3 border-t border-white/20 grid grid-cols-4 gap-1 text-center">
                {subScores.map(s => (
                    <div key={s.label}>
                        <p className="text-xs text-gray-400">{s.label}</p>
                        <p className="font-bold text-lg">{s.value}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const TopActions: React.FC<{ actions: KingAnalysis['top_actions'], setActiveView: (v: string) => void }> = ({ actions, setActiveView }) => (
    <Card>
        <h3 className="font-bold text-lg">Your Top 3 Actions</h3>
        <p className="text-sm text-medium-text mb-3">These are the highest-impact steps you can take right now.</p>
        <div className="space-y-3">
            {actions.slice(0, 3).map(action => {
                const Icon = action.cta_payload.view === 'Debt Freedom' ? FlagIcon : action.cta_payload.view === 'Investing' ? RocketIcon : ShieldIcon;
                return (
                    <div key={action.id} className="p-3 rounded-lg bg-light-bg border border-gray-200">
                        <div className="flex items-start gap-3">
                            <Icon className="w-8 h-8 text-brand-primary flex-shrink-0 mt-1" />
                            <div>
                                <h4 className="font-semibold text-dark-text">{action.title}</h4>
                                <p className="text-xs text-medium-text mt-1">{action.why}</p>
                                <p className="text-xs font-bold text-truvo-green mt-1">{action.impact_estimate}</p>
                            </div>
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button size="sm" onClick={() => setActiveView(action.cta_payload.view)}>Take Action</Button>
                        </div>
                    </div>
                );
            })}
        </div>
    </Card>
);

const BlockersAndOpportunities: React.FC<{ blockers: KingAnalysis['blockers'], opportunities: KingAnalysis['opportunities'], setActiveView: (v: string) => void }> = ({ blockers, opportunities, setActiveView }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><TrendingDownIcon className="text-red-500"/>Weaknesses</h3>
            {blockers.map(b => (
                 <div key={b.id} className="p-2 border-b last:border-0">
                    <p className="font-semibold text-sm">{b.title} <span className="text-xs font-normal text-red-500">(Severity: {b.severity}/10)</span></p>
                    <p className="text-xs text-medium-text">{b.explain}</p>
                 </div>
            ))}
        </Card>
         <Card>
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><TrendingUpIcon className="text-truvo-green"/>Strengths</h3>
            {opportunities.map(o => (
                 <div key={o.id} className="p-2 border-b last:border-0">
                    <p className="font-semibold text-sm">{o.title}</p>
                    <p className="text-xs text-medium-text">Annual Gain: <span className="font-bold text-truvo-green">₹{o.expected_annual_gain.toLocaleString()}</span></p>
                 </div>
            ))}
        </Card>
    </div>
);

const ProbabilisticForecasts: React.FC<{ forecast: KingAnalysis['probabilistic_forecast'] }> = ({ forecast }) => {
    const data = {
        labels: ['Pessimistic (P10)', 'Median', 'Optimistic (P90)'],
        datasets: [{
            label: 'Years to Financial Freedom',
            data: [
                differenceInYears(parseISO(forecast.freedom_date_p10), new Date()),
                differenceInYears(parseISO(forecast.freedom_date_median), new Date()),
                differenceInYears(parseISO(forecast.freedom_date_p90), new Date()),
            ],
            backgroundColor: ['rgba(239, 68, 68, 0.6)', 'rgba(59, 178, 115, 0.6)', 'rgba(79, 195, 247, 0.6)'],
            borderColor: ['#EF4444', '#3BB273', '#4FC3F7'],
            borderWidth: 1,
        }],
    };
    return (
        <Card>
            <h3 className="font-bold text-lg mb-2">Probabilistic Forecasts</h3>
            <p className="text-sm text-medium-text mb-3">Your financial future is a story—let’s write the best version.</p>
            <div className="h-48"><Bar data={data} options={{ indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: 'Years' } } } }} /></div>
            <div className="grid grid-cols-2 gap-2 text-center mt-4">
                <p className="text-sm">10Y Net Worth: <span className="font-bold">₹{(forecast.net_worth_10y/100000).toFixed(1)}L</span></p>
                <p className="text-sm">20Y Net Worth: <span className="font-bold">₹{(forecast.net_worth_20y/100000).toFixed(1)}L</span></p>
            </div>
        </Card>
    );
};

const SensitivityAnalysis: React.FC<{ sensitivity: KingAnalysis['sensitivity'] }> = ({ sensitivity }) => {
    const data = {
        labels: sensitivity.map(s => s.input),
        datasets: [{
            label: 'Months Saved',
            data: sensitivity.map(s => s.impact_months_saved),
            backgroundColor: 'rgba(59, 178, 115, 0.6)',
            borderColor: '#3BB273',
            borderWidth: 1,
        }]
    }
    return (
        <Card>
            <h3 className="font-bold text-lg mb-2">Sensitivity Levers</h3>
            <p className="text-sm text-medium-text mb-3">Which actions move your freedom date the most?</p>
            <div className="h-48">
                <Bar data={data} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { title: { display: true, text: 'Months Saved' } } } }} />
            </div>
        </Card>
    );
};

const VisualSnapshot: React.FC<{ snapshot: KingAnalysis['visual_snapshot'] }> = ({ snapshot }) => {
    const pieData = {
        labels: snapshot.pie_data.map(d => d.label),
        datasets: [{ data: snapshot.pie_data.map(d => d.value), backgroundColor: ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292'], borderColor: '#fff', borderWidth: 2 }]
    };
    return (
        <Card>
            <h3 className="font-bold text-lg mb-2">Monthly Spending Snapshot</h3>
            <div className="h-48"><Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} /></div>
             <p className="text-center mt-4 text-sm">You have <span className="font-bold">{snapshot.liquidity_months.toFixed(1)} months</span> of liquidity.</p>
        </Card>
    );
};

const LearningHub: React.FC<{ recs: KingAnalysis['learning_recs'], setActiveView: (v: string) => void }> = ({ recs, setActiveView }) => (
    <Card>
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><BookOpenIcon />Knowledge is compound interest for your mind.</h3>
        <div className="space-y-2">
            {recs.map(rec => (
                <div key={rec.module_id} className="p-3 bg-light-bg rounded-lg cursor-pointer hover:bg-gray-200" onClick={() => setActiveView(rec.tool_link)}>
                    <p className="font-semibold text-sm">{rec.title} <span className="text-xs font-normal text-gray-500">({rec.level}, {rec.minutes} min)</span></p>
                    <p className="text-xs text-medium-text flex items-center gap-1 mt-1"><CheckCircleIcon className="w-3 h-3 text-brand-primary"/>{rec.micro_task}</p>
                </div>
            ))}
        </div>
    </Card>
);

const ExportAndNextSteps: React.FC<{ setActiveView: (v: string) => void }> = ({ setActiveView }) => (
    <div className="space-y-3 text-center">
        <Button variant="ghost"><DownloadIcon className="w-5 h-5 mr-2" />Download My King Report (PDF)</Button>
        <Button onClick={() => setActiveView('Profile')}>Plan Next Steps</Button>
    </div>
);
// #endregion

export default AIAnalysis;
