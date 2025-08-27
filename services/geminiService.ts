

import { GoogleGenAI, Type, Chat } from "@google/genai";
import { UserData, BudgetCategory, RiskProfile, ETF, InvestmentPlan, ProtectionScore, DebtFreedomPlan, KingPlan, Asset, OptimizationPlanStep, DetailedInvestmentAnalysis, AIInsuranceRec, KingAnalysis, InsuranceProduct, FinancialLiteracyPlan, InsurancePlan, MutualFund, LearningModule, Debt, Liability } from '../types';
import { addYears } from 'date-fns/addYears';
import { addMonths } from 'date-fns/addMonths';
import { format } from 'date-fns/format';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Using mock responses.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || "mock_key" });

// Force mock mode to avoid API quota errors during development.
const useMock = true;

const mockDelay = (ms = 1500) => new Promise(resolve => setTimeout(resolve, ms));

export interface FinancialAnalysis {
    summary: string;
    focus: string;
}

export interface BudgetSuggestion {
    allocationTip: string;
    spendingReductionTip: string;

    challenge: string;
}

export interface SavingStrategy {
    title: string;
    description: string;
    type: 'action' | 'cut' | 'swap' | 'boost' | 'challenge';
}

export interface KingQuizAnswers {
    age: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    totalSavings: number;
    totalDebt: string;
    emergencyFund: string;
    primaryGoal: string;
    riskAppetite: string;
    dependents: number;
    autoTransfers: string;
}

export interface FinancialReport {
    executiveSummary: string;
    keyObservations: string[];
    strategicRecommendation: string;
}

export interface AdvancedAIResponse {
  responseText: string;
  action: 'add_transaction' | 'navigate' | 'answer' | 'add_to_goal';
  payload?: {
    transaction?: {
      type: 'income' | 'expense';
      amount: number;
      category: string;
      notes?: string;
    };
    navigationTarget?: string; // View name
    goalContribution?: {
        goalId: string;
        amount: number;
    }
  };
}


export interface PersonalizedBudgetInsight {
    positivePoint: string;
    improvementArea: string;
    actionableTip: string;
}

export interface WatchlistAnalysis {
  summary: string;
  suggestedAllocation: { category: string; percentage: number }[];
  rationale: string;
}

export interface KnowledgeCheck {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

export interface DebtPlanAdviceResponse {
    text: string;
    action?: {
        type: 'ACCELERATE';
        payload: { amount: number };
    };
}


export const generateFinancialAnalysis = async (userData: UserData): Promise<FinancialAnalysis> => {
  const { name, monthlyIncome, monthlyExpenses, totalDebt, totalSavings, totalAssets } = userData;
  console.log("Generating financial analysis for:", name);

  if (useMock) {
    await mockDelay(2500);
    const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;
    let summary = `Great start, ${name}! With an income of ₹${monthlyIncome} and expenses of ₹${monthlyExpenses}, your monthly cash flow is positive.`;
    let focus = "You're doing well! Your primary focus should be on optimizing your savings and investments to grow your assets further.";

    if (savingsRate < 10) {
        summary = `Okay, ${name}, we have a starting point. Your expenses are quite close to your income, which limits your ability to save.`;
        focus = `The first step is to create a budget to identify areas where you can reduce spending and increase your monthly savings.`;
    } else if (totalDebt > totalAssets) {
        summary = `Thanks for sharing, ${name}. You've built up some assets, but your debt is currently higher. This is a common situation we can definitely work on.`;
        focus = `Let's prioritize a debt-repayment strategy. Reducing high-interest debt is the fastest way to improve your financial health.`;
    }
    
    return { summary, focus };
  }
  
  try {
    const prompt = `Act as a friendly and encouraging AI financial coach for 'Truvo'. A new user, ${name}, has provided their initial data.
- Monthly Income: ₹${monthlyIncome}
- Monthly Expenses: ₹${monthlyExpenses}
- Total Savings: ₹${totalSavings}
- Total Assets/Investments: ₹${totalAssets}
- Total Debt: ₹${totalDebt}

Analyze this data and provide a brief, 1-2 sentence summary of their current financial situation. Then, provide a 1-sentence suggestion for their primary "Key Focus Area".
The tone should be positive and empowering, not judgmental. The goal is to make them feel understood and ready to take the next step.

Return the response as a simple JSON object with two keys: "summary" and "focus".`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            temperature: 0.6,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    focus: { type: Type.STRING },
                },
                required: ["summary", "focus"],
            }
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating financial analysis:", error);
    return {
        summary: `Welcome, ${name}! We're excited to have you. Every financial journey starts with a single step, and you've just taken yours.`,
        focus: "Let's begin by organizing your finances to create a clear path forward."
    };
  }
};

