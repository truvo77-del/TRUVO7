

export type BudgetGroup = 'Essential Budget' | 'Asset Budget' | 'Luxury Budget';

export interface BudgetCategory {
  id: string;
  name: string;
  budget: number;
  spent: number;
  icon: string; // Icon name as a string
  group: BudgetGroup;
  frequency?: 'monthly' | 'weekly' | 'yearly' | 'once';
  isRecurring?: boolean;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  icon: string;
  date: string;
  notes?: string;
  budgetId?: string; // Link to budget category for expenses
}

export interface SavingsGoal {
  id:string;
  name: string;
  icon: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string; // Optional target date as ISO string
  savingMethod?: 'Liquid FD' | 'Short-term FD' | 'Long-term FD';
  interestRate?: number;
  provider?: string;
  autoSavePercentage?: number;
}

export interface Investment {
    etfId: string;
    type: 'Lumpsum' | 'SIP';
    amount: number;
    date: string;
}

export interface InsurancePlan {
    id: string;
    type: 'Term Life' | 'Health' | 'Personal Accident' | 'Critical Illness';
    provider: string;
    sumAssured: number;
    annualPremium: number;
    deepLink: string;
}

export interface ProtectionScore {
    score: number; // 0-100
    coverageGap: number; // in INR
    recommendationText: string;
    riskScenario: string;
    subScores: {
        life: number;
        health: number;
        disability: number;
        criticalIllness: number;
    };
    timeToCollapse: {
        value: number;
        unit: 'Years' | 'Months' | 'Days';
    };
}

export interface Debt {
    id: string;
    name: string;
    balance: number;
    interestRate: number;
    minPayment: number;
    type: 'Credit Card' | 'Personal Loan' | 'Home Loan' | 'Auto Loan';
}

export interface DebtFreedomPlan {
    freedomDate: string; // ISO string
    debtLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
    debtLevelRationale: string;
    recommendedStrategy: 'Avalanche' | 'Snowball' | 'Hybrid';
    strategyRationale: string;
    monthlyBreakdown: Array<{
        month: number; // e.g., 7 for July
        year: number;
        payments: Array<{
            debtId: string;
            debtName: string;
            paymentAmount: number;
            remainingBalance: number;
        }>;
        totalPayment: number;
        interestPaid: number;
        principalPaid: number;
        totalRemainingBalance: number;
        monthlyFocus?: string;
    }>;
    milestones: Array<{
        name: string;
        description: string;
        monthToAchieve: number; // Month number (e.g., 3rd month of the plan)
    }>;
    advancedTips: {
        negotiationScript: string;
        sideHustleIdea: string;
        expenseTip: string;
    };
    totalInterestPaid: number;
    totalPrincipalPaid: number;
    totalInterestWithMinPayments: number;
}

export interface KingPlan {
  summary_line: string;
  top_actions: Array<{id: string, title: string, why: string, impact_estimate: string, cta_payload: { action: string, view: string, [key: string]: any }}>;
  roadmap: Array<{period: '30' | '90' | '365', items: Array<{id: string, title: string, eta: string, impact: string, cta: { text: string, payload: any }, checked: boolean}>}>;
  learning_sources: Array<{id: string, title: string, type: 'YouTube' | 'Podcast' | 'Newsletter' | 'Book', description: string, link: string}>;
  visual_snapshot: { pie_data: Array<{ label: string, value: number }>, debt_donut: Array<{ label: string, value: number }>, freedom_date: string };
  assumptions: { inflation: number, equity_return: number, debt_rate_avg: number };
  confidence_score: number;
  freedom_visualization: {
      title: string;
      scenario: string;
      icon: string;
  }
}

export interface KingAnalysis {
  summary_line: string;
  king_score: { overall: number; liquidity: number; debt_load: number; growth: number; protection: number };
  probabilistic_forecast: {
    freedom_date_median: string; // "YYYY-MM-DD"
    freedom_date_p10: string; // "YYYY-MM-DD"
    freedom_date_p90: string; // "YYYY-MM-DD"
    net_worth_10y: number;
    net_worth_20y: number;
    simulations: number;
  };
  top_actions: Array<{ 
    id: string; 
    title: string; 
    why: string; 
    impact_estimate: string; 
    confidence: number; 
    cta_payload: { action: string, view: string, [key: string]: any, confirm_required: boolean } 
  }>;
  blockers: Array<{ 
    id: string; 
    title: string; 
    severity: number; 
    explain: string; 
    unlock_cta: { action: string, view: string, [key: string]: any, confirm_required: boolean };
    confidence: number;
  }>;
  opportunities: Array<{ 
    id: string; 
    title: string; 
    expected_annual_gain: number;
    amount_involved: number;
    cta: { action: string, view: string, [key: string]: any, confirm_required: boolean };
    urgency: 'low' | 'medium' | 'high';
    confidence: number;
  }>;
  sensitivity: Array<{ input: string; impact_months_saved: number; impact_rupees_saved: number; rank: number }>;
  scenario_comparisons: Array<{ scenario_id: string; label: string; freedom_date: string; net_worth_10y: number }>;
  visual_snapshot: {
    pie_data: Array<{ label: string; value: number }>;
    debt_donut: Array<{ debt_id: string; principal: number; interest: number }>;
    liquidity_months: number;
    freedom_date_estimate: string; // "YYYY-MM-DD"
  };
  learning_recs: Array<{ 
    module_id: string; 
    title: string; 
    level: 'Beginner' | 'Intermediate' | 'Pro'; 
    minutes: number; 
    micro_task: string; 
    tool_link: string; // Corresponds to a view in the app
  }>;
  assumptions: { inflation: number; equity_return: number; debt_rate_avg: number };
  confidence_score: number;
}


