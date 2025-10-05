

import React, { useState, useEffect } from 'react';
import { SalesPlaybook } from '../../types';
import Card from '../ui/Card';
import { CloseIcon, PencilIcon, TrashIcon } from '../ui/Icons';

interface SalesPlaybooksPageProps {
    playbooks: SalesPlaybook[];
    onSavePlaybook: (playbook: SalesPlaybook) => Promise<void>;
    onDeletePlaybook: (playbookId: string) => void;
}

const PlaybookModal: React.FC<{
    playbook: SalesPlaybook | null,
    onClose: () => void;
    onSave: (playbook: SalesPlaybook) => Promise<void>;
}> = ({ playbook, onClose, onSave }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [stages, setStages] = useState([{ name: 'Stage 1', steps: [''] }]);
    const [isLoading, setIsLoading] = useState(false);
    
    const isEditing = !!playbook;
    
    useEffect(() => {
        if(isEditing){
            setTitle(playbook.title);
            setDescription(playbook.description);
            setStages(playbook.stages);
        }
    }, [isEditing, playbook])

    const handleStageChange = (index: number, value: string) => {
        const newStages = [...stages];
        newStages[index].name = value;
        setStages(newStages);
    };

    const handleStepChange = (stageIndex: number, stepIndex: number, value: string) => {
        const newStages = [...stages];
        newStages[stageIndex].steps[stepIndex] = value;
        setStages(newStages);
    };
    
    const addStep = (stageIndex: number) => {
        const newStages = [...stages];
        newStages[stageIndex].steps.push('');
        setStages(newStages);
    };

    const addStage = () => setStages([...stages, { name: `Stage ${stages.length + 1}`, steps: [''] }]);

    const handleSubmit = async () => {
        setIsLoading(true);
        const id = isEditing ? playbook.id : '';
        await onSave({ id, title, description, stages });
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Playbook' : 'Create New Playbook'}</h2>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 no-scrollbar">
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Playbook Title" className="w-full form-input" />
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full form-textarea" />
                    {stages.map((stage, sIndex) => (
                        <div key={sIndex} className="p-3 bg-slate-50 rounded-lg">
                            <input value={stage.name} onChange={e => handleStageChange(sIndex, e.target.value)} placeholder="Stage Name" className="w-full form-input mb-2" />
                            {stage.steps.map((step, pIndex) => (
                                <input key={pIndex} value={step} onChange={e => handleStepChange(sIndex, pIndex, e.target.value)} placeholder={`Step ${pIndex + 1}`} className="w-full form-input mb-1" />
                            ))}
                            <button onClick={() => addStep(sIndex)} className="text-sm text-indigo-600">+ Add Step</button>
                        </div>
                    ))}
                    <button onClick={addStage} className="text-sm font-semibold p-2 bg-slate-200 rounded-md w-full">+ Add Stage</button>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                    <button onClick={handleSubmit} disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                        {isLoading ? 'Saving...' : 'Save Playbook'}
                    </button>
                </div>
            </Card>
        </div>
    );
};


const SalesPlaybooksPage: React.FC<SalesPlaybooksPageProps> = ({ playbooks, onSavePlaybook, onDeletePlaybook }) => {
    const [selectedPlaybook, setSelectedPlaybook] = useState<SalesPlaybook | null>(playbooks[0] || null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlaybook, setEditingPlaybook] = useState<SalesPlaybook | null>(null);
    
    const handleOpenModal = (playbook: SalesPlaybook | null = null) => {
        setEditingPlaybook(playbook);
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


    const handleDelete = (playbook: SalesPlaybook) => {
        if (window.confirm(`Are you sure you want to delete the playbook "${playbook.title}"?`)) {
            onDeletePlaybook(playbook.id);
            if (selectedPlaybook?.id === playbook.id) {
                setSelectedPlaybook(playbooks[0] || null);
            }
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Sales Playbooks</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                    Create New Playbook
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1 h-fit">
                    <h2 className="text-xl font-bold mb-4">Available Playbooks</h2>
                    <ul className="space-y-2">
                        {playbooks.map(playbook => (
                            <li key={playbook.id} className={`p-3 rounded-lg flex justify-between items-center ${selectedPlaybook?.id === playbook.id ? 'bg-indigo-100' : 'hover:bg-slate-50'}`}>
                                <button
                                    onClick={() => setSelectedPlaybook(playbook)}
                                    className='text-left w-full'
                                >
                                    <p className={`font-semibold ${selectedPlaybook?.id === playbook.id ? 'text-indigo-800' : ''}`}>{playbook.title}</p>
                                    <p className="text-xs text-slate-500">{playbook.description}</p>
                                </button>
                                <div className="flex items-center flex-shrink-0 ml-2">
                                    <button onClick={() => handleOpenModal(playbook)} className="p-1 text-slate-500 hover:text-indigo-600"><PencilIcon className="w-4 h-4"/></button>
                                    <button onClick={() => handleDelete(playbook)} className="p-1 text-slate-500 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>

                <div className="lg:col-span-2">
                    {selectedPlaybook ? (
                        <Card>
                            <h2 className="text-2xl font-bold mb-2">{selectedPlaybook.title}</h2>
                            <p className="text-slate-600 mb-6">{selectedPlaybook.description}</p>
                            <div className="space-y-6">
                                {selectedPlaybook.stages.map((stage, index) => (
                                    <div key={index}>
                                        <div className="flex items-center mb-2">
                                            <span className="flex items-center justify-center w-8 h-8 bg-indigo-600 text-white font-bold rounded-full mr-3">{index + 1}</span>
                                            <h3 className="text-lg font-semibold text-slate-800">{stage.name}</h3>
                                        </div>
                                        <ul className="list-disc list-inside ml-11 space-y-1 text-slate-700">
                                            {stage.steps.map((step, stepIndex) => (
                                                <li key={stepIndex}>{step}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    ) : (
                        <Card className="flex items-center justify-center h-full">
                            <p className="text-slate-500">Select a playbook to view its details, or create a new one.</p>
                        </Card>
                    )}
                </div>
            </div>
            {isModalOpen && <PlaybookModal playbook={editingPlaybook} onClose={handleCloseModal} onSave={onSavePlaybook} />}
        </div>
    );
};

export default SalesPlaybooksPage;