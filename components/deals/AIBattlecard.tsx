
import React, { useState, useCallback } from 'react';
import { generateBattlecard } from '../../services/geminiService';
import { SparklesIcon } from '../ui/Icons';
import { KnowledgeArticle } from '../../types';

interface AIBattlecardProps {
  competitorName: string;
  articles: KnowledgeArticle[];
}

interface BattlecardData {
  our_strengths: string[];
  their_weaknesses: string[];
  key_differentiators: string[];
}

const AIBattlecard: React.FC<AIBattlecardProps> = ({ competitorName, articles }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [battlecard, setBattlecard] = useState<BattlecardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const relevantArticle = articles.find(a => a.category === 'Competitors' && a.title.includes(competitorName));
      const result = await generateBattlecard(competitorName, relevantArticle);
      setBattlecard(JSON.parse(result));
    } catch (e: any) {
      setError(e.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [competitorName, articles]);

  return (
    <div className="bg-slate-50 p-4 rounded-lg">
      <div className="flex justify-between items-center">
        <h4 className="font-bold text-slate-800">vs. {competitorName}</h4>
        {!battlecard && (
          <button onClick={handleGenerate} disabled={isLoading} className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 disabled:text-slate-400">
            <SparklesIcon className="w-4 h-4 mr-1" />
            {isLoading ? 'Generating...' : 'Generate Battlecard'}
          </button>
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      {isLoading && <p className="text-slate-500 text-xs mt-2 animate-pulse">Analyzing competitive landscape...</p>}
      {battlecard && !isLoading && (
        <div className="mt-3 space-y-3 text-xs">
          <div>
            <h5 className="font-semibold text-green-700">Our Strengths</h5>
            <ul className="list-disc list-inside text-slate-600 mt-1">
              {battlecard.our_strengths.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-red-700">Their Weaknesses</h5>
            <ul className="list-disc list-inside text-slate-600 mt-1">
              {battlecard.their_weaknesses.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-blue-700">Key Differentiators</h5>
            <ul className="list-disc list-inside text-slate-600 mt-1">
              {battlecard.key_differentiators.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIBattlecard;
