


import React, { useState } from 'react';
import { User, CustomRole } from '../../types';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface EditUserModalProps {
  user: User;
  roles: CustomRole[];
  onClose: () => void;
  onSave: (updatedUser: User & { role_id: string }) => Promise<void>;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ user, roles, onClose, onSave }) => {
  const [roleId, setRoleId] = useState(user.role.id);
  const [team, setTeam] = useState(user.team);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const updatedRole = roles.find(r => r.id === roleId);
    if (!updatedRole) {
      setIsLoading(false);
      return;
    }
    await onSave({ ...user, role: updatedRole, team, role_id: roleId });
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Edit User: {user.name}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-slate-700">Role</label>
            <select
              id="role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              {roles.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="team" className="block text-sm font-medium text-slate-700">Team</label>
            <input
              type="text"
              id="team"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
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

export default EditUserModal;
