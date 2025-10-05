

import React, { useState, useEffect, useContext } from 'react';
import { Deal, DealStage, User } from '../../types';
import { UserContext } from '../../contexts/UserContext';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface AddEditDealModalProps {
  deal: Deal | null;
  onClose: () => void;
  onSave: (deal: Deal) => void;
  users: User[];
}

const AddEditDealModal: React.FC<AddEditDealModalProps> = ({ deal, onClose, onSave, users }) => {
  const { currentUser } = useContext(UserContext);
  // Fix: Add created_at to initial state to match the Deal type.
  const [formData, setFormData] = useState<Omit<Deal, 'id' | 'healthScore' | 'nextBestAction' | 'competitors' | 'leadScore'>>({
    title: '',
    companyName: '',
    value: 0,
    stage: DealStage.PROSPECTING,
    closeDate: new Date().toISOString().split('T')[0],
    ownerId: currentUser?.id || '',
    probability: 10,
    lastContact: new Date().toISOString().split('T')[0],
    notes: '',
    created_at: new Date().toISOString(),
  });
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = !!deal;

  useEffect(() => {
    if (isEditing) {
      // Fix: Add created_at when setting form data for an existing deal.
      setFormData({
        title: deal.title,
        companyName: deal.companyName,
        value: deal.value,
        stage: deal.stage,
        closeDate: deal.closeDate,
        ownerId: deal.ownerId,
        probability: deal.probability,
        lastContact: deal.lastContact,
        notes: deal.notes,
        created_at: deal.created_at,
      });
    } else if (currentUser) {
        // Ensure new deals default to the current user
        setFormData(prev => ({ ...prev, ownerId: currentUser.id }))
    }
  }, [deal, isEditing, currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'value' || name === 'probability' ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const dealToSave: Deal = {
      ...(deal || { id: '' }), // Use existing deal data or a placeholder for a new one
      ...formData
    };
    await onSave(dealToSave);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{isEditing ? 'Edit Deal' : 'Create New Deal'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Deal Title</label>
              <input name="title" value={formData.title} onChange={handleChange} className="form-input w-full" required />
            </div>
            <div>
              <label className="form-label">Company Name</label>
              <input name="companyName" value={formData.companyName} onChange={handleChange} className="form-input w-full" required />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Value ($)</label>
              <input name="value" type="number" value={formData.value} onChange={handleChange} className="form-input w-full" required />
            </div>
            <div>
              <label className="form-label">Stage</label>
              <select name="stage" value={formData.stage} onChange={handleChange} className="form-select w-full">
                {Object.values(DealStage).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Close Date</label>
              <input name="closeDate" type="date" value={formData.closeDate} onChange={handleChange} className="form-input w-full" required />
            </div>
            <div>
              <label className="form-label">Owner</label>
              <select name="ownerId" value={formData.ownerId} onChange={handleChange} className="form-select w-full">
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} className="form-textarea w-full" rows={4}></textarea>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400">
              {isLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Deal')}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddEditDealModal;