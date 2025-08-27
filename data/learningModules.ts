

import { LearningModule } from '../types';

export const LEARNING_MODULES: LearningModule[] = [
    // Foundations
    { 
        id: 'foundations_compounding', 
        title: "The Magic of Compounding", 
        category: 'Foundations',
        level: 'Beginner',
        description: "Understand the single most powerful concept in finance that Albert Einstein called the 'eighth wonder of the world'.", 
        icon: 'SproutIcon',
        keyTakeaways: [
            "Compounding is your money earning money on itself.",
            "Time is your most valuable asset, not timing the market.",
            "Small, consistent investments grow into large sums over decades."
        ],
        microTask: {
            text: "See compounding in action. Calculate how a small SIP can grow into a large corpus over time.",
            actionView: "Investing",
            tool: "SIP Calculator"
        }
    },
    { 
        id: 'foundations_etf_mf', 
        title: "What are ETFs & Mutual Funds?", 
        category: 'Foundations',
        level: 'Beginner',
        description: "Learn about these powerful, diversified investment tools that are perfect for beginners.", 
        icon: 'PieChartIcon',
        keyTakeaways: [
            "They allow you to buy hundreds of stocks in a single transaction.",
            "ETFs trade like stocks, while Mutual Fund prices are set daily.",
            "Diversification through these funds is the easiest way to reduce risk."
        ],
        microTask: {
            text: "You've learned the basics. Now, explore real-world ETFs and Mutual Funds available for you to invest in.",
            actionView: "Investing",
        }
    },
    { 
        id: 'foundations_risk', 
        title: "Managing Risk & Diversification", 
        category: 'Foundations',
        level: 'Beginner',
        description: "Don't put all your eggs in one basket. Learn the core principle of spreading risk to protect your capital.", 
        icon: 'ShieldIcon',
        keyTakeaways: [
            "Diversification means spreading investments across different assets.",
            "It helps cushion your portfolio from a downturn in any single stock.",
            "A mix of stocks, gold, and international equities is a common strategy."
        ],
    },

    // Advanced
    { 
        id: 'advanced_sips', 
        title: "The Power of SIPs (Systematic Investing)", 
        category: 'Advanced',
        level: 'Intermediate',
        description: "Discover how small, regular investments build massive wealth through discipline and rupee cost averaging.", 
        icon: 'ClockIcon',
        hasLab: true,
        keyTakeaways: [
            "SIPs automate the habit of investing, removing emotion.",
            "Rupee Cost Averaging means you buy more when prices are low.",
            "Consistency is more important than the amount invested."
        ],
        microTask: {
            text: "Calculate the potential future value of a monthly SIP. See how adjusting the amount changes your outcome.",
            actionView: "Investing",
            tool: "SIP Calculator"
        }
    },
    { 
        id: 'advanced_allocation', 
        title: "Asset Allocation Strategies", 
        category: 'Advanced',
        level: 'Intermediate',
        description: "Learn about the most important decision for your portfolio's success: how to divide your money.", 
        icon: 'CompareIcon',
        hasLab: true,
        keyTakeaways: [
            "Asset allocation accounts for over 90% of portfolio returns.",
            "Your allocation should depend on your age, goals, and risk tolerance.",
            "Rebalancing your portfolio periodically is key to staying on track."
        ],
    },
     { 
        id: 'advanced_index', 
        title: "Index Investing: The Simple Path to Wealth", 
        category: 'Advanced',
        level: 'Advanced',
        description: "Why trying to beat the market is a loser's game, and how buying the whole market is a winning strategy.", 
        icon: 'TrendingUpIcon',
        keyTakeaways: [
            "Index funds consistently outperform most active fund managers.",
            "They offer broad diversification at an extremely low cost.",
            "It's a 'set it and forget it' strategy endorsed by Warren Buffett."
        ],
        microTask: {
            text: "Explore low-cost Large Cap Index ETFs that track the Nifty 50.",
            actionView: "Investing",
        }
    },

    // Market Analysis
    { 
        id: 'analysis_bull_bear', 
        title: "Bull vs. Bear Markets", 
        category: 'Market Analysis',
        level: 'Intermediate',
        description: "Learn to identify market cycles and understand how to react (or not react) during them.", 
        icon: 'TrendingUpIcon',
        keyTakeaways: [
            "Bull markets are periods of rising prices and optimism.",
            "Bear markets are periods of falling prices and pessimism.",
            "Long-term investors see bear markets as buying opportunities."
        ],
    },

    // Channels & Articles - No micro-tasks for these
    { 
        id: 'external_pranjal', 
        title: "Pranjal Kamra", 
        category: 'Channels & Articles',
        level: 'Beginner',
        description: "Practical insights on stock market and personal finance.", 
        icon: 'YouTubeIcon',
        keyTakeaways: ["Practical analysis of Indian stocks.", "Focus on long-term value investing.", "Regular updates on market trends."],
        externalLink: 'https://www.youtube.com/@pranjalkamra'
    },
    { 
        id: 'external_varsity', 
        title: "Zerodha Varsity", 
        category: 'Channels & Articles',
        level: 'Intermediate',
        description: "A comprehensive, structured guide from one of India's best sources.", 
        icon: 'BookOpenIcon',
        keyTakeaways: ["In-depth modules on fundamental and technical analysis.", "Structured learning from basics to advanced.", "Considered the gold standard for free financial education in India."],
        externalLink: 'https://zerodha.com/varsity/'
    },
];


export const BADGE_CRITERIA: Record<string, string[]> = {
    "Foundations Certified": ['foundations_compounding', 'foundations_etf_mf', 'foundations_risk'],
    "Strategy Pro": ['advanced_sips', 'advanced_allocation', 'advanced_index'],
};
