

import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface SettingsModalProps {
  user: User;
  onClose: () => void;
  onSave: (updatedUser: User) => Promise<void>;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
  });
  const [isLoading, setIsLoading] = useState(false);

  const [notifications, setNotifications] = useState({
    email: user.notification_preferences?.email ?? true,
    desktop: user.notification_preferences?.desktop ?? false,
  });

  useEffect(() => {
    setFormData({ name: user.name, email: user.email });
    setNotifications({
      email: user.notification_preferences?.email ?? true,
      desktop: user.notification_preferences?.desktop ?? false,
    });
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotifications(prev => ({ ...prev, [e.target.name]: e.target.checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await onSave({ 
        ...user, 
        ...formData,
        notification_preferences: notifications
    });
    setIsLoading(false);
  };

  const Toggle: React.FC<{
    label: string;
    name: string;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }> = ({ label, name, checked, onChange }) => (
    <label htmlFor={name} className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-slate-700">{label}</span>
      <div className="relative">
        <input
          type="checkbox"
          id={name}
          name={name}
          className="sr-only"
          checked={checked}
          onChange={onChange}
        />
        <div className={`block w-10 h-6 rounded-full ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${checked ? 'transform translate-x-4' : ''}`}></div>
      </div>
    </label>
  );


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Settings</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold border-b pb-2 mb-4">My Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Full Name</label>
                <input name="name" value={formData.name} onChange={handleChange} className="form-input w-full" />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input name="email" type="email" value={formData.email} onChange={handleChange} className="form-input w-full" />
              </div>
              <div>
                <label className="form-label">Team</label>
                <input value={user.team} className="form-input w-full bg-slate-100" readOnly disabled />
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold border-b pb-2 mb-4">Notifications</h3>
            <div className="space-y-3">
              <Toggle label="Email Notifications" name="email" checked={notifications.email} onChange={handleNotificationChange} />
              <Toggle label="Desktop Alerts" name="desktop" checked={notifications.desktop} onChange={handleNotificationChange} />
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400">
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default SettingsModal;
