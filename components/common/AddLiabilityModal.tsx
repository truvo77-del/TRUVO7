import React, { useState } from 'react';
import { Liability } from '../../types';
import { Modal, Input, Select, Button } from './UI';

interface AddLiabilityModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<Liability, 'id'>) => void;
}

const LIABILITY_TYPES: Liability['type'][] = ['Credit Card', 'Loan', 'Mortgage', 'Other'];

const AddLiabilityModal: React.FC<AddLiabilityModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Loan' as Liability['type'],
    amount: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: formData.name,
      type: formData.type,
      amount: parseFloat(formData.amount) || 0,
    });
    // Reset form for next time
    setFormData({ name: '', type: 'Loan', amount: '' });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Liability">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Liability Name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g., HDFC Credit Card" required autoFocus />
        <Select label="Liability Type" name="type" value={formData.type} onChange={handleChange}>
          {LIABILITY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
        </Select>
        <Input label="Amount (₹)" name="amount" type="number" value={formData.amount} onChange={handleChange} required />

        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Liability</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddLiabilityModal;