export const getAITipOfTheDay = async (userData: UserData): Promise<string[]> => {
    console.log("Fetching AI Tips of the Day...");
    
    if (useMock) {
        await mockDelay(800);
        const tips = [
            `Your savings rate is looking good, ${userData.name}! Consider automating a small weekly transfer to your 'Emergency Fund' to build it faster.`,
            "Review your 'Luxury Budget' from last month. Could you swap one expensive outing for a fun, free activity this month?",
            "You have a solid asset base. It might be time to review your investment allocation to ensure it aligns with your long-term goals.",
            "Did you know that paying an extra ₹1000 on your highest-interest debt could save you significant money over time?",
        ];
        return tips;
    }
    // ... Real API call would go here
    return ["Mock tip: Check your subscriptions for any you're not using."];
};

export const generatePersonalizedBudgetInsight = async (userData: UserData): Promise<PersonalizedBudgetInsight> => {
    await mockDelay();
    return {
        positivePoint: `Great job on keeping your 'Essential Budget' well-managed this month!`,
        improvementArea: `Your 'Luxury Budget' spending is slightly over budget. Let's see if we can find small trims.`,
        actionableTip: `Try setting a 'no-spend' challenge for one weekend. It's a fun way to save and discover free activities.`
    };
};

export const generateFinancialReport = async (userData: UserData): Promise<FinancialReport> => {
    await mockDelay(2000);
    return {
        executiveSummary: `Overall, your financial health is stable. You have a positive cash flow and are actively building assets. The primary area for optimization is accelerating debt repayment to free up more capital for investments.`,
        keyObservations: [
            "Monthly savings rate is approximately 25%, which is strong.",
            "Credit card debt carries a high interest rate, impacting cash flow.",
            "Emergency fund is partially funded but not yet at the 6-month target."
        ],
        strategicRecommendation: "Focus on the 'Avalanche' method for debt repayment: pay extra towards the credit card with the highest interest rate first. Simultaneously, continue your SIPs to not miss out on compounding."
    };
};

export const generateOptimizationPlan = async (userData: UserData): Promise<OptimizationPlanStep[]> => {
    await mockDelay(2500);
    return [
        { why: "A safety net is crucial.", what: "Automate a weekly transfer of ₹1,000 to your Emergency Fund.", actionText: "Go to Savings", actionView: "Savings Goals", icon: "ShieldIcon" },
        { why: "High interest is costly.", what: "Create a plan to aggressively pay down your highest-interest credit card debt.", actionText: "Tackle Debt", actionView: "Debt Freedom", icon: "FlagIcon" },
        { why: "Make your money work.", what: "Review your investment watchlist and consider starting a new SIP in a diversified ETF.", actionText: "Explore Investments", actionView: "Investing", icon: "RocketIcon" },
    ];
};

