import React, { useState, useEffect } from 'react';
import { UserData } from '../types';
import { Button, Input, Card } from './common/UI';
import { generateFinancialAnalysis, FinancialAnalysis } from '../services/geminiService';
import { TruvoLogo, LightbulbIcon } from './common/Icons';

interface OnboardingProps {
  onComplete: (data: UserData) => void;
  initialData: Partial<UserData>;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, initialData }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<FinancialAnalysis | null>(null);
  const [formData, setFormData] = useState<UserData>({
    name: initialData.name || '',
    email: initialData.email || '',
    accountType: initialData.name ? 'Standard' : 'Guest',
    monthlyIncome: 0,
    monthlyExpenses: 0,
    totalSavings: 0,
    totalDebt: 0,
    totalAssets: 0,
    financialFreedomGoal: 10000000, // Default goal in INR
  });

  useEffect(() => {
    // If name is pre-filled from registration, start at the financial questions
    if(initialData.name) {
      setStep(2);
    }
  }, [initialData.name]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value, }));
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsLoading(true);
      const result = await generateFinancialAnalysis(formData);
      setAnalysis(result);
      setIsLoading(false);
      setStep(step + 1); // Move to analysis view
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: // Ask for name only for guests
        return (
          <>
            <h2 className="text-2xl font-bold text-dark-text">Welcome to Truvo!</h2>
            <p className="text-medium-text mt-1 mb-4">What should we call you?</p>
            <Input label="Your Name" id="name" name="name" value={formData.name} onChange={handleNameChange} placeholder="e.g., Alex" autoFocus />
            <Button onClick={() => setStep(2)} disabled={!formData.name} className="w-full mt-6">Next</Button>
          </>
        );
      case 2:
        return (
          <>
            <h2 className="text-2xl font-bold text-dark-text">Your Monthly Cash Flow</h2>
            <p className="text-medium-text mt-1 mb-4">Let's look at your income and expenses.</p>
            <div className="space-y-4">
              <Input label="Monthly Income (₹)" id="monthlyIncome" name="monthlyIncome" type="number" value={formData.monthlyIncome || ''} onChange={handleChange} placeholder="e.g., 50000" />
              <Input label="Monthly Expenses (₹)" id="monthlyExpenses" name="monthlyExpenses" type="number" value={formData.monthlyExpenses || ''} onChange={handleChange} placeholder="e.g., 35000" />
            </div>
            <Button onClick={handleNext} className="w-full mt-6">Next</Button>
          </>
        );
      case 3:
        return (
          <>
            <h2 className="text-2xl font-bold text-dark-text">Your Financial Snapshot</h2>
             <p className="text-medium-text mt-1 mb-4">Tell us about your assets and debts.</p>
            <div className="space-y-4">
              <Input label="Total Savings (₹)" id="totalSavings" name="totalSavings" type="number" value={formData.totalSavings || ''} onChange={handleChange} placeholder="e.g., 100000" />
              <Input label="Total Investments / Assets (₹)" id="totalAssets" name="totalAssets" type="number" value={formData.totalAssets || ''} onChange={handleChange} placeholder="e.g., 250000" />
              <Input label="Total Debt (₹)" id="totalDebt" name="totalDebt" type="number" value={formData.totalDebt || ''} onChange={handleChange} placeholder="e.g., 80000" />
            </div>
            <Button onClick={handleNext} className="w-full mt-6">Analyze My Financial Health</Button>
          </>
        );
      case 4:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-dark-text">Your Financial Analysis</h2>
            {isLoading ? (
                <div className="flex flex-col justify-center items-center h-48">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
                    <p className="mt-4 text-medium-text">Our AI is analyzing your data...</p>
                </div>
            ) : analysis && (
              <div className="mt-4 text-left animate-fadeInUp">
                <p className="text-medium-text bg-blue-50 p-4 rounded-lg border border-blue-200">
                    {analysis.summary}
                </p>
                <div className="mt-4 bg-green-50 p-4 rounded-lg border border-green-200 flex items-start">
                    <LightbulbIcon className="h-6 w-6 text-brand-primary flex-shrink-0 mt-1" />
                    <div className="ml-3">
                        <h3 className="font-bold text-dark-text">Key Focus Area</h3>
                        <p className="text-medium-text">{analysis.focus}</p>
                    </div>
                </div>
              </div>
            )}
            <Button onClick={() => onComplete(formData)} disabled={isLoading} className="w-full mt-6">
              Go to my Dashboard
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  const totalSteps = initialData.name ? 3 : 4;
  const currentProgressStep = initialData.name ? step - 1 : step;

  return (
    <div className="min-h-screen flex items-center justify-center bg-light-bg p-4 animate-fadeIn">
      <Card className="w-full max-w-md mx-auto">
        <div className="flex justify-center mb-6">
            <TruvoLogo className="h-10" />
        </div>
        <div className="min-h-[320px]">
          {renderStep()}
        </div>
        {step < 4 && (
            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-8">
                <div className="bg-brand-primary h-1.5 rounded-full transition-all duration-500" style={{width: `${(currentProgressStep -1 )/(totalSteps - 1) * 100}%`}}></div>
            </div>
        )}
      </Card>
    </div>
  );
};

export default Onboarding;