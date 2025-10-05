

import React, { useState, useCallback } from 'react';
import { Deal } from '../../types';
import { getAIEmailSuggestion } from '../../services/geminiService';
import Card from '../ui/Card';
import { CloseIcon, SparklesIcon } from '../ui/Icons';

interface EmailModalProps {
    show: boolean;
    onClose: () => void;
    to: string;
    initialSubject?: string;
    initialBody?: string;
    dealContext?: Deal;
    onSend: (to: string, subject: string, body: string) => void;
}

const EmailModal: React.FC<EmailModalProps> = ({ show, onClose, to, initialSubject, initialBody, dealContext, onSend }) => {
    const [subject, setSubject] = useState(initialSubject || '');
    const [body, setBody] = useState(initialBody || '');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [aiObjective, setAiObjective] = useState('Provide a helpful follow-up');

    const handleGenerate = useCallback(async () => {
        if (!dealContext) return;
        setIsGenerating(true);
        try {
            const result = await getAIEmailSuggestion(dealContext, aiObjective);
            const parsed = JSON.parse(result);
            setSubject(parsed.subject);
            setBody(parsed.body);
        } catch (e) {
            console.error(e);
            alert("Failed to generate email content.");
        } finally {
            setIsGenerating(false);
        }
    }, [dealContext, aiObjective]);

    const handleSend = () => {
        if (!subject || !body) return;
        setIsSending(true);
        // Simulate network delay
        setTimeout(() => {
            onSend(to, subject, body);
            setIsSending(false);
        }, 1000);
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Compose Email</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="form-label">To:</label>
                        <input type="email" value={to} readOnly className="form-input w-full bg-slate-100" />
                    </div>
                    <div>
                        <label className="form-label">Subject:</label>
                        <input type="text" value={subject} onChange={e => setSubject(e.target.value)} className="form-input w-full" />
                    </div>
                    {dealContext && (
                        <div className="p-3 bg-slate-50 rounded-lg space-y-2">
                             <label className="text-sm font-medium text-slate-700">AI Assistant</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={aiObjective}
                                    onChange={(e) => setAiObjective(e.target.value)}
                                    className="form-input w-full flex-grow"
                                    placeholder="Enter email objective..."
                                />
                                <button onClick={handleGenerate} disabled={isGenerating} className="flex items-center px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300">
                                    <SparklesIcon className="w-4 h-4 mr-2" />
                                    {isGenerating ? 'Generating...' : 'Generate'}
                                </button>
                            </div>
                        </div>
                    )}
                    <div>
                        <label className="form-label">Body:</label>
                        <textarea value={body} onChange={e => setBody(e.target.value)} className="form-textarea w-full" rows={10}></textarea>
                    </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4 mt-4 border-t">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">
                        Cancel
                    </button>
                    <button onClick={handleSend} disabled={isSending} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400">
                        {isSending ? 'Sending...' : 'Send Email'}
                    </button>
                </div>
            </Card>
        </div>
    );
};

export default EmailModal;
