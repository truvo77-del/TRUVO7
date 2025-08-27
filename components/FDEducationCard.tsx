

import React from 'react';
import { Card, Button } from './common/UI';
import { CoinsIcon, TrendingDownIcon, TrendingUpIcon, ArrowRightIcon, CheckCircleIcon } from './common/Icons';

const FDEducationCard: React.FC = () => {
    // Constants for calculation
    const principal = 100000;
    const savingsRate = 0.03; // 3%
    const fdRate = 0.08;      // 8%
    const inflationRate = 0.06; // 6%

    // Calculations
    const finalSavingsValue = principal * (1 + savingsRate);
    const finalFdValue = principal * (1 + fdRate);
    
    const savingsPurchasingPower = finalSavingsValue / (1 + inflationRate);
    const fdPurchasingPower = finalFdValue / (1 + inflationRate);

    const formatINR = (num: number) => `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

    const handleExplore = () => {
        window.open('https://www.etmoney.com/fixed-deposits/all', '_blank', 'noopener,noreferrer');
    };

    const topFds = [
        { name: 'Bajaj Finance', rate: '8.85%', benefit: 'Highest Safety Rating' },
        { name: 'Shriram Finance', rate: '9.10%', benefit: 'Includes Senior Citizen Boost' }
    ];

    return (
        <Card className="shadow-lg">
            <h2 className="text-lg font-bold text-dark-text mb-2 flex items-center">
                <CoinsIcon className="w-5 h-5 mr-2 text-brand-secondary"/> Don't Let Inflation Eat Your Savings
            </h2>
            <p className="text-sm text-medium-text mb-4">
                See what happens to <span className="font-bold text-dark-text">{formatINR(principal)}</span> in one year with <span className="font-semibold text-red-500">{inflationRate * 100}% inflation</span>.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Savings Account */}
                <div className="space-y-2 p-4 rounded-xl border-2 border-dashed border-red-300 bg-red-50/50">
                    <h3 className="font-bold text-center text-red-800">In a Savings Account ({savingsRate * 100}%)</h3>
                    <div className="text-center py-2">
                        <p className="text-xs text-red-600">Your Money's Real Value</p>
                        <p className="text-4xl font-extrabold text-red-600 my-1">{formatINR(savingsPurchasingPower)}</p>
                        <p className="text-sm font-semibold text-red-500 flex items-center justify-center gap-1">
                            <TrendingDownIcon className="w-4 h-4" />
                            <span>Value Lost: {formatINR(principal - savingsPurchasingPower)}</span>
                        </p>
                    </div>
                </div>

                {/* Fixed Deposit */}
                <div className="space-y-2 p-4 rounded-xl border-2 border-green-400 bg-gradient-to-br from-green-50 to-green-100">
                    <h3 className="font-bold text-center text-green-800">In a Fixed Deposit ({fdRate * 100}%)</h3>
                    <div className="text-center py-2">
                        <p className="text-xs text-green-600">Your Money's Real Value</p>
                        <p className="text-4xl font-extrabold text-green-600 my-1">{formatINR(fdPurchasingPower)}</p>
                        <p className="text-sm font-semibold text-green-500 flex items-center justify-center gap-1">
                            <TrendingUpIcon className="w-4 h-4" />
                             <span>Value Gained: {formatINR(fdPurchasingPower - principal)}</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Recommendations */}
            <div className="mt-6">
                <h4 className="font-bold text-md text-dark-text mb-2">Top AI Recommended FDs</h4>
                <div className="space-y-2">
                    {topFds.map(fd => (
                        <div key={fd.name} onClick={handleExplore} className="flex items-center justify-between p-3 bg-light-bg rounded-lg cursor-pointer hover:bg-blue-50 border hover:border-blue-200 transition-all">
                            <div>
                                <p className="font-bold text-dark-text">{fd.name}</p>
                                <p className="text-xs text-medium-text flex items-center gap-1"><CheckCircleIcon className="w-3 h-3 text-truvo-green"/> {fd.benefit}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-lg font-bold text-brand-primary">{fd.rate} <span className="text-xs text-light-text">p.a.</span></p>
                                <span className="text-xs font-semibold text-brand-secondary">Explore</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
};

export default FDEducationCard;