export const generateWatchlistAnalysis = async (watchlistedFunds: (ETF | MutualFund)[]): Promise<WatchlistAnalysis> => {
    await mockDelay();
    return {
        summary: `Your watchlist shows a strong inclination towards growth, with a good mix of Indian Large Caps and US Tech.`,
        suggestedAllocation: [
            { category: 'Large Cap', percentage: 40 },
            { category: 'International', percentage: 20 },
            { category: 'Mid Cap', percentage: 20 },
            { category: 'Thematic', percentage: 10 },
            { category: 'Sectoral', percentage: 10 },
        ],
        rationale: "This allocation provides a stable core with Indian large caps, high growth potential from mid-caps and US tech, and tactical exposure through thematic and sectoral funds. This balances risk and reward."
    };
};

export const findInvestmentPath = async (riskProfile: RiskProfile, monthlyIncome: number): Promise<InvestmentPlan> => {
    await mockDelay(2000);
    return {
        riskProfileSummary: "Aggressive Growth Investor",
        etfAllocations: [
            { etfId: 'etf-niftybees', percentage: 30 },
            { etfId: 'etf-mid150bees', percentage: 30 },
            { etfId: 'etf-mon100', percentage: 40 },
        ],
        suggestedSip: Math.round((monthlyIncome * 0.2) / 1000) * 1000,
        projections: { best: 15000000, average: 10000000, worst: 7000000 },
        rationale: "Based on your long-term horizon and high risk comfort, this portfolio is heavily weighted towards high-growth equity in both Indian and US markets.",
        confidenceScore: 85,
        actionPlan: ["Start a SIP with the suggested amount.", "Divide the SIP amount according to the allocation percentages.", "Review this plan annually or if your financial situation changes."],
        keyConsiderations: "This is an aggressive portfolio. Be prepared for short-term volatility. Do not panic sell during market downturns."
    };
};

export const generateInsuranceRecommendations = async (profile: UserData['insuranceProfile']): Promise<AIInsuranceRec[]> => {
    await mockDelay();
    const recs: AIInsuranceRec[] = [
        { productId: 'life_term_1cr', reason: "As the primary earner with dependents, a term life plan is crucial to secure your family's future.", recommendedCoverage: "₹1 Crore Cover" },
        { productId: 'health_comprehensive', reason: "To protect your savings from being wiped out by unforeseen medical emergencies.", recommendedCoverage: "₹10 Lakhs Family Floater" },
    ];
    if (profile?.familyStatus === 'Married with Kids') {
        recs.push({ productId: 'critical_illness', reason: "Provides a lump sum payout on diagnosis of major illnesses, which can help with non-medical expenses and loss of income during treatment.", recommendedCoverage: "₹25 Lakhs Cover" });
    }
    return recs;
};

export const getInsuranceChatResponse = async (query: string): Promise<string> => {
    await mockDelay(800);
    if (query.toLowerCase().includes("cover amount")) {
        return "Cover amount, or 'Sum Assured', is the total money the insurance company will pay out in case of a claim. For term life insurance, a good rule of thumb is 10-15 times your annual income.";
    }
    return `I can help with that. For "${query}", you should generally look for policies with comprehensive coverage. Would you like to know about term life or health insurance?`;
};

