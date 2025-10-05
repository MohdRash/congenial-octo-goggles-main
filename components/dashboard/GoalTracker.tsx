
import React from 'react';
import Card from '../ui/Card';

interface GoalTrackerProps {
  title: string;
  current: number;
  target: number;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ title, current, target }) => {
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;

  return (
    <Card className="flex flex-col justify-between p-4 h-full">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-1">${current.toLocaleString()}</p>
        <p className="text-sm text-slate-500">Target: ${target.toLocaleString()}</p>
      </div>
      <div className="mt-3">
        <div className="flex justify-between text-sm font-medium text-slate-600 mb-1">
          <span>Progress</span>
          <span>{percentage.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div
            className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    </Card>
  );
};

export default GoalTracker;