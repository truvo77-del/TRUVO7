

import React, { useState, useEffect } from 'react';
import { ShieldIcon } from './common/Icons';
import { Button } from './common/UI';

const SavingsIntro: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStage(1), 200),
            setTimeout(() => setStage(2), 1700),
            setTimeout(() => setStage(3), 3200),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[70vh] text-center p-4">
            <div className={`transition-all duration-1000 ${stage >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
                <ShieldIcon className="w-24 h-24 text-brand-primary" />
            </div>
            
            <h1 className={`text-2xl font-bold mt-4 transition-all duration-700 delay-500 ${stage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                Build Your Financial Shield First
            </h1>
            
            <p className={`text-lg text-medium-text mt-2 transition-all duration-700 delay-1000 max-w-md mx-auto ${stage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                Before chasing big dreams, it's crucial to build a strong financial foundation. An Emergency Fund is your personal safety net, protecting you from life's unexpected challenges—like job loss or medical bills—without derailing your progress.
            </p>

            <div className={`mt-8 transition-opacity duration-700 delay-[2000ms] ${stage >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                <p className="text-dark-text mb-4">It's not just money; it's peace of mind.</p>
                <Button size="lg" onClick={onComplete}>Let's Build My Shield</Button>
            </div>
        </div>
    );
};

export default SavingsIntro;