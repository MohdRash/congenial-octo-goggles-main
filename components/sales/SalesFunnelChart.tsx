
import React, { useMemo } from 'react';
import { ResponsiveContainer, FunnelChart, Funnel, Tooltip, LabelList } from 'recharts';
import { Deal, DealStage } from '../../types';
import Card from '../ui/Card';
import { FunnelIcon } from '../ui/Icons';

interface SalesFunnelChartProps {
  deals: Deal[];
}

const SalesFunnelChart: React.FC<SalesFunnelChartProps> = ({ deals }) => {
  const funnelData = useMemo(() => {
    const stageOrder = [
      DealStage.PROSPECTING,
      DealStage.QUALIFICATION,
      DealStage.PROPOSAL,
      DealStage.NEGOTIATION,
    ];
    
    const activeDeals = deals.filter(d => d.stage !== DealStage.CLOSED_LOST && d.stage !== DealStage.CLOSED_WON);

    return stageOrder.map(stage => ({
      name: stage,
      value: activeDeals.filter(deal => deal.stage === stage).length,
      fill: `hsl(225, 70%, ${90 - stageOrder.indexOf(stage) * 15}%)`,
    }));
  }, [deals]);

  return (
    <Card className="h-full">
      <div className="flex items-center mb-4">
        <FunnelIcon className="w-6 h-6 text-indigo-600 mr-3"/>
        <h3 className="text-xl font-bold text-slate-800">Sales Funnel</h3>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <FunnelChart>
            <Tooltip />
            <Funnel
              dataKey="value"
              data={funnelData}
              isAnimationActive
            >
              <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default SalesFunnelChart;
