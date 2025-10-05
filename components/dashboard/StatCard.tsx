
import React from 'react';
import Card from '../ui/Card';

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon }) => {
  const isPositive = change && (change.startsWith('+') || change.startsWith(' '));
  return (
    <Card className="flex items-center p-4">
      <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="flex items-baseline">
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            {change && (
                <span className={`ml-2 text-sm font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                    {change}
                </span>
            )}
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
