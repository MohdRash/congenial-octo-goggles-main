
import React, { useState, useMemo } from 'react';
// Fix: Removed unused 'Role' import as it doesn't exist in types.
import { DealStage, User, Deal } from '../../types';
import Card from '../ui/Card';
import StatCard from '../dashboard/StatCard';
import { ArrowTrendingUpIcon, CurrencyDollarIcon, DealsIcon } from '../ui/Icons';

interface ReportingPageProps {
    deals: Deal[];
    users: User[];
}

const ReportingPage: React.FC<ReportingPageProps> = ({ deals, users }) => {
    const [filters, setFilters] = useState({
        dateFrom: '',
        dateTo: '',
        team: 'all',
        userId: 'all',
    });

    // Fix: Compare against user.role.name instead of user.role.
    const salesReps = useMemo(() => users.filter(u => u.role?.name === 'Sales Rep' || u.role?.name === 'Sales Manager'), [users]);
    const userMap = useMemo(() => new Map(users.map(u => [u.id, u.name])), [users]);

    const filteredDeals = useMemo(() => {
        return deals.filter(deal => {
            const dealDate = new Date(deal.closeDate);
            if (filters.dateFrom && dealDate < new Date(filters.dateFrom)) return false;
            if (filters.dateTo && dealDate > new Date(filters.dateTo)) return false;
            
            const owner = users.find(u => u.id === deal.ownerId);
            if (!owner) return false;

            if (filters.team !== 'all' && owner.team !== filters.team) return false;
            if (filters.userId !== 'all' && owner.id !== filters.userId) return false;
            
            return true;
        });
    }, [filters, deals, users]);

    const reportStats = useMemo(() => {
        const wonDeals = filteredDeals.filter(d => d.stage === DealStage.CLOSED_WON);
        const revenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
        const dealsWon = wonDeals.length;
        const avgDealSize = dealsWon > 0 ? revenue / dealsWon : 0;
        return { revenue, dealsWon, avgDealSize };
    }, [filteredDeals]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleExport = () => {
        const headers = ["Title", "Company", "Value", "Owner", "Stage", "Close Date"];
        const csvContent = [
            headers.join(','),
            ...filteredDeals.map(d => [
                `"${d.title.replace(/"/g, '""')}"`,
                `"${d.companyName.replace(/"/g, '""')}"`,
                d.value,
                `"${userMap.get(d.ownerId) || 'Unknown'}"`,
                d.stage,
                d.closeDate
            ].join(','))
        ].join('\n');
    
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "sales_report.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Advanced Reporting</h1>
                 <button onClick={handleExport} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                    Export to CSV
                </button>
            </div>

            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <input type="date" name="dateFrom" value={filters.dateFrom} onChange={handleFilterChange} className="form-input" />
                    <input type="date" name="dateTo" value={filters.dateTo} onChange={handleFilterChange} className="form-input" />
                    <select name="team" value={filters.team} onChange={handleFilterChange} className="form-select">
                        <option value="all">All Teams</option>
                        {[...new Set(salesReps.map(u => u.team))].map(team => <option key={team} value={team}>{team}</option>)}
                    </select>
                    <select name="userId" value={filters.userId} onChange={handleFilterChange} className="form-select">
                        <option value="all">All Users</option>
                        {salesReps.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                    </select>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <StatCard title="Total Revenue" value={`$${reportStats.revenue.toLocaleString()}`} icon={<CurrencyDollarIcon className="w-6 h-6"/>} />
                 <StatCard title="Deals Won" value={reportStats.dealsWon.toString()} icon={<DealsIcon className="w-6 h-6"/>} />
                 <StatCard title="Average Deal Size" value={`$${reportStats.avgDealSize.toLocaleString(undefined, {maximumFractionDigits: 0})}`} icon={<ArrowTrendingUpIcon className="w-6 h-6"/>} />
            </div>

            <Card className="overflow-x-auto no-scrollbar">
                <h2 className="text-xl font-bold mb-4">Filtered Deals ({filteredDeals.length})</h2>
                <table className="w-full text-left">
                     <thead>
                        <tr className="border-b">
                            <th className="p-3">Deal Title</th>
                            <th className="p-3">Company</th>
                            <th className="p-3">Value</th>
                            <th className="p-3">Owner</th>
                            <th className="p-3">Stage</th>
                        </tr>
                     </thead>
                     <tbody>
                        {filteredDeals.map(deal => (
                            <tr key={deal.id} className="border-b hover:bg-slate-50">
                                <td className="p-3 font-semibold">{deal.title}</td>
                                <td className="p-3">{deal.companyName}</td>
                                <td className="p-3">${deal.value.toLocaleString()}</td>
                                <td className="p-3">{salesReps.find(u => u.id === deal.ownerId)?.name}</td>
                                <td className="p-3">{deal.stage}</td>
                            </tr>
                        ))}
                     </tbody>
                </table>
            </Card>
        </div>
    );
};

export default ReportingPage;