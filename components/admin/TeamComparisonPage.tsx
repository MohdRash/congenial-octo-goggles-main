
import React, { useState, useMemo } from 'react';
// Fix: Removed unused 'Role' import as it doesn't exist in types.
import { DealStage, User, Deal } from '../../types';
import Card from '../ui/Card';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';

interface TeamComparisonPageProps {
    users: User[];
    deals: Deal[];
}

const TeamComparisonPage: React.FC<TeamComparisonPageProps> = ({ users, deals }) => {
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
    // Fix: Compare against user.role.name instead of user.role.
    const salesReps = useMemo(() => users.filter(u => u.role?.name === 'Sales Rep' || u.role?.name === 'Sales Manager'), [users]);

    const handleUserSelection = (userId: string) => {
        setSelectedUserIds(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const comparisonData = useMemo(() => {
        return selectedUserIds.map(id => {
            const user = salesReps.find(u => u.id === id);
            if (!user) return null;

            const userDeals = deals.filter(d => d.ownerId === user.id);
            const wonDeals = userDeals.filter(d => d.stage === DealStage.CLOSED_WON);
            const closedDealsCount = userDeals.filter(d => d.stage === DealStage.CLOSED_WON || d.stage === DealStage.CLOSED_LOST).length;
            
            const revenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
            const dealsWon = wonDeals.length;
            const winRate = closedDealsCount > 0 ? (dealsWon / closedDealsCount) * 100 : 0;
            const avgDealSize = dealsWon > 0 ? revenue / dealsWon : 0;

            return { user, revenue, dealsWon, winRate, avgDealSize };
        }).filter((d): d is NonNullable<typeof d> => d !== null);
    }, [selectedUserIds, salesReps, deals]);

    const chartData = useMemo(() => {
        const metrics = [
            { name: 'Revenue', key: 'revenue' },
            { name: 'Deals Won', key: 'dealsWon' },
            { name: 'Win Rate', key: 'winRate' },
            { name: 'Avg Deal Size', key: 'avgDealSize' },
        ];

        // Find max values for normalization (0-100 scale)
        const maxValues = metrics.reduce((acc, metric) => {
            const values = comparisonData.map(d => d ? d[metric.key as keyof typeof d] as number : 0);
            const max = Math.max(...values, 0);
            acc[metric.key] = max === 0 ? 1 : max;
            return acc;
        }, {} as Record<string, number>);

        const data = metrics.map(metric => {
            const entry: { subject: string, [key: string]: string | number } = { subject: metric.name };
            comparisonData.forEach(d => {
                if (d) {
                    entry[d.user.name] = (d[metric.key as keyof typeof d] as number / maxValues[metric.key]) * 100;
                }
            });
            return entry;
        });
        return data;
    }, [comparisonData]);
    
    const userColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Team Performance Comparison</h1>
            <Card>
                <h2 className="text-xl font-bold mb-4">Select Team Members to Compare</h2>
                <div className="flex flex-wrap gap-2">
                    {salesReps.map(user => (
                        <button
                            key={user.id}
                            onClick={() => handleUserSelection(user.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg border-2 ${selectedUserIds.includes(user.id) ? 'border-indigo-600 bg-indigo-50' : 'border-transparent bg-slate-100'}`}
                        >
                            <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                            <span className="font-semibold">{user.name}</span>
                        </button>
                    ))}
                </div>
            </Card>

            {comparisonData.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <h3 className="text-xl font-bold mb-4">Side-by-Side Stats</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {comparisonData.map((data, i) => (
                                data && <div key={data.user.id} className="p-4 rounded-lg" style={{backgroundColor: `${userColors[i % userColors.length]}20`}}>
                                    <h4 className="font-bold text-lg" style={{color: userColors[i % userColors.length]}}>{data.user.name}</h4>
                                    <ul className="mt-2 space-y-1 text-sm">
                                        <li><strong>Revenue:</strong> ${data.revenue.toLocaleString()}</li>
                                        <li><strong>Deals Won:</strong> {data.dealsWon}</li>
                                        <li><strong>Win Rate:</strong> {data.winRate.toFixed(1)}%</li>
                                        <li><strong>Avg. Deal Size:</strong> ${data.avgDealSize.toLocaleString(undefined, {maximumFractionDigits: 0})}</li>
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card>
                        <h3 className="text-xl font-bold mb-4">Performance Radar</h3>
                         <ResponsiveContainer width="100%" height={300}>
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                                <PolarGrid />
                                <PolarAngleAxis dataKey="subject" />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                                {comparisonData.map((d, i) => (
                                   d && <Radar key={d.user.id} name={d.user.name} dataKey={d.user.name} stroke={userColors[i % userColors.length]} fill={userColors[i % userColors.length]} fillOpacity={0.6} />
                                ))}
                                <Legend />
                            </RadarChart>
                        </ResponsiveContainer>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default TeamComparisonPage;
