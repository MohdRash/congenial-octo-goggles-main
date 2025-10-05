

import React, { useState } from 'react';
import Card from '../ui/Card';
import { DealStage, User, Deal, CustomRole } from '../../types';
import EditUserModal from './EditUserModal';
import { CloseIcon, EnvelopeIcon, TrashIcon } from '../ui/Icons';

interface TeamManagementProps {
    users: User[];
    deals: Deal[];
    roles: CustomRole[];
    // Fix: Update onUpdateUser prop to expect a Promise and a more specific user object.
    onUpdateUser: (user: User & { role_id: string }) => Promise<void>;
    onAddUser: (userData: { name: string; email: string; password: string; role_id: string; team: string; quota: number; }) => void;
    onDeleteUser: (userId: string) => void;
    onEmailUser: (user: User) => void;
}

const AddUserModal: React.FC<{
    onClose: () => void;
    onAddUser: (userData: { name: string; email: string; password: string; role_id: string; team: string; quota: number; }) => void;
    roles: CustomRole[];
}> = ({ onClose, onAddUser, roles }) => {
    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        password: '',
        role_id: roles.find(r => r.name === 'Sales Rep')?.id || '',
        team: 'Enterprise',
        quota: 500000
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewUser(prev => ({ ...prev, [name]: name === 'quota' ? parseInt(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newUser.name || !newUser.email || !newUser.password) return;
        onAddUser(newUser);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Add New Team Member</h2>
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800"><CloseIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={newUser.name} onChange={handleChange} placeholder="Name" required className="w-full form-input" />
                    <input name="email" type="email" value={newUser.email} onChange={handleChange} placeholder="Email" required className="w-full form-input" />
                    <input name="password" type="password" value={newUser.password} onChange={handleChange} placeholder="Initial Password" required className="w-full form-input" />
                    <select name="role_id" value={newUser.role_id} onChange={handleChange} className="w-full form-select">
                        {roles.map(role => (
                           <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                    </select>
                    <input name="team" value={newUser.team} onChange={handleChange} placeholder="Team" required className="w-full form-input" />
                    <input name="quota" type="number" value={newUser.quota} onChange={handleChange} placeholder="Quota" required className="w-full form-input" />
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Add Member</button>
                    </div>
                </form>
            </Card>
        </div>
    );
}

const TeamManagement: React.FC<TeamManagementProps> = ({ users, deals, roles, onUpdateUser, onAddUser, onDeleteUser, onEmailUser }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const handleEditClick = (user: User) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };
    
    const handleDeleteClick = (user: User) => {
        if(window.confirm(`Are you sure you want to remove ${user.name}? This will not delete their deals.`)){
            onDeleteUser(user.id);
        }
    }

    const handleCloseModal = () => {
        setIsEditModalOpen(false);
        setIsAddModalOpen(false);
        setSelectedUser(null);
    };

    const team = users.filter(user => user.role?.name !== 'Admin');
  
  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-slate-800">Team Management</h1>
            <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                Add New Member
            </button>
        </div>
        <Card className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left">
                <thead>
                <tr className="border-b border-slate-200">
                    <th className="p-3 text-sm font-semibold text-slate-500">Member</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Role</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Deals Won</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Win Rate</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Avg. Deal Size</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Total Revenue</th>
                    <th className="p-3 text-sm font-semibold text-slate-500">Actions</th>
                </tr>
                </thead>
                <tbody>
                {team.map((user) => {
                    const allUserDeals = deals.filter(d => d.ownerId === user.id);
                    const closedDeals = allUserDeals.filter(d => d.stage === DealStage.CLOSED_WON || d.stage === DealStage.CLOSED_LOST);
                    const wonDeals = closedDeals.filter(d => d.stage === DealStage.CLOSED_WON);
                    
                    const revenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
                    const winRate = closedDeals.length > 0 ? (wonDeals.length / closedDeals.length * 100).toFixed(0) : 0;
                    const avgDealSize = wonDeals.length > 0 ? revenue / wonDeals.length : 0;

                    return (
                    <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 font-medium text-slate-800">
                            <div className="flex items-center">
                                <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full mr-4"/>
                                <div>
                                    <p>{user.name}</p>
                                    <p className="text-xs text-slate-500">{user.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="p-3 text-slate-600">{user.role?.name}</td>
                        <td className="p-3 text-slate-600 font-semibold">{wonDeals.length}</td>
                        <td className="p-3 text-slate-600 font-semibold">{winRate}%</td>
                        <td className="p-3 text-slate-600 font-semibold">${avgDealSize.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                        <td className="p-3 text-green-600 font-semibold">${revenue.toLocaleString()}</td>
                        <td className="p-3 text-sm">
                            <button onClick={() => handleEditClick(user)} className="text-indigo-600 hover:text-indigo-800 font-semibold mr-3">Edit</button>
                            <button onClick={() => onEmailUser(user)} className="text-slate-500 hover:text-indigo-600 mr-3" title={`Email ${user.name}`}>
                                <EnvelopeIcon className="w-5 h-5 inline-block"/>
                            </button>
                            <button onClick={() => handleDeleteClick(user)} className="text-red-500 hover:text-red-700" title={`Delete ${user.name}`}>
                                <TrashIcon className="w-5 h-5 inline-block"/>
                            </button>
                        </td>
                    </tr>
                    );
                })}
                </tbody>
            </table>
        </Card>
        {isEditModalOpen && selectedUser && (
            <EditUserModal 
                user={selectedUser} 
                roles={roles}
                onClose={handleCloseModal} 
                onSave={onUpdateUser} 
            />
        )}
        {isAddModalOpen && (
            <AddUserModal onClose={handleCloseModal} onAddUser={onAddUser} roles={roles} />
        )}
    </div>
  );
};

export default TeamManagement;