export const generateDebtFreedomPlan = async (userData: UserData): Promise<DebtFreedomPlan> => {
    await mockDelay(3000);
    const totalDebt = userData.debts?.reduce((sum, d) => sum + d.balance, 0) || 0;
    const freedomDate = addMonths(new Date(), 48).toISOString();
    return {
        freedomDate,
        debtLevel: 'High',
        debtLevelRationale: "Your total debt is significant compared to your income, but manageable with a plan.",
        recommendedStrategy: 'Avalanche',
        strategyRationale: "The Avalanche method (paying highest interest first) will save you the most money in the long run, given your high-interest credit card debt.",
        monthlyBreakdown: Array.from({ length: 48 }, (_, i) => ({
            month: (new Date().getMonth() + 1 + i) % 12 + 1,
            year: new Date().getFullYear() + Math.floor((new Date().getMonth() + i) / 12),
            payments: userData.debts?.map(d => ({ debtId: d.id, debtName: d.name, paymentAmount: d.minPayment + (i * 100), remainingBalance: d.balance - ((i + 1) * (d.minPayment + (i * 100))) })) || [],
            totalPayment: 23000 + (i * 300),
            interestPaid: 5000 - (i * 50),
            principalPaid: 18000 + (i * 350),
            totalRemainingBalance: totalDebt - ((i + 1) * 18000),
            monthlyFocus: i === 0 ? "Focus extra payments on HDFC Credit Card!" : undefined
        })),
        milestones: [
            { name: "First Card Paid Off!", description: "You've eliminated your first high-interest debt.", monthToAchieve: 12 },
            { name: "50% Debt-Free", description: "You're halfway to freedom!", monthToAchieve: 24 },
        ],
        advancedTips: {
            negotiationScript: "Hello, I'm a loyal customer and I'm finding it difficult to manage my payments. I'd like to discuss options for a lower interest rate...",
            sideHustleIdea: "Consider freelance writing or graphic design based on your skills.",
            expenseTip: "Pause all subscription services for one month and see which ones you truly miss."
        },
        totalInterestPaid: 150000,
        totalPrincipalPaid: totalDebt,
        totalInterestWithMinPayments: 250000,
    };
};

export const getDebtPlanAdvice = async (query: string, plan: DebtFreedomPlan, userData: UserData): Promise<DebtPlanAdviceResponse> => {
    await mockDelay(1200);
    if (query.toLowerCase().includes("faster") || query.toLowerCase().includes("accelerate")) {
        return {
            text: "Absolutely! The fastest way to get debt-free is to increase your monthly payments. Even a small amount can make a huge difference. Would you like me to run a simulation to see how an extra payment would change your freedom date?",
            action: { type: 'ACCELERATE', payload: { amount: Math.round((userData.monthlyIncome - userData.monthlyExpenses) * 0.1 / 1000) * 1000 } }
        };
    }
    return { text: `That's a good question. Based on your ${plan.recommendedStrategy} plan, the key is to focus all extra funds on the debt with the highest interest rate first.` };
};

export const generateFinancialLiteracyPlan = async (userData: UserData, answers: KingQuizAnswers): Promise<FinancialLiteracyPlan> => {
    await mockDelay(2500);
    return {
        headline: "Your path to financial royalty starts with a strong defense and a disciplined offense.",
        kingScore: 78,
        summary: "Your top priorities are to fully fund your emergency savings and create a concrete plan to tackle high-interest debt, which will unlock significant cash flow for investing.",
        prioritizedActions: [
            { icon: 'ShieldIcon', title: 'Solidify Your Emergency Fund', description: 'Complete your 6-month safety net.', actionView: 'Savings Goals' },
            { icon: 'FlagIcon', title: 'Launch Debt Freedom Plan', description: 'Commit to a strategy to eliminate high-interest debt.', actionView: 'Debt Freedom' },
            { icon: 'RocketIcon', title: 'Automate Your Investments', description: 'Set up automatic SIPs to build wealth consistently.', actionView: 'Investing' }
        ],
        roadmap: {
            '30day': ["Automate ₹5,000 weekly to your emergency fund.", "Finalize your debt payoff strategy (Avalanche/Snowball)."],
            '90day': ["Increase investment SIPs by 10%.", "Review and cut one recurring subscription."],
            '365day': ["Re-evaluate your insurance coverage.", "Aim to have one credit card fully paid off."]
        },
        projections: { netWorth: userData.totalAssets * 1.5, debtFreeDate: addMonths(new Date(), 48).toISOString() }
    };
};

