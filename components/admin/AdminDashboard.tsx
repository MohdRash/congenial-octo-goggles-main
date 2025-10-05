
import React, { useMemo, useState, useCallback } from 'react';
import StatCard from '../dashboard/StatCard';
import { ArrowTrendingUpIcon, DealsIcon, TeamIcon, SparklesIcon } from '../ui/Icons';
import { Deal, DealStage, User, Activity, PerformanceData } from '../../types';
import DealsTable from '../deals/DealsTable';
import Card from '../ui/Card';
import PerformanceChart from '../dashboard/PerformanceChart';
import GoalTracker from '../dashboard/GoalTracker';
import ForecastingChart from './ForecastingChart';
import WinLossAnalysis from './WinLossAnalysis';
import ActivityFeed from '../dashboard/ActivityFeed';
import AITeamInsights from './AITeamInsights';
import PipelineHealthChart from './PipelineHealthChart';
import { getSalesForecast } from '../../services/geminiService';

interface AdminDashboardProps {
    deals: Deal[];
    users: User[];
    activities: Activity[];
    onDealClick: (deal: Deal) => void;
}

type LeaderboardSortKey = 'revenue' | 'dealsWon' | 'winRate';

const getScoreColorClass = (score: number) => {
    if (score > 85) return 'text-green-600';
    if (score > 60) return 'text-yellow-600';
    return 'text-red-600';
};


const RecentLeadScores: React.FC<{deals: Deal[], onDealClick: (deal: Deal) => void}> = ({ deals, onDealClick }) => {
    const recentDeals = useMemo(() => {
        return [...deals]
            .filter(d => d.stage !== DealStage.CLOSED_LOST && d.stage !== DealStage.CLOSED_WON)
            .sort((a, b) => new Date(b.lastContact).getTime() - new Date(a.lastContact).getTime())
            .slice(0, 5);
    }, [deals]);

    return (
        <Card>
            <div className="flex items-center mb-4">
                <SparklesIcon className="w-6 h-6 text-indigo-600 mr-3" />
                <h3 className="text-xl font-bold text-slate-800">Recent Lead Scores</h3>
            </div>
            <ul className="space-y-3">
                {recentDeals.map(deal => (
                    <li key={deal.id} onClick={() => onDealClick(deal)} className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                        <div>
                            <p className="font-semibold text-slate-800">{deal.title}</p>
                            <p className="text-sm text-slate-500">{deal.companyName}</p>
                        </div>
                        {deal.leadScore && (
                            <p className={`text-xl font-bold ${getScoreColorClass(deal.leadScore.score)}`}>
                                {deal.leadScore.score}
                            </p>
                        )}
                    </li>
                ))}
            </ul>
        </Card>
    );
}

