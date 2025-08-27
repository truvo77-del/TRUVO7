import { ETF, MutualFund } from '../types';

export const ALL_ETFS: ETF[] = [
    { 
        id: 'etf-niftybees', 
        name: 'NIFTYBEES', 
        friendlyName: 'Nippon India ETF Nifty 50 BeES',
        category: 'Large Cap',
        companyProfile: 'Top 50 Indian Companies',
        riskLevel: 'Low',
        deepLink: 'https://groww.in/etfs/nippon-india-etf-nifty-bees',
        expenseRatio: 0.05, 
        nav: 268.5, 
        returns1Y: 25.8, 
        returns5Y: 16.5, 
        returns10Y: 13.8,
        description: "This ETF mirrors the Nifty 50 index, giving you ownership in India's 50 largest and most established companies. It is the bedrock of most Indian portfolios, offering stable growth by tracking the broader market.",
        holdings: [
            { name: "HDFC Bank", percentage: 11.2 },
            { name: "Reliance Industries", percentage: 9.5 },
            { name: "ICICI Bank", percentage: 7.8 }
        ]
    },
    { 
        id: 'etf-juniorbees', 
        name: 'JUNIORBEES', 
        friendlyName: 'Nippon India ETF Nifty Next 50',
        category: 'Large Cap',
        companyProfile: 'Next 50 Indian Companies (51-100)',
        riskLevel: 'Medium',
        deepLink: 'https://groww.in/etfs/nippon-india-etf-nifty-next-50-junior-bees',
        expenseRatio: 0.15,
        nav: 715.3,
        returns1Y: 62.4,
        returns5Y: 20.1,
        returns10Y: 16.2,
        description: "This ETF focuses on the 'Nifty Next 50' index, which includes the 50 companies after the Nifty 50. These are strong contenders to become tomorrow's blue-chip stocks.",
        holdings: [
            { name: "Trent", percentage: 3.1 },
            { name: "Varun Beverages", percentage: 2.8 },
            { name: "Bharat Electronics", percentage: 2.7 }
        ]
    },
    { 
        id: 'etf-bankbees', 
        name: 'BANKBEES', 
        friendlyName: 'Nippon India ETF Nifty Bank BeES',
        category: 'Sectoral',
        companyProfile: 'Top 12 Indian Banks',
        riskLevel: 'Medium',
        deepLink: 'https://groww.in/etfs/nippon-india-etf-nifty-bank-bees',
        expenseRatio: 0.17,
        nav: 522.1,
        returns1Y: 19.5,
        returns5Y: 12.8,
        returns10Y: 14.5,
        description: "This ETF tracks the Nifty Bank Index, which comprises the most liquid and large Indian banking stocks. It is a good way to take a focused bet on the growth of the Indian economy.",
        holdings: [
            { name: "HDFC Bank", percentage: 28.1 },
            { name: "ICICI Bank", percentage: 22.9 },
            { name: "State Bank of India", percentage: 11.2 }
        ]
    },
    { 
        id: 'etf-mid150bees', 
        name: 'MID150BEES', 
        friendlyName: 'Nippon India ETF Nifty Midcap 150',
        category: 'Mid Cap',
        companyProfile: 'Top 150 Mid-Sized Companies',
        riskLevel: 'High',
        deepLink: 'https://groww.in/etfs/nippon-india-etf-nifty-midcap-150',
        expenseRatio: 0.25,
        nav: 212.8,
        returns1Y: 57.9,
        returns5Y: 24.5,
        returns10Y: 20.1,
        description: "Invests in 150 mid-sized companies. This fund offers higher growth potential than large-caps as these companies are in their expansion phase, aiming to become tomorrow's leaders.",
        holdings: [
            { name: "Max Healthcare Institute", percentage: 1.6 },
            { name: "Cummins India", percentage: 1.5 },
            { name: "The Indian Hotels Company", percentage: 1.4 }
        ]
    },
    { 
        id: 'etf-mon100', 
        name: 'MON100', 
        friendlyName: 'Motilal Oswal Nasdaq 100 ETF',
        category: 'International',
        companyProfile: 'Top 100 US Tech Companies',
        riskLevel: 'High',
        deepLink: 'https://groww.in/etfs/motilal-oswal-nasdaq-100-etf',
        expenseRatio: 0.54,
        nav: 168.2,
        returns1Y: 34.1,
        returns5Y: 22.5,
        returns10Y: 19.8,
        description: "Get exposure to the world's leading technology and growth companies, such as Apple, Microsoft, and Amazon, listed on the NASDAQ stock exchange in the US. Provides excellent geographical diversification.",
        holdings: [
            { name: "Microsoft Corp", percentage: 8.8 },
            { name: "Apple Inc", percentage: 7.5 },
            { name: "NVIDIA Corp", percentage: 6.2 }
        ]
    },
    {
        id: 'etf-cpse',
        name: 'CPSEETF',
        friendlyName: 'Nippon India ETF CPSE',
        category: 'Thematic',
        companyProfile: 'Select Public Sector Enterprises',
        riskLevel: 'High',
        deepLink: 'https://groww.in/etfs/nippon-india-etf-cpse',
        expenseRatio: 0.05,
        nav: 94.5,
        returns1Y: 105.2,
        returns5Y: 28.1,
        description: "Invests in a basket of Central Public Sector Enterprises (CPSEs). This thematic ETF is a way to invest in the growth story of India's public sector undertakings.",
        holdings: [
            { name: "Power Grid Corp", percentage: 19.8 },
            { name: "NTPC Ltd", percentage: 18.5 },
            { name: "Coal India", percentage: 15.2 }
        ]
    },
    // Add more ETFs from the user list here, creating realistic data
];