export const generateKingAnalysis = async (userData: UserData): Promise<KingAnalysis> => {
    await mockDelay(3000);
    const freedomDate = addYears(new Date(), 8);
    return {
        summary_line: "{{firstName}}, you're building a solid foundation, but high-interest debt is the main dragon you need to slay to unlock your kingdom's full potential.",
        king_score: { overall: 68, liquidity: 75, debt_load: 45, growth: 80, protection: 70 },
        probabilistic_forecast: {
            freedom_date_median: freedomDate.toISOString(),
            freedom_date_p10: addYears(freedomDate, 5).toISOString(),
            freedom_date_p90: addYears(freedomDate, -2).toISOString(),
            net_worth_10y: 15000000,
            net_worth_20y: 50000000,
            simulations: 10000,
        },
        top_actions: [
            { id: '1', title: 'Aggressively Pay Down Credit Card Debt', why: 'Your credit card APR is likely over 30%, which is severely hampering your ability to build wealth.', impact_estimate: 'Saves ₹1,50,000+ in interest.', confidence: 99, cta_payload: { action: 'navigate', view: 'Debt Freedom', confirm_required: false, icon: 'FlagIcon' } },
            { id: '2', title: 'Complete Your 6-Month Emergency Fund', why: 'Your current fund covers ~3 months. A full 6-month fund provides a crucial safety net against job loss or emergencies.', impact_estimate: 'Achieve financial peace of mind.', confidence: 98, cta_payload: { action: 'navigate', view: 'Savings Goals', confirm_required: false, icon: 'ShieldIcon' } },
            { id: '3', title: 'Automate a SIP into a Nifty 50 Index Fund', why: 'Your investment growth is strong, but automating it ensures consistency and leverages rupee-cost averaging.', impact_estimate: 'Potential corpus of ₹1Cr+ in 20 years.', confidence: 95, cta_payload: { action: 'navigate', view: 'Investing', confirm_required: false, icon: 'RocketIcon' } },
        ],
        blockers: [{ id: 'b1', title: 'High-Interest Debt', severity: 9, explain: 'High APR debt acts like a wealth anchor.', unlock_cta: { action: 'navigate', view: 'Debt Freedom', confirm_required: false }, confidence: 99 }],
        opportunities: [{ id: 'o1', title: 'Increase SIP Contribution', expected_annual_gain: 50000, amount_involved: 5000, cta: { action: 'navigate', view: 'Investing', confirm_required: false }, urgency: 'medium', confidence: 90 }],
        sensitivity: [
            { input: 'Increase Savings Rate by 5%', impact_months_saved: 18, impact_rupees_saved: 250000, rank: 1 },
            { input: 'Reduce Debt Interest by 2%', impact_months_saved: 8, impact_rupees_saved: 80000, rank: 2 },
        ],
        scenario_comparisons: [],
        visual_snapshot: {
            pie_data: userData.budget?.map(b => ({ label: b.name, value: b.spent })) || [],
            debt_donut: userData.debts?.map(d => ({ debt_id: d.id, principal: d.balance, interest: d.interestRate })) || [],
            liquidity_months: 3.5,
            freedom_date_estimate: freedomDate.toISOString(),
        },
        learning_recs: [{ module_id: 'foundations_compounding', title: 'The Magic of Compounding', level: 'Beginner', minutes: 5, micro_task: 'Use the SIP calculator to see your future.', tool_link: 'Investing' }],
        assumptions: { inflation: 6, equity_return: 12, debt_rate_avg: 14 },
        confidence_score: 88
    };
};

export const generateAssetOptimizationSuggestions = async (assets: Asset[]): Promise<string[]> => {
    await mockDelay();
    return [
        "Your portfolio is heavily weighted towards Indian equities. Consider increasing your international exposure via a Nasdaq 100 ETF to diversify geographically.",
        "Your real estate asset provides stability. Ensure you account for maintenance and property taxes in your budget.",
        "With a significant allocation to crypto, be mindful of its volatility. Rebalancing profits into more stable assets periodically can lock in gains."
    ];
};

