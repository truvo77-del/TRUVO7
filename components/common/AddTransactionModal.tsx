
import React, { useState, useEffect } from 'react';
import { BudgetCategory } from '../../types';
import { Modal, Input, Select, Button } from './UI';
import { INCOME_ICON_OPTIONS } from './Icons';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    type: 'income' | 'expense';
    budgetCategories: BudgetCategory[];
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, onSave, type, budgetCategories }) => {
  const [formData, setFormData] = useState({
    amount: '',
    category: type === 'income' ? 'Salary' : '',
    icon: type === 'income' ? 'BriefcaseIcon' : '',
    notes: '',
    budgetId: '',
  });

  useEffect(() => {
    // Reset form when modal opens or type changes
    if (isOpen) {
        setFormData({
            amount: '',
            category: type === 'income' ? 'Salary' : 'Housing',
            icon: type === 'income' ? 'BriefcaseIcon' : 'HouseIcon',
            notes: '',
            budgetId: '',
        });
    }
  }, [isOpen, type]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBudgetCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const budgetId = e.target.value;
    const selectedCategory = budgetCategories.find(c => c.id === budgetId);
    setFormData({
      ...formData,
      budgetId: budgetId,
      category: selectedCategory ? selectedCategory.name : '',
      icon: selectedCategory ? selectedCategory.icon : ''
    });
  };

  const handleIncomeCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const icon = e.target.value;
      const selectedOption = INCOME_ICON_OPTIONS.find(opt => opt.value === icon);
      setFormData({
          ...formData,
          icon: icon,
          category: selectedOption ? selectedOption.label : ''
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      type,
      amount: parseFloat(formData.amount) || 0,
      category: formData.category,
      icon: formData.icon,
      notes: formData.notes,
      budgetId: formData.budgetId,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={type === 'income' ? 'Add Income' : 'Add Expense'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Amount (₹)" name="amount" type="number" value={formData.amount} onChange={handleChange} required autoFocus />
        
        {type === 'expense' ? (
          <Select label="Budget Category" name="budgetId" value={formData.budgetId} onChange={handleBudgetCategoryChange} required>
            <option value="">Select a category...</option>
            {budgetCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </Select>
        ) : (
            <Select label="Category" name="icon" value={formData.icon} onChange={handleIncomeCategoryChange}>
                {INCOME_ICON_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </Select>
        )}

        <Input label="Notes (optional)" name="notes" value={formData.notes} onChange={handleChange} />
        
        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Transaction</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddTransactionModal;