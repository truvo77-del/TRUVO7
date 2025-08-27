
import React, { useState, useMemo, useEffect } from 'react';
import { UserData, BudgetCategory, BudgetGroup as BudgetGroupType, Transaction } from '../types';
import { Card, Button, Input, Modal, Select } from './common/UI';
import { 
    ICON_MAP, SparklesIcon, WalletIcon, TrendingUpIcon, AwardIcon,
    PlusCircleIcon, TrashIcon, EditIcon, LightbulbIcon,
    ChevronDownIcon, ChevronUpIcon, AlertTriangleIcon, PieChartIcon
} from './common/Icons';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, Tooltip, Legend, ArcElement } from 'chart.js';
import { generatePersonalizedBudgetInsight, PersonalizedBudgetInsight } from '../services/geminiService';

ChartJS.register(Tooltip, Legend, ArcElement);

const PREDEFINED_CATEGORIES = [
  { name: 'Rent/Mortgage', group: 'Essential Budget' as BudgetGroupType, icon: 'HouseIcon' },
  { name: 'Groceries', group: 'Essential Budget' as BudgetGroupType, icon: 'UtensilsIcon' },
  { name: 'Utilities', group: 'Essential Budget' as BudgetGroupType, icon: 'ZapIcon' },
  { name: 'Transport', group: 'Essential Budget' as BudgetGroupType, icon: 'CarIcon' },
  { name: 'Insurance', group: 'Essential Budget' as BudgetGroupType, icon: 'ShieldIcon' },
  { name: 'Investments', group: 'Asset Budget' as BudgetGroupType, icon: 'ChartIcon' },
  { name: 'Emergency Fund', group: 'Asset Budget' as BudgetGroupType, icon: 'ShieldIcon' },
  { name: 'Education', group: 'Asset Budget' as BudgetGroupType, icon: 'GraduationCapIcon' },
  { name: 'Dining Out', group: 'Luxury Budget' as BudgetGroupType, icon: 'UtensilsIcon' },
  { name: 'Shopping', group: 'Luxury Budget' as BudgetGroupType, icon: 'ShoppingBagIcon' },
  { name: 'Entertainment', group: 'Luxury Budget' as BudgetGroupType, icon: 'TicketIcon' },
  { name: 'Travel', group: 'Luxury Budget' as BudgetGroupType, icon: 'PlaneIcon' },
  { name: 'Miscellaneous', group: 'Luxury Budget' as BudgetGroupType, icon: 'FileTextIcon' },
];

const motivationalQuotes = [
  "A budget tells your money where to go, instead of wondering where it went.",
  "Don't save what is left after spending; spend what is left after saving.",
  "The goal isn't more money. The goal is living life on your own terms.",
  "Financial peace isn't the acquisition of stuff. It's learning to live on less than you make.",
];

// #region Modals
const BudgetCategoryModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<BudgetCategory, 'id' | 'spent'>) => void;
    categoryToEdit: BudgetCategory | null;
    existingCategories: string[];
}> = ({ isOpen, onClose, onSave, categoryToEdit, existingCategories }) => {
    
    const [formData, setFormData] = useState({ name: '', budget: '', group: 'Essential Budget' as BudgetGroupType, icon: 'FileTextIcon' });

    useEffect(() => {
        if (isOpen) {
            if (categoryToEdit) {
                setFormData({
                    name: categoryToEdit.name,
                    budget: categoryToEdit.budget.toString(),
                    group: categoryToEdit.group,
                    icon: categoryToEdit.icon,
                });
            } else {
                setFormData({ name: '', budget: '', group: 'Essential Budget', icon: 'FileTextIcon' });
            }
        }
    }, [categoryToEdit, isOpen]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            name: formData.name,
            budget: parseFloat(formData.budget) || 0,
            group: formData.group,
            icon: formData.icon,
        });
        onClose();
    };

    const handlePredefinedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = PREDEFINED_CATEGORIES.find(c => c.name === e.target.value);
        if (selected) {
            setFormData(prev => ({...prev, name: selected.name, icon: selected.icon, group: selected.group }));
        }
    };
    
    const unselectedPredefined = PREDEFINED_CATEGORIES.filter(c => !existingCategories.includes(c.name));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={categoryToEdit ? 'Edit Budget Category' : 'Add New Category'}>
            <form onSubmit={handleSave} className="space-y-4">
                 {!categoryToEdit && (
                    <Select label="Start with a template (optional)" onChange={handlePredefinedChange}>
                        <option value="">Custom Category</option>
                        {unselectedPredefined.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </Select>
                 )}
                <Input label="Category Name" name="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required autoFocus />
                <Input label="Budget Amount (₹)" name="budget" type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} required />
                <Select label="Group" name="group" value={formData.group} onChange={e => setFormData({...formData, group: e.target.value as BudgetGroupType})}>
                    <option value="Essential Budget">Essential Budget (Needs)</option>
                    <option value="Asset Budget">Asset Budget (Savings/Investments)</option>
                    <option value="Luxury Budget">Luxury Budget (Wants)</option>
                </Select>
                <div className="flex justify-end gap-4 pt-4">
                    <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button type="submit">Save Category</Button>
                </div>
            </form>
        </Modal>
    );
};
// #endregion

