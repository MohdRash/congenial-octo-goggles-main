
import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Deal, DealStage } from '../../types';
import Card from '../ui/Card';
import { STAGE_TIME_THRESHOLDS } from '../../config';

interface PipelineHealthChartProps {
  deals: Deal[];
}

const getTimeInStage = (deal: Deal): number => {
    if (!deal.stage_last_updated) {
        return 0; // Cannot calculate if timestamp is missing
    }
    const now = new Date();
    const lastUpdated = new Date(deal.stage_last_updated);
    const diffTime = Math.abs(now.getTime() - lastUpdated.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};


const PipelineHealthChart: React.FC<PipelineHealthChartProps> = ({ deals }) => {
  const chartData = useMemo(() => {
    const activeStages = Object.values(DealStage).filter(s => s !== DealStage.CLOSED_LOST && s !== DealStage.CLOSED_WON);

    return activeStages.map(stage => {
      const dealsInStage = deals.filter(d => d.stage === stage);
      const totalTimeInStage = dealsInStage.reduce((sum, deal) => sum + getTimeInStage(deal), 0);
      const avgTimeInStage = dealsInStage.length > 0 ? totalTimeInStage / dealsInStage.length : 0;
      const threshold = STAGE_TIME_THRESHOLDS[stage];
      
      return {
        name: stage,
        dealCount: dealsInStage.length,
        avgTime: parseFloat(avgTimeInStage.toFixed(1)),
        fill: threshold && avgTimeInStage > threshold ? '#ef4444' : '#8884d8' // Red if over threshold
      };
    });
  }, [deals]);

  return (
    <Card>
      <h3 className="text-xl font-bold text-slate-800 mb-4">Pipeline Health</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" orientation="left" stroke="#8884d8" label={{ value: 'Deal Count', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" label={{ value: 'Avg. Days in Stage', angle: 90, position: 'insideRight' }} />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="dealCount" name="Deals in Stage" />
            <Bar yAxisId="right" dataKey="avgTime" fill="#82ca9d" name="Avg. Days in Stage" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default PipelineHealthChart;