export interface Asset {
  id: string;
  name: string;
  type: 'Stocks' | 'Mutual Funds' | 'Real Estate' | 'Gold' | 'Crypto' | 'Other';
  currentValue: number;
  quantity?: number; // e.g., number of shares or grams of gold
}

export interface Liability {
  id: string;
  name: string;
  type: 'Credit Card' | 'Loan' | 'Mortgage' | 'Other';
  amount: number;
}

export interface OptimizationPlanStep {
    why: string;
    what: string;
    actionText: string;
    actionView: string; // The view to navigate to, e.g., 'Savings Goals'
    icon: string; // Icon name as a string
}

export interface VirtualInvestment {
    fundId: string;
    fundType: 'ETF' | 'MF';
    units: number;
    purchasePrice: number;
    purchaseDate: string;
}

export interface DetailedInvestmentAnalysis {
    title: string;
    summary: string;
    positivePoints: string[];
    areasForImprovement: string[];
    actionableSteps: string[];
}

export interface InsuranceProduct {
    id: string;
    name: string;
    type: 'Life' | 'Health' | 'Vehicle' | 'Property' | 'Travel' | 'Business';
    description: string;
    keyFeatures: string[];
    icon: string; // Icon name as a string
    coverage?: string;
    premiumExample?: string;
    policybazaarLink: string;
}

export interface AIInsuranceRec {
    productId: string;
    reason: string;
    recommendedCoverage?: string;
}

export interface UserData {
  name:string;
  email?: string;
  phone?: string;
  accountType?: 'Guest' | 'Standard';
  monthlyIncome: number;
  monthlyExpenses: number;
  totalSavings: number;
  totalDebt: number;
  initialTotalDebt?: number;
  totalAssets: number;
  assets?: Asset[];
  liabilities?: Liability[];
  financialFreedomGoal: number;
  budget?: BudgetCategory[];
  transactions?: Transaction[];
  savingsGoals?: SavingsGoal[];
  investments?: Investment[];
  watchlist?: string[];
  insurancePolicies?: InsurancePlan[];
  isFullyProtected?: boolean;
  isEmergencyFundComplete?: boolean;
  debts?: Debt[];
  debtFreedomWhy?: string;
  debtFreedomPlan?: DebtFreedomPlan;
  completedMonths?: number;
  kingPlan?: KingPlan;
  kingAnalysis?: KingAnalysis;
  completedModules?: string[]; // e.g., ['emergency_fund', 'compounding']
  earnedBadges?: string[]; // e.g., ['Safety First', 'Debt Slayer']
  virtualPortfolio?: VirtualInvestment[];
  completedLearningModules?: string[];
  masteredLearningModules?: string[];
  financialLiteracyPlan?: FinancialLiteracyPlan;

  // New Insurance fields
  insuranceProfile?: {
      age: number;
      income: number;
      familyStatus: 'Single' | 'Married' | 'Married with Kids';
      dependents: number;
      hasExisting: boolean;
      goals: string[];
  };
  insuranceOnboardingComplete?: boolean;
  savedInsurancePlans?: string[]; // array of product IDs
}

export interface ETF {
  id: string;
  name: string;
  friendlyName: string;
  category: 'Index' | 'Sectoral' | 'Gold' | 'International' | 'Thematic' | 'Small Cap' | 'Large Cap' | 'Mid Cap';
  companyProfile: string; // e.g., "Top 50 Indian Companies"
  riskLevel: 'Low' | 'Medium' | 'High';
  deepLink: string;
  expenseRatio: number;
  nav: number;
  returns1Y: number;
  returns5Y: number;
  returns10Y?: number;
  returns15Y?: number;
  description: string;
  holdings: { name: string; percentage: number }[];
}

export interface MutualFund {
    id: string;
    name: string;
    category: 'Debt' | 'Equity' | 'Hybrid' | 'Index' | 'Thematic' | 'Large Cap' | 'Mid Cap' | 'Small Cap' | 'Flexi Cap';
    companyProfile: string;
    riskLevel: 'Low' | 'Medium' | 'High';
    nav: number;
    returns1Y: number;
    returns5Y: number;
    returns10Y?: number;
    returns15Y?: number;
    expenseRatio: number;
    deepLink: string;
    description: string;
    holdings: { name: string; percentage: number }[];
}

export type LearningCategory = 'Foundations' | 'Advanced' | 'Market Analysis' | 'Channels & Articles';

export interface LearningModule {
    id: string;
    title: string;
    category: LearningCategory;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    description: string;
    icon: string;
    keyTakeaways: string[];
    microTask?: {
        text: string;
        actionView?: string; // View to navigate to
        tool?: string; // Specific tool in a view, e.g., 'SIP Calculator'
    };
    externalLink?: string;
    hasLab?: boolean;
}


export interface RiskProfile {
  age: number;
  duration: '1-3 years' | '3-7 years' | '7+ years';
  comfort: 'Low' | 'Medium' | 'High';
  goalType: 'Retirement' | 'Wealth Growth' | 'Education' | 'Other';
}

export interface InvestmentPlan {
    riskProfileSummary: string; // e.g., "Aggressive Growth Investor"
    etfAllocations: { etfId: string; percentage: number }[];
    suggestedSip: number;
    projections: {
        best: number;
        average: number;
        worst: number;
    };
    rationale: string;
    confidenceScore: number;
    actionPlan: string[];
    keyConsiderations: string;
}

export interface FinancialLiteracyPlan {
  headline: string;
  kingScore: number;
  summary: string;
  prioritizedActions: Array<{
    icon: string;
    title: string;
    description: string;
    actionView: string;
  }>;
  roadmap: {
    '30day': string[];
    '90day': string[];
    '365day': string[];
  };
  projections: {
    netWorth: number;
    debtFreeDate: string;
  };
}