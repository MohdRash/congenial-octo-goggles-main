
import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Deal, DealStage } from '../../types';
import Card from '../ui/Card';

interface WinLossAnalysisProps {
  deals: Deal[];
}

const WinLossAnalysis: React.FC<WinLossAnalysisProps> = ({ deals }) => {
  const analysisData = useMemo(() => {
    const reasonCounts: { [key: string]: { wins: number, losses: number } } = {};

    deals
      .filter(d => (d.stage === DealStage.CLOSED_WON || d.stage === DealStage.CLOSED_LOST) && d.reason)
      .forEach(deal => {
        if (!reasonCounts[deal.reason!]) {
          reasonCounts[deal.reason!] = { wins: 0, losses: 0 };
        }
        if (deal.stage === DealStage.CLOSED_WON) {
          reasonCounts[deal.reason!].wins += 1;
        } else {
          reasonCounts[deal.reason!].losses += 1;
        }
      });
    
    return Object.entries(reasonCounts).map(([name, counts]) => ({ name, ...counts }));
  }, [deals]);

  return (
    <Card>
      <h3 className="text-xl font-bold text-slate-800 mb-4">Win/Loss Analysis</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={analysisData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis type="number" tick={{ fill: '#64748b' }} />
            <YAxis type="category" dataKey="name" width={150} tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid #ccc',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="wins" fill="#82ca9d" name="Deals Won" />
            <Bar dataKey="losses" fill="#ef4444" name="Deals Lost" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default WinLossAnalysis;