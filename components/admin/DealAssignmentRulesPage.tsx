

import React, { useState, useEffect } from 'react';
import { DealAssignmentRule } from '../../types';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface DealAssignmentRulesPageProps {
    rules: DealAssignmentRule[];
    onSaveRule: (rule: DealAssignmentRule) => Promise<void>;
    onDeleteRule: (ruleId: string) => void;
}

const RuleModal: React.FC<{
    rule: DealAssignmentRule | null;
    onClose: () => void;
    onSave: (rule: DealAssignmentRule) => Promise<void>;
}> = ({ rule, onClose, onSave }) => {
    const [name, setName] = useState(rule?.name || '');
    const [criteria, setCriteria] = useState(rule?.criteria || '');
    const [assignTo, setAssignTo] = useState(rule?.assignTo || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if(!name || !criteria || !assignTo) return;
        setIsLoading(true);
        await onSave({ id: rule?.id || '', name, criteria, assignTo });
        setIsLoading(false);
        onClose();
    };

    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">{rule ? 'Edit Rule' : 'Create New Rule'}</h2>
                <div className="space-y-4">
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="Rule Name" className="w-full form-input" />
                    <input value={criteria} onChange={e => setCriteria(e.target.value)} placeholder="Criteria (e.g., Deal Value > 100000)" className="w-full form-input" />
                    <input value={assignTo} onChange={e => setAssignTo(e.target.value)} placeholder="Assign To (User or Team Name)" className="w-full form-input" />
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                    <button onClick={handleSubmit} disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                        {isLoading ? 'Saving...' : 'Save Rule'}
                    </button>
                </div>
            </Card>
        </div>
    );
};


const DealAssignmentRulesPage: React.FC<DealAssignmentRulesPageProps> = ({ rules, onSaveRule, onDeleteRule }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRule, setSelectedRule] = useState<DealAssignmentRule | null>(null);

    const handleEdit = (rule: DealAssignmentRule) => {
        setSelectedRule(rule);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedRule(null);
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


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Deal Assignment Rules</h1>
                <button onClick={handleCreate} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                    Create New Rule
                </button>
            </div>
            <p className="text-slate-600">Automate your lead distribution to ensure the right reps get the right deals, instantly.</p>

            <div className="space-y-4">
                {rules.map((rule, index) => (
                    <Card key={rule.id} className="!p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <span className="text-lg font-bold text-slate-400 mr-4">#{index + 1}</span>
                                <div>
                                    <h2 className="font-bold text-slate-800">{rule.name}</h2>
                                    <div className="flex items-center text-sm text-slate-600 mt-1 flex-wrap">
                                        <span className="font-semibold mr-2">IF</span>
                                        <span className="bg-slate-100 px-2 py-0.5 rounded-md">{rule.criteria}</span>
                                        <span className="font-semibold mx-2">THEN ASSIGN TO</span>
                                        <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-semibold">{rule.assignTo}</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <button onClick={() => handleEdit(rule)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 mr-4">Edit</button>
                                <button onClick={() => onDeleteRule(rule.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Delete</button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
            {isModalOpen && <RuleModal rule={selectedRule} onClose={handleCloseModal} onSave={onSaveRule} />}
        </div>
    );
};

export default DealAssignmentRulesPage;
