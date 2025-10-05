
import React, { useContext, useMemo } from 'react';
import StatCard from '../dashboard/StatCard';
import { ArrowTrendingUpIcon, DealsIcon, FunnelIcon } from '../ui/Icons';
import { UserContext } from '../../contexts/UserContext';
import { Deal, DealStage, Task, Activity, User, PerformanceData } from '../../types';
import DealsTable from '../deals/DealsTable';
import PerformanceChart from '../dashboard/PerformanceChart';
import UpcomingTasks from '../dashboard/UpcomingTasks';
import GoalTracker from '../dashboard/GoalTracker';
import SalesFunnelChart from './SalesFunnelChart';
import ActivityFeed from '../dashboard/ActivityFeed';

interface SalesDashboardProps {
    deals: Deal[];
    tasks: Task[];
    activities: Activity[];
    users: User[];
    onDealClick: (deal: Deal) => void;
}

const SalesDashboard: React.FC<SalesDashboardProps> = ({ deals, tasks, activities, users, onDealClick }) => {
  const { currentUser } = useContext(UserContext);
  
  if (!currentUser) return null;

  const myDeals = useMemo(() => deals.filter(deal => deal.ownerId === currentUser.id), [deals, currentUser.id]);
  const myWonDeals = useMemo(() => myDeals.filter(d => d.stage === DealStage.CLOSED_WON), [myDeals]);
  const totalRevenue = useMemo(() => myWonDeals.reduce((sum, deal) => sum + deal.value, 0), [myWonDeals]);
  const openDeals = useMemo(() => myDeals.filter(d => d.stage !== DealStage.CLOSED_WON && d.stage !== DealStage.CLOSED_LOST), [myDeals]);
  const myTasks = useMemo(() => tasks.filter(task => task.assignedToId === currentUser.id), [tasks, currentUser.id]);
  const myActivities = useMemo(() => activities.filter(a => a.userId === currentUser.id), [activities, currentUser.id]);

  const performanceData = useMemo<PerformanceData[]>(() => {
    const dataByMonth: { [key: string]: { revenue: number, dealsWon: number } } = {};
    const wonDeals = myDeals.filter(d => d.stage === DealStage.CLOSED_WON);
    
    // Initialize for the last 6 months
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = d.toLocaleString('default', { month: 'short' });
        if (!dataByMonth[monthKey]) {
            dataByMonth[monthKey] = { revenue: 0, dealsWon: 0 };
        }
    }

    wonDeals.forEach(deal => {
        const monthKey = new Date(deal.closeDate).toLocaleString('default', { month: 'short' });
        if (dataByMonth[monthKey]) {
            dataByMonth[monthKey].revenue += deal.value;
            dataByMonth[monthKey].dealsWon += 1;
        }
    });
    
    const monthOrder = Object.keys(dataByMonth);

    return monthOrder.map(month => ({
        month,
        revenue: dataByMonth[month].revenue,
        dealsWon: dataByMonth[month].dealsWon,
    }));
  }, [myDeals]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Revenue (YTD)" 
          value={`$${totalRevenue.toLocaleString()}`} 
          icon={<ArrowTrendingUpIcon className="w-6 h-6"/>}
        />
        <StatCard 
          title="Deals Won" 
          value={myWonDeals.length.toString()} 
          icon={<DealsIcon className="w-6 h-6"/>}
        />
        <StatCard 
          title="Open Pipeline" 
          value={openDeals.length.toString()} 
          icon={<FunnelIcon className="w-6 h-6"/>}
        />
        <GoalTracker
            title="Quarterly Quota"
            current={totalRevenue}
            target={currentUser.quota || 0}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <PerformanceChart data={performanceData} title="Your Performance" />
        </div>
        <div>
            <UpcomingTasks tasks={myTasks} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-1">
            <ActivityFeed activities={myActivities} users={users} title="My Recent Activity" />
        </div>
        <div className="lg:col-span-2">
            <SalesFunnelChart deals={myDeals} />
        </div>
      </div>

      <DealsTable 
        deals={openDeals.slice(0, 5)} 
        users={users}
        title="Active Deals"
        onDealClick={onDealClick}
      />
    </div>
  );
};

export default SalesDashboard;