export const getAdvancedAIChatResponse = async (query: string, userData: UserData, history: any[]): Promise<AdvancedAIResponse> => {
    await mockDelay(1200);
    const lowerQuery = query.toLowerCase();

    // Regex for add transaction
    const transactionRegex = /(add|spent|got|received) (rs\.?|inr|₹)?\s*(\d+(\.\d+)?) (as|for|on) (.+)/;
    const match = lowerQuery.match(transactionRegex);

    if (match) {
        const amount = parseFloat(match[3]);
        const category = match[6].trim();
        const type = (match[1] === 'spent' || match[1] === 'add') ? 'expense' : 'income'; // Simple logic
        return {
            responseText: `Got it. Adding a ${type} of ₹${amount} for ${category}.`,
            action: 'add_transaction',
            payload: { transaction: { type, amount, category } }
        };
    }
    
    if (lowerQuery.includes("budget")) {
        return {
            responseText: "Sure, navigating you to your budget now.",
            action: 'navigate',
            payload: { navigationTarget: 'Budgeting' }
        };
    }

    if (lowerQuery.includes("add") && lowerQuery.includes("emergency fund")) {
        const amountMatch = lowerQuery.match(/(\d+)/);
        if (amountMatch) {
            const amount = parseFloat(amountMatch[0]);
            return {
                responseText: `Adding ₹${amount} to your Emergency Fund. Great job!`,
                action: 'add_to_goal',
                payload: { goalContribution: { goalId: 'emergency_fund', amount } }
            }
        }
    }

    return {
        responseText: "I can help with adding transactions, navigating, and answering questions. For example, 'Add 500 for groceries' or 'Show my savings'.",
        action: 'answer'
    };
};


