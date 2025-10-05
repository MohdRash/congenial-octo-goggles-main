

import React, { useContext, useMemo, useState, useEffect } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { UserContext } from '../../contexts/UserContext';
import { Deal, DealStage, Goal } from '../../types';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface PersonalAnalyticsPageProps {
    deals: Deal[];
    goals: Goal[];
    onSaveGoal: (goal: Goal) => Promise<void>;
    onDeleteGoal: (goalId: string) => void;
}

const GoalModal: React.FC<{
    goal: Goal | null,
    userId: string,
    onClose: () => void,
    onSave: (goal: Goal) => Promise<void>
}> = ({ goal, userId, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        metric: goal?.metric || 'Revenue',
        target: goal?.target || 100000,
        period: goal?.period || 'Monthly'
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: name === 'target' ? Number(value) : value}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const goalToSave: Goal = {
            id: goal?.id || '',
            userId: userId,
            current: goal?.current || 0,
            ...formData
        } as Goal;
        await onSave(goalToSave);
        setIsLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
            <Card className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{goal ? 'Edit Goal' : 'Set New Goal'}</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <select name="metric" value={formData.metric} onChange={handleChange} className="form-select w-full">
                        <option>Revenue</option>
                        <option>Meetings</option>
                        <option>Calls</option>
                     </select>
                     <input name="target" type="number" value={formData.target} onChange={handleChange} placeholder="Target" className="form-input w-full"/>
                     <select name="period" value={formData.period} onChange={handleChange} className="form-select w-full">
                        <option>Weekly</option>
                        <option>Monthly</option>
                        <option>Quarterly</option>
                     </select>
                     <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-400">
                           {isLoading ? 'Saving...' : 'Save Goal'}
                        </button>
                     </div>
                </form>
            </Card>
        </div>
    );
};


const GoalProgress: React.FC<{ goal: Goal, onEdit: () => void, onDelete: () => void }> = ({ goal, onEdit, onDelete }) => {
    const percentage = Math.min((goal.current / goal.target) * 100, 100);
    return (
        <div className="p-3 bg-slate-50 rounded-lg group">
            <div className="flex justify-between items-baseline mb-1">
                <span className="font-semibold text-slate-700">{goal.period} {goal.metric}</span>
                <span className="text-sm text-slate-500">
                    {goal.metric === 'Revenue' ? `$${goal.current.toLocaleString()}` : goal.current} / 
                    {goal.metric === 'Revenue' ? ` $${goal.target.toLocaleString()}` : ` ${goal.target}`}
                </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div
                    className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
            <div className="text-right mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onEdit} className="text-xs font-semibold text-indigo-600 mr-2">Edit</button>
                <button onClick={onDelete} className="text-xs font-semibold text-red-600">Delete</button>
            </div>
        </div>
    );
};


const PersonalAnalyticsPage: React.FC<PersonalAnalyticsPageProps> = ({ deals, goals, onSaveGoal, onDeleteGoal }) => {
    const { currentUser } = useContext(UserContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

    const myDeals = useMemo(() => {
        if (!currentUser) return [];
        return deals.filter(d => d.ownerId === currentUser.id);
    }, [deals, currentUser]);
    
    const myGoals = useMemo(() => {
        if(!currentUser) return [];
        return goals.filter(g => g.userId === currentUser.id);
    }, [goals, currentUser]);

    const salesCycleData = useMemo(() => {
        const wonDeals = myDeals.filter(d => d.stage === DealStage.CLOSED_WON && d.created_at);
        if (wonDeals.length === 0) return { avg: 0 };
        
        const totalCycleMillis = wonDeals.reduce((sum, deal) => {
            const created = new Date(deal.created_at).getTime();
            const closed = new Date(deal.closeDate).getTime();
            return sum + (closed - created);
        }, 0);
        
        const avgCycleMillis = totalCycleMillis / wonDeals.length;
        const avgCycleDays = avgCycleMillis / (1000 * 60 * 60 * 24);

        return { avg: avgCycleDays };
    }, [myDeals]);

    const winLossData = useMemo(() => {
        const closedDeals = myDeals.filter(d => d.stage === DealStage.CLOSED_WON || d.stage === DealStage.CLOSED_LOST);
        const wins = closedDeals.filter(d => d.stage === DealStage.CLOSED_WON).length;
        return [
            { name: 'Won', value: wins, fill: '#10b981' },
            { name: 'Lost', value: closedDeals.length - wins, fill: '#ef4444' }
        ];
    }, [myDeals]);
    
    const handleOpenModal = (goal: Goal | null = null) => {
        setEditingGoal(goal);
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
            <h1 className="text-3xl font-bold text-slate-800">My Performance Analytics</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-800">My Goals</h3>
                        <button onClick={() => handleOpenModal()} className="px-3 py-1 bg-indigo-600 text-white text-sm font-semibold rounded-lg">Set Goal</button>
                    </div>
                    <div className="space-y-4">
                        {myGoals.map(goal => <GoalProgress key={goal.id} goal={goal} onEdit={() => handleOpenModal(goal)} onDelete={() => onDeleteGoal(goal.id)} />)}
                    </div>
                </Card>
                <Card>
                    <h3 className="text-xl font-bold text-slate-800 mb-4 text-center">Win/Loss Ratio</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={winLossData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {winLossData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
                 <Card className="flex flex-col items-center justify-center">
                    <p className="text-lg font-medium text-slate-500">Average Sales Cycle</p>
                    <p className="text-5xl font-bold text-indigo-600 my-2">{salesCycleData.avg.toFixed(0)}</p>
                    <p className="text-slate-500">days</p>
                </Card>
            </div>
            {isModalOpen && <GoalModal goal={editingGoal} userId={currentUser.id} onClose={handleCloseModal} onSave={onSaveGoal} />}
        </div>
    );
};

export default PersonalAnalyticsPage;