const Leaderboard: React.FC<{users: User[], deals: Deal[]}> = ({ users, deals }) => {
    const [sortKey, setSortKey] = useState<LeaderboardSortKey>('revenue');

    const leaderboardData = useMemo(() => {
        return users
            .filter(u => u.role?.name !== 'Admin')
            .map(user => {
                const userDeals = deals.filter(d => d.ownerId === user.id);
                const wonDeals = userDeals.filter(d => d.stage === DealStage.CLOSED_WON);
                const closedDealsCount = userDeals.filter(d => d.stage === DealStage.CLOSED_WON || d.stage === DealStage.CLOSED_LOST).length;
                
                const revenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
                const dealsWon = wonDeals.length;
                const winRate = closedDealsCount > 0 ? (dealsWon / closedDealsCount) * 100 : 0;
                
                return { user, revenue, dealsWon, winRate };
            })
            .sort((a, b) => b[sortKey] - a[sortKey])
            .slice(0, 5);
    }, [sortKey, users, deals]);

    const getSortValue = (data: typeof leaderboardData[0]) => {
        switch(sortKey) {
            case 'revenue': return `$${data.revenue.toLocaleString()}`;
            case 'dealsWon': return `${data.dealsWon} deals`;
            case 'winRate': return `${data.winRate.toFixed(0)}%`;
        }
    }

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-800">Top Performers</h3>
                <select 
                    value={sortKey} 
                    onChange={e => setSortKey(e.target.value as LeaderboardSortKey)}
                    className="text-sm border-slate-300 rounded-md bg-slate-50"
                >
                    <option value="revenue">By Revenue</option>
                    <option value="dealsWon">By Deals Won</option>
                    <option value="winRate">By Win Rate</option>
                </select>
            </div>
            <ul className="space-y-4">
                {leaderboardData.map((data, index) => (
                    <li key={data.user.id} className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="text-lg font-bold text-slate-400 mr-4 w-6">#{index + 1}</span>
                            <img src={data.user.avatarUrl} alt={data.user.name} className="w-10 h-10 rounded-full mr-3"/>
                            <div>
                                <p className="font-semibold text-slate-800">{data.user.name}</p>
                                <p className="text-sm text-slate-500">{data.user.team}</p>
                            </div>
                        </div>
                        <p className="font-bold text-lg text-indigo-600">{getSortValue(data)}</p>
                    </li>
                ))}
            </ul>
        </Card>
    )
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ deals, users, activities, onDealClick }) => {
  const salesTeam = useMemo(() => users.filter(u => u.role?.name !== 'Admin'), [users]);

  const [isForecastLoading, setIsForecastLoading] = useState(false);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [forecastError, setForecastError] = useState<string | null>(null);

  const { totalRevenue, totalDealsWon, teamQuota } = useMemo(() => {
    const wonDeals = deals.filter(d => d.stage === DealStage.CLOSED_WON);
    const revenue = wonDeals.reduce((sum, deal) => sum + deal.value, 0);
    const quota = salesTeam.reduce((sum, user) => sum + (user.quota || 0), 0);
    return {
        totalRevenue: revenue,
        totalDealsWon: wonDeals.length,
        teamQuota: quota
    };
  }, [deals, salesTeam]);

  const performanceData = useMemo<PerformanceData[]>(() => {
    const dataByMonth: { [key: string]: { revenue: number, dealsWon: number } } = {};
    const wonDeals = deals.filter(d => d.stage === DealStage.CLOSED_WON);
    
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = d.toLocaleString('default', { month: 'short' });
        dataByMonth[monthKey] = { revenue: 0, dealsWon: 0 };
    }

    wonDeals.forEach(deal => {
        const monthKey = new Date(deal.closeDate).toLocaleString('default', { month: 'short' });
        if (dataByMonth[monthKey]) {
            dataByMonth[monthKey].revenue += deal.value;
            dataByMonth[monthKey].dealsWon += 1;
        }
    });

    return Object.entries(dataByMonth).map(([month, data]) => ({ month, ...data }));
  }, [deals]);

  const handleGenerateForecast = useCallback(async () => {
    setIsForecastLoading(true);
    setForecastError(null);
    try {
        const result = await getSalesForecast(performanceData);
        const forecast = JSON.parse(result);
        
        const nextMonthDate = new Date();
        nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
        const nextMonthName = nextMonthDate.toLocaleString('default', { month: 'short' });
        
        const chartData = [
            ...performanceData.slice(-2).map(p => ({ month: p.month, projected: p.revenue, actual: p.revenue })),
            { month: nextMonthName, projected: forecast.projected_revenue, actual: null }
        ];
        setForecastData(chartData);
    } catch (e: any) {
        setForecastError(e.message || 'Failed to generate forecast.');
    } finally {
        setIsForecastLoading(false);
    }
  }, [performanceData]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Team Revenue (YTD)" 
          value={`$${totalRevenue.toLocaleString()}`} 
          icon={<ArrowTrendingUpIcon className="w-6 h-6"/>}
        />
        <StatCard 
          title="Total Deals Won" 
          value={totalDealsWon.toString()} 
          icon={<DealsIcon className="w-6 h-6"/>}
        />
        <StatCard 
          title="Sales Team Size" 
          value={salesTeam.length.toString()} 
          icon={<TeamIcon className="w-6 h-6"/>}
        />
        <GoalTracker title="Team Quarterly Quota" current={totalRevenue} target={teamQuota} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AITeamInsights deals={deals} />
        <PipelineHealthChart deals={deals} />
        <RecentLeadScores deals={deals} onDealClick={onDealClick} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-800">AI Sales Forecast</h3>
                 <button onClick={handleGenerateForecast} disabled={isForecastLoading} className="flex items-center px-3 py-1.5 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-lg hover:bg-indigo-200 disabled:bg-slate-200">
                    <SparklesIcon className="w-4 h-4 mr-2"/>
                    {isForecastLoading ? 'Generating...' : 'Generate Forecast'}
                </button>
            </div>
            {forecastError && <p className="text-red-500 text-sm">{forecastError}</p>}
            <ForecastingChart data={forecastData.length > 0 ? forecastData : performanceData.slice(-3).map(p => ({...p, projected: p.revenue, actual: p.revenue}))} />
        </Card>
        <WinLossAnalysis deals={deals} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <PerformanceChart data={performanceData} title="Overall Company Performance" />
        </div>
        <Leaderboard users={users} deals={deals} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <DealsTable 
                deals={deals.filter(d => d.stage !== DealStage.CLOSED_WON && d.stage !== DealStage.CLOSED_LOST).sort((a,b) => b.value - a.value).slice(0, 5)} 
                users={users}
                title="Top Open Deals"
                onDealClick={onDealClick}
            />
        </div>
        <ActivityFeed activities={activities} users={users} title="Team Activity" />
      </div>

    </div>
  );
};

export default AdminDashboard;
