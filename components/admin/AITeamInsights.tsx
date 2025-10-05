
import React, { useState, useCallback } from 'react';
import { Deal } from '../../types';
import { getTeamPerformanceInsights } from '../../services/geminiService';
import Card from '../ui/Card';
import { SparklesIcon } from '../ui/Icons';

interface AITeamInsightsProps {
  deals: Deal[];
}

interface InsightsData {
  key_observation: string;
  positive_trend: string;
  area_for_improvement: string;
  recommendation: string;
}

const AITeamInsights: React.FC<AITeamInsightsProps> = ({ deals }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getTeamPerformanceInsights(deals);
      setInsights(JSON.parse(result));
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [deals]);

  return (
    <Card className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center">
          <SparklesIcon className="w-6 h-6 text-indigo-600 mr-3" />
          <h3 className="text-xl font-bold text-slate-800">AI Team Insights</h3>
        </div>
        <button
            onClick={handleGetInsights}
            disabled={isLoading}
            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-lg hover:bg-indigo-200 disabled:bg-slate-200 disabled:text-slate-500 transition-colors"
        >
            {isLoading ? 'Analyzing...' : 'Generate'}
        </button>
      </div>
      <div className="flex-grow">
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {isLoading && <p className="text-slate-500 text-sm animate-pulse">Gemini is analyzing team performance...</p>}
        {insights && !isLoading && (
          <div className="space-y-3 text-sm">
            <div>
              <h4 className="font-semibold text-slate-600">Observation</h4>
              <p className="text-slate-800">{insights.key_observation}</p>
            </div>
            <div>
              <h4 className="font-semibold text-green-600">Positive Trend</h4>
              <p className="text-slate-800">{insights.positive_trend}</p>
            </div>
             <div>
              <h4 className="font-semibold text-amber-600">Area for Improvement</h4>
              <p className="text-slate-800">{insights.area_for_improvement}</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600">Recommendation</h4>
              <p className="text-slate-800 font-medium">{insights.recommendation}</p>
            </div>
          </div>
        )}
        {!insights && !isLoading && !error && (
            <div className="text-center flex flex-col items-center justify-center h-full">
                <p className="text-slate-500">Click "Generate" to get AI-powered insights on your team's performance.</p>
            </div>
        )}
      </div>
    </Card>
  );
};

export default AITeamInsights;