export const generateKingPlan = async (userData: UserData, answers: KingQuizAnswers): Promise<KingPlan> => {
    await mockDelay(2500);
    
    const goalActions = {
        'Become Debt-Free': {
            why: `Because your primary goal is to become debt-free, creating a clear plan is the most powerful first step you can take.`,
            impact: 'Saves thousands in interest & reduces stress.'
        },
        'Retirement': {
             why: `Your goal is retirement, so automating investments is crucial to harness the power of compounding over the long term.`,
             impact: 'Builds a multi-crore portfolio over time.'
        },
        'Buy a Home': {
            why: `To buy a home, a strong emergency fund is vital. It acts as your financial bedrock, ensuring a down payment isn't derailed by surprises.`,
            impact: 'Achieve true financial peace of mind.'
        },
        'Build Net Worth': {
            why: `Since you want to build net worth, consistency is key. Automating investments removes emotion and ensures you're always growing your assets.`,
            impact: 'Builds a multi-crore portfolio over time.'
        }
    };
    
    const selectedGoal = answers.primaryGoal || 'Build Net Worth';

    return {
        summary_line: "{{firstName}}, your journey to financial royalty is clear: fortify your defenses with a strong emergency fund, conquer any high-interest debt, and then unleash your automated growth engine.",
        top_actions: [
            { id: '1', title: "Fortify Your Emergency Fund", why: "A strong emergency fund is the bedrock of any financial plan. It protects your primary goal from unexpected setbacks and gives you the confidence to invest.", impact_estimate: "Achieve true financial peace of mind.", cta_payload: { action: 'navigate', view: 'Savings Goals', icon: 'ShieldIcon' } },
            { id: '2', title: "Launch Debt Freedom Plan", why: goalActions[selectedGoal].why, impact_estimate: goalActions[selectedGoal].impact, cta_payload: { action: 'navigate', view: 'Debt Freedom', icon: 'FlagIcon' } },
            { id: '3', title: "Automate Your Investments", why: "Consistency is key to long-term growth. Automating your investments removes emotion and ensures you're always building your assets, even while you sleep.", impact_estimate: "Unlocks the power of compounding.", cta_payload: { action: 'navigate', view: 'Investing', icon: 'RocketIcon' } },
        ],
        roadmap: [
            { period: '30', items: [
                { id: 'r1', title: 'Automate weekly transfer to Emergency Fund', eta: '5 mins', impact: 'High: Your first line of defense.', cta: { text: 'Go', payload: {} }, checked: userData.isEmergencyFundComplete || false },
                { id: 'r2', title: 'Choose & commit to a debt payoff strategy (Snowball/Avalanche)', eta: '15 mins', impact: 'High: Gives your payments a purpose.', cta: { text: 'Go', payload: {} }, checked: !!userData.debtFreedomPlan },
            ]},
            { period: '90', items: [
                { id: 'r3', title: 'Set up your first automated investment (SIP)', eta: '10 mins', impact: 'High: Puts your wealth-building on autopilot.', cta: { text: 'Go', payload: {} }, checked: (userData.investments?.length || 0) > 0 },
                { id: 'r4', title: 'Review and cut one recurring subscription', eta: '20 mins', impact: 'Medium: Frees up cash for your goals.', cta: { text: 'Go', payload: {} }, checked: false },
            ]},
            { period: '365', items: [
                { id: 'r5', title: 'Review insurance coverage for life & health', eta: '1 hour', impact: 'High: Protects everything you build.', cta: { text: 'Go', payload: {} }, checked: userData.isFullyProtected || false },
                { id: 'r6', title: 'Plan your first portfolio review & rebalancing', eta: '30 mins', impact: 'Medium: Keeps your investments aligned with your goals.', cta: { text: 'Go', payload: {} }, checked: false },
            ]},
        ],
        learning_sources: [
            { id: 'ls1', title: "The Psychology of Money by Morgan Housel", type: 'Book', description: "The single best book to understand the human behavior behind financial decisions.", link: 'https://www.amazon.in/Psychology-Money-Morgan-Housel/dp/9390166268' },
            { id: 'ls2', title: "Zerodha Varsity", type: 'Newsletter', description: "The gold standard for learning the fundamentals of the stock market, for free.", link: 'https://zerodha.com/varsity/' },
            { id: 'ls3', title: "Pranjal Kamra on YouTube", type: 'YouTube', description: "Clear, no-nonsense videos on Indian stocks and personal finance.", link: 'https://www.youtube.com/@pranjalkamra' },
            { id: 'ls4', title: "The ET Money Show", type: 'Podcast', description: "Weekly podcast covering market trends, investment strategies, and financial news.", link: 'https://open.spotify.com/show/5BrB3bS2p5eYwLfl5t3x6v' },
        ],
        visual_snapshot: { pie_data: [], debt_donut: [], freedom_date: addYears(new Date(), 8).toISOString() },
        assumptions: { inflation: 6, equity_return: 12, debt_rate_avg: 14 },
        confidence_score: 92,
        freedom_visualization: {
            title: "Visualize Your Financial Freedom",
            scenario: "Imagine waking up on a Tuesday with no financial obligations. The day is yours. You could read, travel, or work on a passion project—not because you have to, but because you choose to. Every step in this plan gets you closer.",
            icon: "AwardIcon",
        }
    };
};

export const generatePersonalizedLearningContent = async (module: LearningModule, userData: UserData): Promise<string> => {
    await mockDelay(800);
    return `Hi ${userData.name}! Let's talk about ${module.title}. Given your goal to build wealth, understanding this concept is crucial. It's like planting a tree: the best time was 20 years ago, the second best time is today. This module will show you how to plant your financial tree.`;
};

export const generateKnowledgeCheckQuestion = async (module: LearningModule): Promise<KnowledgeCheck> => {
    await mockDelay(1000);
    return {
        question: `What is the most important factor for maximizing compounding?`,
        options: ["The amount of money invested", "The interest rate", "The time the money is invested", "The type of asset"],
        correctAnswer: "The time the money is invested",
        explanation: "While all factors are important, time has the most dramatic effect on compounding due to its exponential nature. Starting early is your biggest advantage!"
    };
};