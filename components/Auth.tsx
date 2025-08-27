import React, { useState } from 'react';
import { Card, Button, Input } from './common/UI';
import { TruvoLogo, GoogleIcon, AppleIcon, MailIcon, KeyIcon, EyeIcon, EyeOffIcon, UserIcon } from './common/Icons';
import { UserData, Asset, BudgetCategory } from '../types';

interface AuthProps {
    onLogin: (data: UserData) => void;
    onRegister: (data: Partial<UserData>) => void;
    onGuest: () => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onRegister, onGuest }) => {
    const [isLogin, setIsLogin] = useState(true);

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-light-bg p-4 animate-fadeIn">
            <div className="text-center mb-8">
                <TruvoLogo className="h-16 animate-glow mx-auto" />
                <h1 className="text-3xl font-bold text-dark-text mt-4">Welcome to Your Kingdom</h1>
                <p className="text-medium-text mt-1">Take control of your financial destiny.</p>
            </div>
            <Card className="w-full max-w-sm shadow-lifted">
                {isLogin ? <LoginForm onLogin={onLogin} /> : <RegisterForm onRegister={onRegister} />}
                
                <div className="mt-6 text-center">
                    <p className="text-sm text-medium-text">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-brand-primary hover:underline">
                            {isLogin ? "Register" : "Login"}
                        </button>
                    </p>
                </div>

                <div className="relative flex py-5 items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink mx-4 text-light-text text-sm">OR</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                <div className="space-y-3">
                    <Button variant="social"><GoogleIcon className="mr-3" /> Continue with Google</Button>
                    <Button variant="social"><AppleIcon className="mr-3" /> Continue with Apple</Button>
                    <Button variant="ghost" className="w-full" onClick={onGuest}>Continue as Guest</Button>
                </div>
            </Card>
        </div>
    );
}

