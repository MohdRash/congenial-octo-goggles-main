

import React, { useState, useEffect } from 'react';
import { CustomRole, Permissions } from '../../types';
import { ALL_PERMISSIONS } from '../../types/permissions';
import Card from '../ui/Card';
import { CloseIcon, PencilIcon, TrashIcon } from '../ui/Icons';

interface RoleManagementPageProps {
    roles: CustomRole[];
    onSaveRole: (role: CustomRole) => Promise<void>;
    onDeleteRole: (roleId: string) => void;
}

const RoleModal: React.FC<{
    role: CustomRole | null;
    onClose: () => void;
    onSave: (role: CustomRole) => Promise<void>;
}> = ({ role, onClose, onSave }) => {
    const [name, setName] = useState(role?.name || '');
    const [permissions, setPermissions] = useState<Permissions>(role?.permissions || {});
    const [isLoading, setIsLoading] = useState(false);

    const isEditing = !!role;
    const isDefaultRole = isEditing && ['Admin', 'Sales Manager', 'Sales Rep'].includes(role.name);

    const handlePermissionChange = (permId: string) => {
        setPermissions(prev => ({ ...prev, [permId]: !prev[permId] }));
    };

    const handleSubmit = async () => {
        if (!name) return;
        setIsLoading(true);
        const roleToSave = {
            id: role?.id || '',
            name,
            permissions
        };
        await onSave(roleToSave as CustomRole);
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{isEditing ? `Edit Role: ${role?.name}` : 'Create New Role'}</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 no-scrollbar">
                    <div>
                        <label className="form-label">Role Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} className="w-full form-input" disabled={isDefaultRole}/>
                        {isDefaultRole && <p className="text-xs text-slate-500 mt-1">Default role names cannot be changed.</p>}
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">Permissions</h3>
                        <div className="space-y-4">
                            {ALL_PERMISSIONS.map(category => (
                                <div key={category.category}>
                                    <h4 className="font-bold text-slate-700 border-b pb-1 mb-2">{category.category}</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {category.permissions.map(perm => (
                                        <label key={perm.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-slate-50">
                                            <input
                                                type="checkbox"
                                                checked={!!permissions[perm.id]}
                                                onChange={() => handlePermissionChange(perm.id)}
                                                className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                            <span className="text-sm text-slate-800">{perm.description}</span>
                                        </label>
                                    ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex justify-end space-x-3 pt-6 mt-4 border-t">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                    <button onClick={handleSubmit} disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                        {isLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </Card>
        </div>
    );
};


const RoleManagementPage: React.FC<RoleManagementPageProps> = ({ roles, onSaveRole, onDeleteRole }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<CustomRole | null>(null);

    const handleEdit = (role: CustomRole) => {
        setSelectedRole(role);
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


    const handleDelete = (role: CustomRole) => {
        if (['Admin', 'Sales Manager', 'Sales Rep'].includes(role.name)) {
            alert('Default roles cannot be deleted.');
            return;
        }
        if (window.confirm(`Are you sure you want to delete the "${role.name}" role? This action cannot be undone.`)) {
            onDeleteRole(role.id);
        }
    };

    const handleCreate = () => {
        setSelectedRole(null);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Role & Permission Management</h1>
                <button onClick={handleCreate} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                    Create New Role
                </button>
            </div>
            <Card>
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="p-3 text-sm font-semibold text-slate-500">Role Name</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Key Permissions</th>
                            <th className="p-3 text-sm font-semibold text-slate-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {roles.map(role => (
                            <tr key={role.id} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="p-3 font-bold text-slate-800">{role.name}</td>
                                <td className="p-3 text-xs text-slate-600">
                                    <div className="flex flex-wrap gap-1">
                                        {Object.entries(role.permissions).filter(([, value]) => value).slice(0, 4).map(([key]) => (
                                            <span key={key} className="px-2 py-0.5 bg-slate-200 rounded-full">{key}</span>
                                        ))}
                                    </div>
                                </td>
                                <td className="p-3">
                                    <button onClick={() => handleEdit(role)} className="p-1 text-slate-500 hover:text-indigo-600"><PencilIcon className="w-5 h-5"/></button>
                                    <button onClick={() => handleDelete(role)} className="p-1 text-slate-500 hover:text-red-600"><TrashIcon className="w-5 h-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
            {isModalOpen && <RoleModal role={selectedRole} onClose={handleCloseModal} onSave={onSaveRole} />}
        </div>
    );
};

export default RoleManagementPage;