export const Budgeting: React.FC<{
    userData: UserData;
    onBudgetUpdate: (newBudget: BudgetCategory[]) => void;
    onAddTransaction: (transaction: Transaction) => void;
}> = ({ userData, onBudgetUpdate }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState<BudgetCategory | null>(null);
    const [aiInsight, setAiInsight] = useState<PersonalizedBudgetInsight | null>(null);
    const [isInsightLoading, setIsInsightLoading] = useState(false);
    const [expandedGroups, setExpandedGroups] = useState<BudgetGroupType[]>(['Essential Budget', 'Asset Budget', 'Luxury Budget']);
    const [quoteIndex, setQuoteIndex] = useState(0);
    
    const budget = useMemo(() => userData.budget || [], [userData.budget]);
    
    useEffect(() => {
        const fetchInsight = async () => {
            if (budget.length > 0) {
                setIsInsightLoading(true);
                try {
                    const result = await generatePersonalizedBudgetInsight(userData);
                    setAiInsight(result);
                } catch(e) { console.error(e); }
                finally { setIsInsightLoading(false); }
            }
        };
        fetchInsight();
    }, [userData]);
    
    useEffect(() => {
        const timer = setInterval(() => setQuoteIndex(prev => (prev + 1) % motivationalQuotes.length), 6000);
        return () => clearInterval(timer);
    }, []);

    const handleOpenModal = (category: BudgetCategory | null) => {
        setCategoryToEdit(category);
        setIsModalOpen(true);
    };

    const handleSaveCategory = (data: Omit<BudgetCategory, 'id' | 'spent'>) => {
        let newBudget;
        if (categoryToEdit) { // Editing
            newBudget = budget.map(c => c.id === categoryToEdit.id ? { ...c, ...data } : c);
        } else { // Adding
            newBudget = [...budget, { ...data, id: Date.now().toString(), spent: 0 }];
        }
        onBudgetUpdate(newBudget);
    };
    
    const handleDeleteCategory = (id: string) => {
        if (window.confirm('Are you sure you want to delete this category? All associated transactions will be un-categorized.')) {
            const newBudget = budget.filter(c => c.id !== id);
            onBudgetUpdate(newBudget);
        }
    };
    
    const toggleGroup = (group: BudgetGroupType) => {
        setExpandedGroups(prev => prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]);
    };

    const groupedCategories = {
        'Essential Budget': budget.filter(c => c.group === 'Essential Budget'),
        'Asset Budget': budget.filter(c => c.group === 'Asset Budget'),
        'Luxury Budget': budget.filter(c => c.group === 'Luxury Budget'),
    };
    
    const totalBudget = useMemo(() => budget.reduce((sum, c) => sum + c.budget, 0), [budget]);
    const totalSpent = useMemo(() => budget.reduce((sum, c) => sum + c.spent, 0), [budget]);

    return (
        <div className="animate-fadeInUp space-y-4 pb-24">
            <BudgetCategoryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveCategory} categoryToEdit={categoryToEdit} existingCategories={budget.map(c => c.name)} />
            
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold">Your Monthly Budget</h1>
                    <p className="text-sm text-medium-text h-5" key={quoteIndex}>{motivationalQuotes[quoteIndex]}</p>
                </div>
                <Button onClick={() => handleOpenModal(null)}><PlusCircleIcon className="w-5 h-5 mr-1" />New</Button>
            </div>
            
            <BudgetSummaryCard totalBudget={totalBudget} totalSpent={totalSpent} />
            <AIInsightCard insight={aiInsight} isLoading={isInsightLoading} />

            {Object.entries(groupedCategories).map(([group, categories]) => (
                <BudgetGroup key={group} title={group as BudgetGroupType} categories={categories} isExpanded={expandedGroups.includes(group as BudgetGroupType)} onToggle={() => toggleGroup(group as BudgetGroupType)} onEdit={handleOpenModal} onDelete={handleDeleteCategory} />
            ))}

            <BudgetChartsCard budget={budget} />
        </div>
    );
};

