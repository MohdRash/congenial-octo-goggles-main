
import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import Card from '../ui/Card';

interface ForecastData {
    month: string;
    projected: number;
    actual: number;
}

interface ForecastingChartProps {
    data: ForecastData[];
}

const ForecastingChart: React.FC<ForecastingChartProps> = ({ data }) => {
  return (
    <Card>
      <h3 className="text-xl font-bold text-slate-800 mb-4">Sales Forecast</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="month" tick={{ fill: '#64748b' }} />
            <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} tick={{ fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid #ccc',
                borderRadius: '8px',
              }}
              formatter={(value: number) => `$${value.toLocaleString()}`}
            />
            <Legend />
            <Line type="monotone" dataKey="projected" stroke="#8884d8" strokeDasharray="5 5" name="Projected" />
            <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="Actual" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default ForecastingChart;