
import React, { useMemo, useState } from 'react';
// Fix: Removed unused 'Role' import as it doesn't exist in types.
import { User, DealStage, CommissionRule, Deal } from '../../types';
import Card from '../ui/Card';
import { CloseIcon } from '../ui/Icons';

interface CommissionPageProps {
    users: User[];
    deals: Deal[];
    rules: CommissionRule[];
    onUpdateRules: (rules: CommissionRule[]) => void;
}

const calculateCommission = (revenue: number, rules: CommissionRule[]) => {
    const sortedRules = [...rules].sort((a, b) => b.threshold - a.threshold);
    let commission = 0;
    let remainingRevenue = revenue;

    for (const rule of sortedRules) {
        if (remainingRevenue > rule.threshold) {
            const applicableRevenue = remainingRevenue - rule.threshold;
            commission += applicableRevenue * (rule.rate / 100);
            remainingRevenue = rule.threshold;
        }
    }
    const baseRule = sortedRules.find(r => r.threshold === 0);
    if (baseRule && remainingRevenue > 0) {
        commission += remainingRevenue * (baseRule.rate / 100);
    }

    return commission;
};

const EditRulesModal: React.FC<{
    rules: CommissionRule[],
    onClose: () => void,
    onSave: (rules: CommissionRule[]) => void
}> = ({ rules: initialRules, onClose, onSave }) => {
    const [rules, setRules] = useState([...initialRules].sort((a,b) => a.threshold - b.threshold));

    const handleRuleChange = (index: number, field: 'threshold' | 'rate', value: string) => {
        const newRules = [...rules];
        newRules[index] = { ...newRules[index], [field]: parseFloat(value) || 0 };
        setRules(newRules);
    };

    const handleSave = () => {
        onSave(rules);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Edit Commission Rules</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6"/></button>
                </div>
                <div className="space-y-4">
                    {rules.map((rule, index) => (
                        <div key={rule.id} className="grid grid-cols-2 gap-4 items-center">
                            <input
                                type="number"
                                value={rule.threshold}
                                onChange={e => handleRuleChange(index, 'threshold', e.target.value)}
                                className="form-input"
                                placeholder="Threshold ($)"
                                disabled={rule.threshold === 0} // Base rule threshold is not editable
                            />
                            <input
                                type="number"
                                value={rule.rate}
                                onChange={e => handleRuleChange(index, 'rate', e.target.value)}
                                className="form-input"
                                placeholder="Rate (%)"
                            />
                        </div>
                    ))}
                </div>
                <div className="flex justify-end space-x-3 pt-6">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-lg">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save Rules</button>
                </div>
            </Card>
        </div>
    );
}

const CommissionPage: React.FC<CommissionPageProps> = ({ users, deals, rules, onUpdateRules }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const salesTeamData = useMemo(() => {
        // Fix: Compare against user.role.name instead of user.role.
        const salesTeam = users.filter(u => u.role?.name === 'Sales Rep' || u.role?.name === 'Sales Manager');
        return salesTeam.map(user => {
            const wonDeals = deals.filter(d => d.ownerId === user.id && d.stage === DealStage.CLOSED_WON);
            const totalRevenue = wonDeals.reduce((sum, deal) => sum + deal.value, 0);
            const totalCommission = calculateCommission(totalRevenue, rules);
            return {
                user,
                totalRevenue,
                totalCommission,
                dealsWon: wonDeals.length
            };
        });
    }, [users, deals, rules]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Commission Management</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-1">
                    <h2 className="text-xl font-bold mb-4">Commission Rules</h2>
                    <div className="space-y-3">
                        {rules.sort((a,b) => a.threshold - b.threshold).map(rule => (
                            <div key={rule.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                <span className="text-sm text-slate-600">
                                    For revenue over ${rule.threshold.toLocaleString()}
                                </span>
                                <span className="font-bold text-indigo-600 text-lg">{rule.rate}%</span>
                            </div>
                        ))}
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="mt-4 w-full px-4 py-2 text-sm bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300">
                        Edit Rules
                    </button>
                </Card>

                <Card className="md:col-span-2 overflow-x-auto no-scrollbar">
                     <h2 className="text-xl font-bold mb-4">Team Commissions (YTD)</h2>
                     <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="p-3 text-sm font-semibold text-slate-500">Team Member</th>
                                <th className="p-3 text-sm font-semibold text-slate-500">Deals Won</th>
                                <th className="p-3 text-sm font-semibold text-slate-500">Total Revenue</th>
                                <th className="p-3 text-sm font-semibold text-slate-500">Commission</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesTeamData.map(({ user, totalRevenue, totalCommission, dealsWon }) => (
                                <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="p-3 font-medium text-slate-800 flex items-center">
                                        <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full mr-3"/>
                                        {user.name}
                                    </td>
                                    <td className="p-3 text-slate-600 font-semibold">{dealsWon}</td>
                                    <td className="p-3 text-slate-600">${totalRevenue.toLocaleString()}</td>
                                    <td className="p-3 text-green-600 font-bold">${totalCommission.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>
            </div>
            {isModalOpen && <EditRulesModal rules={rules} onClose={() => setIsModalOpen(false)} onSave={onUpdateRules} />}
        </div>
    );
};

export default CommissionPage;