const BudgetSummaryCard: React.FC<{totalBudget: number, totalSpent: number}> = ({totalBudget, totalSpent}) => {
    const remaining = totalBudget - totalSpent;
    const progress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    return (
         <Card>
            <div className="grid grid-cols-3 divide-x divide-gray-200 text-center">
                <div><p className="text-xs text-medium-text">Total Budget</p><p className="font-bold text-lg sm:text-xl text-dark-text">₹{totalBudget.toLocaleString()}</p></div>
                <div><p className="text-xs text-medium-text">Spent</p><p className="font-bold text-lg sm:text-xl text-dark-text">₹{totalSpent.toLocaleString()}</p></div>
                <div><p className="text-xs text-medium-text">Remaining</p><p className={`font-bold text-lg sm:text-xl ${remaining < 0 ? 'text-red-500' : 'text-truvo-green'}`}>₹{remaining.toLocaleString()}</p></div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
                <div className={`h-2.5 rounded-full transition-all duration-500 ease-out ${progress > 100 ? 'bg-red-500' : 'bg-gradient-to-r from-brand-primary to-brand-secondary'}`} style={{ width: `${Math.min(100, progress)}%` }}></div>
            </div>
        </Card>
    );
};

const AIInsightCard: React.FC<{insight: PersonalizedBudgetInsight | null, isLoading: boolean}> = ({insight, isLoading}) => (
    <Card>
        <h2 className="text-lg font-bold mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-brand-primary"/>AI Insight</h2>
        {isLoading ? <p>Analyzing your spending...</p> : insight ? (
            <div className="space-y-2">
                <div className="flex items-start gap-2 p-2 bg-green-50 rounded-lg"><TrendingUpIcon className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0"/> <p className="text-xs text-green-800">{insight.positivePoint}</p></div>
                <div className="flex items-start gap-2 p-2 bg-yellow-50 rounded-lg"><AlertTriangleIcon className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0"/> <p className="text-xs text-yellow-800">{insight.improvementArea}</p></div>
                <div className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg"><LightbulbIcon className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0"/> <p className="text-xs text-blue-800">{insight.actionableTip}</p></div>
            </div>
        ) : <p className="text-sm text-medium-text">Add budget categories to get personalized insights.</p>}
    </Card>
);

const BudgetGroup: React.FC<{title: BudgetGroupType, categories: BudgetCategory[], isExpanded: boolean, onToggle: ()=>void, onEdit: (c: BudgetCategory)=>void, onDelete: (id: string)=>void}> = ({title, categories, isExpanded, onToggle, onEdit, onDelete}) => {
    const totalBudget = categories.reduce((s,c) => s+c.budget, 0);
    const totalSpent = categories.reduce((s,c) => s+c.spent, 0);

    const groupColor = {
        'Essential Budget': 'border-l-4 border-blue-500',
        'Asset Budget': 'border-l-4 border-green-500',
        'Luxury Budget': 'border-l-4 border-amber-500',
    }[title];

    return (
        <Card className={`!p-0 overflow-hidden ${groupColor}`}>
            <button onClick={onToggle} className="w-full flex justify-between items-center p-4">
                <div>
                    <h3 className="font-bold text-lg text-left">{title}</h3>
                    <p className="text-xs text-medium-text text-left">Spent ₹{totalSpent.toLocaleString()} of ₹{totalBudget.toLocaleString()}</p>
                </div>
                {isExpanded ? <ChevronUpIcon className="w-5 h-5"/> : <ChevronDownIcon className="w-5 h-5"/>}
            </button>
            {isExpanded && <div className="px-4 pb-4 space-y-3 animate-fadeIn">
                {categories.length > 0 ? (
                    categories.map(cat => <BudgetCategoryItem key={cat.id} category={cat} onEdit={onEdit} onDelete={onDelete} />)
                ) : (
                    <p className="text-center text-sm text-medium-text py-4">No categories in this group yet.</p>
                )}
            </div>}
        </Card>
    );
};

