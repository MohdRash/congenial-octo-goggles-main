
import React from 'react';

interface DealHealthIndicatorProps {
  score: number;
}

const DealHealthIndicator: React.FC<DealHealthIndicatorProps> = ({ score }) => {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score < 40) return 'stroke-red-500';
    if (score < 70) return 'stroke-amber-500';
    return 'stroke-green-500';
  };

  return (
    <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
      <svg className="w-full h-full" viewBox="0 0 48 48">
        <circle
          className="stroke-slate-200"
          strokeWidth="4"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
        />
        <circle
          className={`transition-all duration-1000 ease-out ${getColor()}`}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
          transform="rotate(-90 24 24)"
        />
      </svg>
      <span className="absolute text-lg font-bold text-slate-700">{score}</span>
    </div>
  );
};

export default DealHealthIndicator;