export const ALL_MFS: MutualFund[] = [
    { 
        id: 'mf-ppfc', 
        name: 'Parag Parikh Flexi Cap Fund',
        category: 'Flexi Cap',
        companyProfile: 'Mix of Indian & Global Companies',
        riskLevel: 'High',
        nav: 79.5, 
        returns1Y: 37.6, 
        returns5Y: 24.8, 
        returns10Y: 19.5,
        expenseRatio: 0.62,
        deepLink: 'https://groww.in/mutual-funds/parag-parikh-flexi-cap-fund-direct-growth',
        description: "A popular flexi-cap fund known for its value-investing approach and significant allocation to US tech stocks, providing geographical diversification.",
        holdings: [
            { name: "HDFC Bank", percentage: 7.8 },
            { name: "Alphabet Inc (Google)", percentage: 6.5 },
            { name: "Microsoft Corp", percentage: 5.8 }
        ]
    },
    { 
        id: 'mf-quant-small', 
        name: 'Quant Small Cap Fund',
        category: 'Small Cap',
        companyProfile: 'High-Growth Small Companies',
        riskLevel: 'High',
        nav: 288.1,
        returns1Y: 68.2,
        returns5Y: 45.1,
        returns10Y: 25.3,
        expenseRatio: 0.77,
        deepLink: 'https://groww.in/mutual-funds/quant-small-cap-fund-direct-growth',
        description: "An aggressive small-cap fund that aims for high growth by investing in small-sized companies with high potential. Suitable for investors with a high risk appetite.",
        holdings: [
            { name: "Reliance Industries", percentage: 9.2 },
            { name: "Jio Financial Services", percentage: 6.1 },
            { name: "IRB Infrastructure", percentage: 3.5 }
        ]
    },
    { 
        id: 'mf-icici-bluechip', 
        name: 'ICICI Prudential Bluechip Fund',
        category: 'Large Cap',
        companyProfile: 'Top 100 Indian Companies',
        riskLevel: 'Medium',
        nav: 105.2,
        returns1Y: 39.5,
        returns5Y: 19.1,
        returns10Y: 15.8,
        expenseRatio: 0.92,
        deepLink: 'https://groww.in/mutual-funds/icici-prudential-bluechip-fund-direct-plan-growth',
        description: "A large-cap fund that invests primarily in the top 100 companies in India by market capitalization, aiming for stable, long-term growth and wealth creation.",
        holdings: [
            { name: "ICICI Bank", percentage: 9.5 },
            { name: "Reliance Industries", percentage: 8.2 },
            { name: "Larsen & Toubro", percentage: 5.9 }
        ]
    },
    { 
        id: 'mf-nippon-small', 
        name: 'Nippon India Small Cap Fund',
        category: 'Small Cap',
        companyProfile: 'Diversified Small Companies',
        riskLevel: 'High',
        nav: 170.8,
        returns1Y: 55.4,
        returns5Y: 30.5,
        returns10Y: 26.2,
        expenseRatio: 0.75,
        deepLink: 'https://groww.in/mutual-funds/nippon-india-small-cap-fund-direct-growth',
        description: "One of the largest small-cap funds, it invests in a diversified portfolio of small-cap stocks, aiming to generate high capital appreciation over the long term.",
        holdings: [
            { name: "Tube Investments of India", percentage: 2.1 },
            { name: "HDFC Bank", percentage: 1.8 },
            { name: "Voltamp Transformers", percentage: 1.5 }
        ]
    },
    { 
        id: 'mf-hdfc-midcap', 
        name: 'HDFC Mid-Cap Opportunities Fund',
        category: 'Mid Cap',
        companyProfile: 'High-Quality Mid-Sized Companies',
        riskLevel: 'High',
        nav: 180.5,
        returns1Y: 53.1,
        returns5Y: 26.8,
        returns10Y: 21.5,
        expenseRatio: 0.84,
        deepLink: 'https://groww.in/mutual-funds/hdfc-mid-cap-opportunities-fund-direct-plan-growth',
        description: "A well-regarded mid-cap fund that focuses on investing in high-quality mid-sized companies with strong growth prospects and sustainable business models.",
        holdings: [
            { name: "The Indian Hotels Company", percentage: 2.8 },
            { name: "Max Financial Services", percentage: 2.5 },
            { name: "Bharat Forge", percentage: 2.4 }
        ]
    },
     { 
        id: 'mf-sbi-contra', 
        name: 'SBI Contra Fund',
        category: 'Flexi Cap',
        companyProfile: 'Undervalued Companies (Contrarian)',
        riskLevel: 'High',
        nav: 360.2,
        returns1Y: 48.2,
        returns5Y: 28.1,
        returns10Y: 20.3,
        expenseRatio: 0.72,
        deepLink: 'https://groww.in/mutual-funds/sbi-contra-fund-direct-growth',
        description: "This fund takes a contrarian investment approach, investing in stocks that are currently out of favor with the market but are believed to have long-term potential.",
        holdings: [
            { name: "HDFC Bank", percentage: 3.5 },
            { name: "GAIL (India) Ltd.", percentage: 3.1 },
            { name: "State Bank of India", percentage: 2.9 }
        ]
    }
    // Add more MFs from the user list here
];