const LoginForm: React.FC<{ onLogin: (data: UserData) => void }> = ({ onLogin }) => {
    const [showPassword, setShowPassword] = useState(false);
    
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const email = formData.get('email') as string;
        
        const budget: BudgetCategory[] = [
          { id: '1', name: 'Housing', budget: 120000, spent: 116000, icon: 'HouseIcon', group: 'Essential Budget' },
          { id: '2', name: 'Food', budget: 48000, spent: 36000, icon: 'UtensilsIcon', group: 'Essential Budget' },
          { id: '3', name: 'Transport', budget: 24000, spent: 20000, icon: 'CarIcon', group: 'Essential Budget' },
          { id: '4', name: 'Utilities', budget: 16000, spent: 14400, icon: 'ZapIcon', group: 'Essential Budget' },
          { id: '6', name: 'Healthcare', budget: 12000, spent: 4000, icon: 'HeartPulseIcon', group: 'Essential Budget' },
          { id: '7', name: 'Debt Payments', budget: 32000, spent: 32000, icon: 'ShieldIcon', group: 'Essential Budget' },
          { id: '8', name: 'Investments', budget: 40000, spent: 40000, icon: 'ChartIcon', group: 'Asset Budget' },
          { id: '5', name: 'Entertainment', budget: 20000, spent: 20800, icon: 'TicketIcon', group: 'Luxury Budget' },
          { id: '9', name: 'Miscellaneous', budget: 12000, spent: 4800, icon: 'FileTextIcon', group: 'Luxury Budget' },
        ];
        
        const monthlyExpenses = budget.reduce((acc, cat) => acc + cat.spent, 0);
        
        const savingsGoals = [
            { id: 'emergency_fund', name: 'Emergency Fund', icon: 'ShieldIcon', targetAmount: monthlyExpenses * 6, currentAmount: 680000, savingMethod: 'Liquid FD' as 'Liquid FD', interestRate: 6.5, provider: 'Quantum' },
            { id: 'vacation_japan', name: 'Trip to Japan', icon: 'PlaneIcon', targetAmount: 640000, currentAmount: 200000, savingMethod: 'Short-term FD' as 'Short-term FD', interestRate: 7.2, provider: 'Bajaj Finance' },
        ];

        const transactions = [
            { id: 't1', type: 'income' as 'income', category: 'Salary', amount: 400000, icon: 'BriefcaseIcon', date: '2024-07-01' },
            ...budget.map(cat => ({
                id: `t-exp-${cat.id}`,
                type: 'expense' as 'expense',
                category: cat.name,
                amount: cat.spent,
                icon: cat.icon,
                date: '2024-07-15',
                budgetId: cat.id
            }))
        ];

        const insurancePolicies = [
            { id: 'ins1', type: 'Term Life' as 'Term Life', provider: 'HDFC Life', sumAssured: 10000000, annualPremium: 15000, deepLink: '#' },
            { id: 'ins2', type: 'Health' as 'Health', provider: 'Star Health', sumAssured: 1000000, annualPremium: 12000, deepLink: '#' },
            { id: 'ins3', type: 'Personal Accident' as 'Personal Accident', provider: 'ICICI Lombard', sumAssured: 5000000, annualPremium: 5000, deepLink: '#' },
        ];
        
        const debts = [
            { id: 'd1', name: 'HDFC Credit Card', balance: 80000, interestRate: 36, minPayment: 4000, type: 'Credit Card' as 'Credit Card' },
            { id: 'd2', name: 'Bajaj Personal Loan', balance: 250000, interestRate: 14, minPayment: 8000, type: 'Personal Loan' as 'Personal Loan' },
            { id: 'd3', name: 'Car Loan', balance: 450000, interestRate: 9, minPayment: 11000, type: 'Auto Loan' as 'Auto Loan' }
        ];

        const totalDebt = debts.reduce((sum, d) => sum + d.balance, 0);
        
        const investments = [
            { etfId: 'etf1', type: 'Lumpsum' as 'Lumpsum', amount: 1200000, date: '2023-01-15' },
            { etfId: 'etf3', type: 'SIP' as 'SIP', amount: 25000, date: '2024-07-01' },
            { etfId: 'etf4', type: 'SIP' as 'SIP', amount: 25000, date: '2024-07-01' },
        ];

        const assets: Asset[] = [
            { id: 'a1', name: 'Nippon India ETF Nifty Bees', type: 'Stocks', currentValue: 1250000, quantity: 4800 },
            { id: 'a2', name: 'Motilal Oswal Nasdaq 100 ETF', type: 'Stocks', currentValue: 450000, quantity: 300 },
            { id: 'a3', name: 'Parag Parikh Flexi Cap', type: 'Mutual Funds', currentValue: 800000, quantity: 10000 },
            { id: 'a4', name: 'Digital Gold', type: 'Gold', currentValue: 500000, quantity: 70 },
            { id: 'a5', name: 'Bengaluru Apartment', type: 'Real Estate', currentValue: 7500000 },
            { id: 'a6', name: 'Bitcoin', type: 'Crypto', currentValue: 250000, quantity: 0.0045 },
        ];

        const totalAssets = assets.reduce((sum, a) => sum + a.currentValue, 0);

        onLogin({ 
            name: 'Alex', 
            email: email,
            phone: '123-456-7890',
            monthlyIncome: 400000,
            monthlyExpenses: monthlyExpenses,
            totalSavings: savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0),
            totalDebt: totalDebt,
            initialTotalDebt: 850000,
            totalAssets: totalAssets,
            assets: assets,
            financialFreedomGoal: 80000000,
            budget: budget,
            transactions: transactions,
            savingsGoals: savingsGoals,
            investments: investments,
            insurancePolicies: insurancePolicies,
            isFullyProtected: true,
            isEmergencyFundComplete: false,
            debts: debts,
         });
    }

    return (
        <form className="space-y-4" onSubmit={handleLogin}>
            <Input label="Email" id="email" name="email" type="email" placeholder="you@example.com" required icon={<MailIcon className="w-5 h-5 text-gray-400" />} />
            <Input 
                label="Password" 
                id="password" 
                name="password"
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                required
                icon={<KeyIcon className="w-5 h-5 text-gray-400" />}
                endIcon={
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-500">
                        {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                }
            />
            <div className="text-right">
                <a href="#" className="text-sm font-medium text-brand-primary hover:underline">Forgot Password?</a>
            </div>
            <Button type="submit" className="w-full !mt-6">Login</Button>
        </form>
    );
}

const RegisterForm: React.FC<{ onRegister: (data: Partial<UserData>) => void }> = ({ onRegister }) => {
    const [showPassword, setShowPassword] = useState(false);
    
    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const name = formData.get('name') as string;
        const email = formData.get('email') as string;
        onRegister({ name, email });
    }

    return (
        <form className="space-y-4" onSubmit={handleRegister}>
            <Input label="Full Name" id="name" name="name" type="text" placeholder="Alex Doe" required icon={<UserIcon className="w-5 h-5 text-gray-400" />} />
            <Input label="Email" id="email" name="email" type="email" placeholder="you@example.com" required icon={<MailIcon className="w-5 h-5 text-gray-400" />} />
            <Input 
                label="Password" 
                id="password" 
                name="password"
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                required
                icon={<KeyIcon className="w-5 h-5 text-gray-400" />}
                endIcon={
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-500">
                        {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                }
            />
             <Input label="Confirm Password" id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="••••••••" required icon={<KeyIcon className="w-5 h-5 text-gray-400" />} />
            <div className="flex items-center">
                <input id="terms" name="terms" type="checkbox" required className="h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary" />
                <label htmlFor="terms" className="ml-2 block text-sm text-medium-text">
                    I agree to the <a href="#" className="font-medium text-brand-primary hover:underline">Terms & Privacy Policy</a>
                </label>
            </div>
            <Button type="submit" className="w-full !mt-6">Create Account</Button>
        </form>
    );
}

export default Auth;