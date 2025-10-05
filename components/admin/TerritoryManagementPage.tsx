

import React, { useMemo, useState, useEffect } from 'react';
import { User, DealStage, Territory, Deal } from '../../types';
import Card from '../ui/Card';
import { CloseIcon, TrashIcon } from '../ui/Icons';

interface TerritoryManagementPageProps {
    territories: Territory[];
    users: User[];
    deals: Deal[];
    onSaveTerritory: (territory: Territory) => Promise<void>;
    onDeleteTerritory: (territoryId: string) => void;
}

const TerritoryModal: React.FC<{
    territory: Territory | null;
    users: User[];
    onClose: () => void;
    onSave: (territory: Territory) => Promise<void>;
}> = ({ territory, users, onClose, onSave }) => {
    const [name, setName] = useState(territory?.name || '');
    const [assignedUserIds, setAssignedUserIds] = useState(territory?.assignedUserIds || []);
    const [isLoading, setIsLoading] = useState(false);

    const handleUserToggle = (userId: string) => {
        setAssignedUserIds(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        await onSave({ id: territory?.id || '', name, assignedUserIds });
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">{territory ? 'Manage Territory' : 'Add New Territory'}</h2>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Territory Name" className="w-full form-input mb-4" />
                <h3 className="font-semibold mb-2">Assign Reps</h3>
                <div className="max-h-60 overflow-y-auto border rounded-md p-2 space-y-1 no-scrollbar">
                    {users.map(user => (
                        <div key={user.id} className="flex items-center">
                            <input
                                type="checkbox"
                                id={`user-${user.id}`}
                                checked={assignedUserIds.includes(user.id)}
                                onChange={() => handleUserToggle(user.id)}
                                className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                            />
                            <label htmlFor={`user-${user.id}`} className="ml-2 text-sm text-slate-700">{user.name}</label>
                        </div>
                    ))}
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                    <button onClick={handleSubmit} disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                        {isLoading ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </Card>
        </div>
    );
};

const TerritoryManagementPage: React.FC<TerritoryManagementPageProps> = ({ territories, users, deals, onSaveTerritory, onDeleteTerritory }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
    
    const userMap = useMemo(() => new Map(users.map(user => [user.id, user])), [users]);

    const territoryData = useMemo(() => {
        return territories.map(territory => {
            const assignedUsers = territory.assignedUserIds.map(id => userMap.get(id)).filter((u): u is User => !!u);
            const territoryDeals = deals.filter(deal => territory.assignedUserIds.includes(deal.ownerId));
            const wonDeals = territoryDeals.filter(d => d.stage === DealStage.CLOSED_WON);
            const revenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
            return { ...territory, assignedUsers, dealCount: territoryDeals.length, revenue };
        });
    }, [territories, userMap, deals]);
    
    const handleManageClick = (territory: Territory) => {
        setSelectedTerritory(territory);
        setIsModalOpen(true);
    };

    const handleAddClick = () => {
        setSelectedTerritory(null);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => setIsModalOpen(false);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                handleCloseModal();
            }
        };
        if (isModalOpen) {
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isModalOpen]);


    const handleDeleteClick = (territory: Territory) => {
        if(window.confirm(`Are you sure you want to delete the "${territory.name}" territory?`)){
            onDeleteTerritory(territory.id);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Territory Management</h1>
                <button onClick={handleAddClick} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                    Add New Territory
                </button>
            </div>
            <Card className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="p-3 text-sm font-semibold text-slate-500">Territory Name</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Assigned Reps</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Total Deals</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Total Revenue</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {territoryData.map(t => (
                            <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="p-3 font-bold text-slate-800">{t.name}</td>
                                <td className="p-3">
                                    <div className="flex -space-x-2">
                                        {t.assignedUsers.map(user => (
                                            <img key={user.id} src={user.avatarUrl} alt={user.name} title={user.name} className="w-8 h-8 rounded-full border-2 border-white" />
                                        ))}
                                    </div>
                                </td>
                                <td className="p-3 text-slate-600 font-semibold">{t.dealCount}</td>
                                <td className="p-3 text-green-600 font-semibold">${t.revenue.toLocaleString()}</td>
                                <td className="p-3">
                                    <button onClick={() => handleManageClick(t)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm mr-4">Manage</button>
                                    <button onClick={() => handleDeleteClick(t)} className="text-red-600 hover:text-red-800 font-semibold text-sm">
                                        <TrashIcon className="w-4 h-4 inline-block" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
            {isModalOpen && <TerritoryModal territory={selectedTerritory} users={users} onClose={handleCloseModal} onSave={onSaveTerritory} />}
        </div>
    );
};

export default TerritoryManagementPage;