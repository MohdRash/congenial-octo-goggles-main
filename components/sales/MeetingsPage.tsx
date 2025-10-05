

import React, { useState, useCallback, useContext, useEffect } from 'react';
import { Meeting, Deal } from '../../types';
import Card from '../ui/Card';
import { SparklesIcon, CloseIcon, PencilIcon, TrashIcon } from '../ui/Icons';
import { getMeetingPrepNotes } from '../../services/geminiService';
import { UserContext } from '../../contexts/UserContext';

interface MeetingsPageProps {
    deals: Deal[];
    meetings: Meeting[];
    onSaveMeeting: (meeting: Meeting) => Promise<void>;
    onDeleteMeeting: (meetingId: string) => void;
}

interface PrepNotes {
    objective: string;
    talking_points: string[];
    key_questions: string[];
}

const MeetingModal: React.FC<{
    meeting: Meeting | null;
    deals: Deal[];
    ownerId: string;
    onClose: () => void;
    onSave: (meeting: Meeting) => Promise<void>;
}> = ({ meeting, deals, ownerId, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: meeting?.title || '',
        participants: meeting?.participants.join(', ') || '',
        startTime: meeting?.startTime ? new Date(meeting.startTime).toISOString().slice(0, 16) : '',
        endTime: meeting?.endTime ? new Date(meeting.endTime).toISOString().slice(0, 16) : '',
        relatedDealId: meeting?.relatedDealId || undefined
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const meetingToSave: Meeting = {
            id: meeting?.id || '',
            ownerId: ownerId,
            title: formData.title,
            participants: formData.participants.split(',').map(p => p.trim()),
            startTime: new Date(formData.startTime).toISOString(),
            endTime: new Date(formData.endTime).toISOString(),
            relatedDealId: formData.relatedDealId
        };
        await onSave(meetingToSave);
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{meeting ? 'Edit Meeting' : 'Schedule Meeting'}</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="title" value={formData.title} onChange={handleChange} placeholder="Meeting Title" className="form-input w-full" required />
                    <input name="participants" value={formData.participants} onChange={handleChange} placeholder="Participants (comma-separated)" className="form-input w-full" required />
                    <div className="grid grid-cols-2 gap-4">
                        <input name="startTime" type="datetime-local" value={formData.startTime} onChange={handleChange} className="form-input" required/>
                        <input name="endTime" type="datetime-local" value={formData.endTime} onChange={handleChange} className="form-input" required/>
                    </div>
                    <select name="relatedDealId" value={formData.relatedDealId} onChange={handleChange} className="form-select w-full">
                        <option value="">Link to a deal (optional)</option>
                        {deals.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                    </select>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                            {isLoading ? 'Saving...' : 'Save Meeting'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};


const MeetingsPage: React.FC<MeetingsPageProps> = ({ deals, meetings, onSaveMeeting, onDeleteMeeting }) => {
    const { currentUser } = useContext(UserContext);
    const [prepNotes, setPrepNotes] = useState<{[key: string]: PrepNotes}>({});
    const [loadingNoteId, setLoadingNoteId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

    const handleGeneratePrep = useCallback(async (meeting: Meeting) => {
        setLoadingNoteId(meeting.id);
        const deal = meeting.relatedDealId ? deals.find(d => d.id === meeting.relatedDealId) : undefined;
        try {
            const result = await getMeetingPrepNotes(meeting, deal);
            setPrepNotes(prev => ({...prev, [meeting.id]: JSON.parse(result)}));
        } catch (e) {
            console.error(e);
            alert("Failed to generate meeting prep notes.");
        } finally {
            setLoadingNoteId(null);
        }
    }, [deals]);
    
    const handleOpenModal = (meeting: Meeting | null = null) => {
        setEditingMeeting(meeting);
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


    if (!currentUser) return null;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Upcoming Meetings</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">Schedule Meeting</button>
            </div>
            <div className="space-y-4">
                {meetings.sort((a,b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()).map(meeting => (
                    <Card key={meeting.id}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-1">
                                <h2 className="text-lg font-bold text-slate-800">{meeting.title}</h2>
                                <p className="text-sm text-slate-500 font-semibold">{new Date(meeting.startTime).toLocaleString()}</p>
                                <p className="text-sm text-slate-500 mt-1">With: {meeting.participants.join(', ')}</p>
                                <div className="mt-4 flex items-center space-x-2">
                                    <button
                                        onClick={() => handleGeneratePrep(meeting)}
                                        disabled={!!loadingNoteId}
                                        className="flex items-center px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300"
                                    >
                                        <SparklesIcon className="w-4 h-4 mr-2" />
                                        {loadingNoteId === meeting.id ? 'Generating...' : (prepNotes[meeting.id] ? 'Regenerate' : 'AI Prep')}
                                    </button>
                                    <button onClick={() => handleOpenModal(meeting)} className="p-1 text-slate-400 hover:text-indigo-600"><PencilIcon className="w-4 h-4"/></button>
                                    <button onClick={() => onDeleteMeeting(meeting.id)} className="p-1 text-slate-400 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
                                </div>
                            </div>
                             <div className="md:col-span-2">
                                {loadingNoteId === meeting.id && <p className="text-slate-500 animate-pulse">Preparing your briefing...</p>}
                                {prepNotes[meeting.id] && (
                                    <div className="space-y-3 bg-slate-50 p-4 rounded-lg text-sm">
                                        <div>
                                            <h4 className="font-semibold text-slate-700">Objective</h4>
                                            <p className="text-slate-600">{prepNotes[meeting.id].objective}</p>
                                        </div>
                                         <div>
                                            <h4 className="font-semibold text-slate-700">Key Talking Points</h4>
                                            <ul className="list-disc list-inside text-slate-600">
                                                {prepNotes[meeting.id].talking_points.map((p, i) => <li key={i}>{p}</li>)}
                                            </ul>
                                        </div>
                                         <div>
                                            <h4 className="font-semibold text-slate-700">Questions to Ask</h4>
                                            <ul className="list-disc list-inside text-slate-600">
                                                {prepNotes[meeting.id].key_questions.map((q, i) => <li key={i}>{q}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
            {isModalOpen && <MeetingModal meeting={editingMeeting} deals={deals} ownerId={currentUser.id} onClose={handleCloseModal} onSave={onSaveMeeting} />}
        </div>
    );
};

export default MeetingsPage;
