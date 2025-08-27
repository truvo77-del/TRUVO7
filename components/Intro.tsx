
import React, { useEffect, useState } from 'react';
import { TruvoLogo } from './common/Icons';

interface IntroProps {
  onAnimationEnd: () => void;
}

const Intro: React.FC<IntroProps> = ({ onAnimationEnd }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 500),   // Logo appears
      setTimeout(() => setStage(2), 2000),  // Tagline 1 appears
      setTimeout(() => setStage(3), 3500),  // Tagline 2 appears
      setTimeout(onAnimationEnd, 5000), // Move to next screen
    ];

    return () => timers.forEach(clearTimeout);
  }, [onAnimationEnd]);

  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-light-bg overflow-hidden">
      <div className={`transition-all duration-1000 ${stage >= 1 ? 'opacity-100' : 'opacity-0'}`}>
        <TruvoLogo className="h-20 animate-glow" />
      </div>

      <div className="mt-8 text-center px-4">
        <p className={`text-xl md:text-2xl font-semibold text-medium-text transition-opacity duration-700 ${stage >= 2 ? 'opacity-100' : 'opacity-0'}`}>
          Manage Money. Build Assets. Live Free.
        </p>
        <p className={`mt-4 text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary transition-opacity duration-700 delay-500 ${stage >= 3 ? 'opacity-100' : 'opacity-0'}`}>
          Your AI Partner to Financial Freedom.
        </p>
      </div>
    </div>
  );
};

export default Intro;
