import React, { useState } from 'react';
import { Asset } from '../../types';
import { Modal, Input, Select, Button } from './UI';

interface AddAssetModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<Asset, 'id'>) => void;
}

const ASSET_TYPES: Asset['type'][] = ['Stocks', 'Mutual Funds', 'Real Estate', 'Gold', 'Crypto', 'Other'];

const AddAssetModal: React.FC<AddAssetModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Stocks' as Asset['type'],
    currentValue: '',
    quantity: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: formData.name,
      type: formData.type,
      currentValue: parseFloat(formData.currentValue) || 0,
      quantity: formData.quantity ? parseFloat(formData.quantity) : undefined,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Asset">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Asset Name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g., Nippon India ETF Nifty Bees" required autoFocus />
        <Select label="Asset Type" name="type" value={formData.type} onChange={handleChange}>
          {ASSET_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
        </Select>
        <Input label="Current Value (₹)" name="currentValue" type="number" value={formData.currentValue} onChange={handleChange} required />
        <Input label="Quantity (optional)" name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="e.g., 100 shares" />

        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Asset</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddAssetModal;
