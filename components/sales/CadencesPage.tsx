
import React, { useState, useCallback, useMemo, useContext } from 'react';
import { Deal, DealStage, Cadence } from '../../types';
import Card from '../ui/Card';
import { SparklesIcon } from '../ui/Icons';
import { generateCallScript } from '../../services/geminiService';
import { UserContext } from '../../contexts/UserContext';

interface CadencesPageProps {
    deals: Deal[];
    cadences: Cadence[];
}

const CadencesPage: React.FC<CadencesPageProps> = ({ deals, cadences }) => {
    const { currentUser } = useContext(UserContext);
    const myCadences = useMemo(() => cadences.filter(c => c.ownerId === currentUser?.id), [cadences, currentUser]);
    const activeDeals = useMemo(() => deals.filter(d => d.stage !== DealStage.CLOSED_WON && d.stage !== DealStage.CLOSED_LOST), [deals]);
    
    const [selectedDealId, setSelectedDealId] = useState<string | undefined>(activeDeals[0]?.id);
    const [callObjective, setCallObjective] = useState('Discovery call');
    const [script, setScript] = useState('');
    const [isScriptLoading, setIsScriptLoading] = useState(false);

    const handleGenerateScript = useCallback(async () => {
        if (!selectedDealId || !callObjective) return;
        const deal = deals.find(d => d.id === selectedDealId);
        if (!deal) return;

        setIsScriptLoading(true);
        try {
            const result = await generateCallScript(deal, callObjective);
            setScript(result);
        } catch(e) {
            console.error(e);
            alert('Failed to generate script.');
        } finally {
            setIsScriptLoading(false);
        }
    }, [selectedDealId, callObjective, deals]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Sales Cadences</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <h2 className="text-xl font-bold mb-4">My Cadences</h2>
                    <div className="space-y-4">
                        {myCadences.map(cadence => (
                            <div key={cadence.id} className="p-4 bg-slate-50 rounded-lg">
                                <h3 className="font-bold text-slate-800">{cadence.name}</h3>
                                <p className="text-sm text-slate-600 mb-2">{cadence.description}</p>
                                <div className="flex space-x-2">
                                    {cadence.steps.map((step, i) => (
                                        <div key={i} className="text-center p-2 bg-white rounded-md flex-1">
                                            <p className="text-xs font-semibold text-slate-500">Day {step.day}</p>
                                            <p className="text-sm font-bold">{step.type}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
                <Card>
                    <div className="flex items-center mb-4">
                        <SparklesIcon className="w-6 h-6 text-indigo-600 mr-2"/>
                        <h2 className="text-xl font-bold">AI Call Script Generator</h2>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Select Deal</label>
                            <select 
                                value={selectedDealId}
                                onChange={e => setSelectedDealId(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                            >
                                {activeDeals.map(d => (
                                    <option key={d.id} value={d.id}>{d.title} - {d.companyName}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Call Objective</label>
                            <input 
                                type="text"
                                value={callObjective}
                                onChange={e => setCallObjective(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                            />
                        </div>
                        <button onClick={handleGenerateScript} disabled={isScriptLoading} className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300">
                           {isScriptLoading ? 'Generating...' : 'Generate Script'}
                        </button>

                        {isScriptLoading && <p className="text-slate-500 animate-pulse text-sm">Writing your script...</p>}
                        {script && (
                            <div className="p-4 bg-slate-100 rounded-lg mt-4 text-sm space-y-2">
                                {script.split('\n\n').map((paragraph, i) => <p key={i}>{paragraph.replace(/\*\*/g, '')}</p>)}
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default CadencesPage;