const BudgetCategoryItem: React.FC<{category: BudgetCategory, onEdit: (c: BudgetCategory)=>void, onDelete: (id: string)=>void}> = ({category, onEdit, onDelete}) => {
    const Icon = ICON_MAP[category.icon] || WalletIcon;
    const progress = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
    const isOverspent = progress > 100;
    const remaining = category.budget - category.spent;
    const progressBarColor = isOverspent ? 'bg-red-500' : 'bg-gradient-to-r from-brand-primary to-brand-secondary';

    return (
        <div className="bg-light-bg p-3 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Icon className="w-5 h-5 text-gray-600" />
                    <span className="font-semibold">{category.name}</span>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => onEdit(category)} className="text-gray-400 hover:text-dark-text"><EditIcon className="w-4 h-4" /></button>
                    <button onClick={() => onDelete(category.id)} className="text-gray-400 hover:text-red-500"><TrashIcon className="w-4 h-4" /></button>
                </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 my-2">
                <div className={`h-2 rounded-full transition-all duration-500 ease-out ${progressBarColor}`} style={{ width: `${Math.min(100, progress)}%` }}></div>
            </div>
            <div className="text-xs flex justify-between">
                <p className={`font-semibold ${isOverspent ? 'text-red-500' : 'text-medium-text'}`}>
                    ₹{category.spent.toLocaleString()} spent
                </p>
                <p className={`font-semibold ${isOverspent ? 'text-red-500' : 'text-light-text'}`}>
                    {isOverspent ? `₹${(remaining * -1).toLocaleString()} over` : `₹${remaining.toLocaleString()} left`}
                </p>
            </div>
        </div>
    );
};

const BudgetChartsCard: React.FC<{ budget: BudgetCategory[] }> = ({ budget }) => {
    const [chartType, setChartType] = useState<'category' | 'group'>('category');

    const chartData = useMemo(() => {
        const pieChartColors = ['#3BB273', '#4FC3F7', '#FFB74D', '#F06292', '#BA68C8', '#7986CB', '#4DB6AC', '#FF8A65', '#A1887F', '#90A4AE'];

        let budgetLabels, budgetData, spendingLabels, spendingData;

        if (chartType === 'category') {
            budgetLabels = budget.map(c => c.name);
            budgetData = budget.map(c => c.budget);
            spendingLabels = budget.map(c => c.name);
            spendingData = budget.map(c => c.spent);
        } else { // By group
            const groups: { [key in BudgetGroupType]: { budget: number, spent: number } } = {
                'Essential Budget': { budget: 0, spent: 0 },
                'Asset Budget': { budget: 0, spent: 0 },
                'Luxury Budget': { budget: 0, spent: 0 },
            };
            budget.forEach(c => {
                groups[c.group].budget += c.budget;
                groups[c.group].spent += c.spent;
            });
            budgetLabels = Object.keys(groups);
            budgetData = Object.values(groups).map(g => g.budget);
            spendingLabels = Object.keys(groups);
            spendingData = Object.values(groups).map(g => g.spent);
        }

        return {
            budget: { labels: budgetLabels, datasets: [{ data: budgetData, backgroundColor: pieChartColors, borderColor: '#fff', borderWidth: 2 }] },
            spending: { labels: spendingLabels, datasets: [{ data: spendingData, backgroundColor: pieChartColors, borderColor: '#fff', borderWidth: 2 }] },
        };
    }, [budget, chartType]);

    const pieOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

    if (budget.length === 0) return null;

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold flex items-center"><PieChartIcon className="w-5 h-5 mr-2" />Budget Analysis</h2>
                <div className="flex bg-gray-200 p-1 rounded-lg">
                    <button onClick={() => setChartType('category')} className={`px-2 py-1 text-xs rounded-md ${chartType === 'category' ? 'bg-white shadow' : ''}`}>By Category</button>
                    <button onClick={() => setChartType('group')} className={`px-2 py-1 text-xs rounded-md ${chartType === 'group' ? 'bg-white shadow' : ''}`}>By Group</button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-center">
                    <h3 className="font-semibold mb-2">Budget Allocation</h3>
                    <div className="h-48"><Pie data={chartData.budget} options={pieOptions} /></div>
                </div>
                <div className="text-center">
                    <h3 className="font-semibold mb-2">Spending Allocation</h3>
                    <div className="h-48"><Pie data={chartData.spending} options={pieOptions} /></div>
                </div>
            </div>
        </Card>
    );
};
