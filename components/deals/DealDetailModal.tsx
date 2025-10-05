

import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { Deal, User, ActivityType, Activity, Task, TaskStatus, TaskPriority, Contact, KnowledgeArticle } from '../../types';
import { getDealAnalysis, getAIEmailSuggestion, getDealHealthScore, getNextBestAction } from '../../services/geminiService';
import { CloseIcon, SparklesIcon, PencilIcon, TrashIcon, EnvelopeIcon } from '../ui/Icons';
import Card from '../ui/Card';
import { UserContext } from '../../contexts/UserContext';
import DealHealthIndicator from './DealHealthIndicator';
import AIBattlecard from './AIBattlecard';

interface DealDetailModalProps {
  deal: Deal;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onUpdateDeal: (deal: Deal) => void;
  onAddActivity: (activity: Omit<Activity, 'id'>) => void;
  onEditDeal: (deal: Deal) => void;
  onDeleteDeal: (dealId: string) => void;
  onEmailContact: (email: string, deal: Deal) => void;
  activities: Activity[];
  users: User[];
  contacts: Contact[];
  articles: KnowledgeArticle[];
}

interface AnalysisData {
    strengths: string[];
    risks: string[];
    next_steps: string[];
}

interface EmailData {
    subject: string;
    body: string;
}

const DealDetailModal: React.FC<DealDetailModalProps> = ({ 
    deal, onClose, onAddTask, onUpdateDeal, onAddActivity, onEditDeal, onDeleteDeal, onEmailContact, activities, users, contacts, articles
}) => {
  const { currentUser } = useContext(UserContext);
  const [owner, setOwner] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('details');

  // AI Analysis State
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // AI Email State
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [email, setEmail] = useState<EmailData | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailObjective, setEmailObjective] = useState('Follow-up on our recent discussion');
  
  // AI Health Score State
  const [isHealthLoading, setIsHealthLoading] = useState(false);
  const [healthScore, setHealthScore] = useState(deal.healthScore);
  const [healthError, setHealthError] = useState<string | null>(null);
  
  // AI Next Best Action State
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [nextAction, setNextAction] = useState(deal.nextBestAction);
  const [nextActionError, setNextActionError] = useState<string | null>(null);

  // Activity Log State
  const [newActivityType, setNewActivityType] = useState<ActivityType>(ActivityType.MEETING);
  const [newActivityNotes, setNewActivityNotes] = useState('');
  const [showTaskSuggestion, setShowTaskSuggestion] = useState(false);
  
  // Competitor State
  const [newCompetitor, setNewCompetitor] = useState('');
  
  const dealActivities = useMemo(() => {
    return activities.filter(a => a.dealId === deal.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [activities, deal.id]);
  
  const primaryContact = useMemo(() => {
    return contacts.find(c => c.dealIds?.includes(deal.id));
  }, [contacts, deal.id]);

  useEffect(() => {
    const foundOwner = users.find(u => u.id === deal.ownerId);
    setOwner(foundOwner || null);
    setHealthScore(deal.healthScore);
    setNextAction(deal.nextBestAction);
  }, [deal, users]);
  
  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the deal "${deal.title}"? This action cannot be undone.`)) {
        onDeleteDeal(deal.id);
    }
  };

  const handleSendEmail = () => {
      if (!primaryContact || !email) return;
      // In a real app, this would integrate with an email service.
      // Here, we'll just log it and maybe show a toast via a callback.
      onAddActivity({
          type: ActivityType.EMAIL,
          text: `sent an email to ${primaryContact.name}.`,
          notes: `Subject: ${email.subject}`,
          timestamp: new Date().toISOString(),
          userId: currentUser!.id,
          dealId: deal.id,
      });
      alert(`Email sent to ${primaryContact.email}! (Mocked)`);
  };

  const handleAdminEmailCustomer = () => {
      if(primaryContact) {
          onEmailContact(primaryContact.email, deal);
      } else {
          alert('No primary contact found for this deal.');
      }
  };

  const handleGetAnalysis = useCallback(async () => {
    setIsAnalysisLoading(true);
    setAnalysisError(null);
    try {
      const result = await getDealAnalysis(deal);
      setAnalysis(JSON.parse(result));
    } catch (e: any) {
      setAnalysisError(e.message || 'An unknown error occurred.');
    } finally {
      setIsAnalysisLoading(false);
    }
  }, [deal]);
  
  const handleGetHealthScore = useCallback(async () => {
    setIsHealthLoading(true);
    setHealthError(null);
    try {
      const result = await getDealHealthScore(deal);
      setHealthScore(JSON.parse(result));
    } catch (e: any) {
      setHealthError(e.message || 'An unknown error occurred.');
    } finally {
      setIsHealthLoading(false);
    }
  }, [deal]);

  const handleGetNextAction = useCallback(async () => {
    setIsActionLoading(true);
    setNextActionError(null);
    try {
      const result = await getNextBestAction(deal);
      setNextAction(JSON.parse(result));
    } catch (e: any) {
      setNextActionError(e.message || 'An unknown error occurred.');
    } finally {
      setIsActionLoading(false);
    }
  }, [deal]);


  const handleGetEmail = useCallback(async () => {
    if (!emailObjective) return;
    setIsEmailLoading(true);
    setEmailError(null);
    setEmail(null);
    try {
      const result = await getAIEmailSuggestion(deal, emailObjective);
      setEmail(JSON.parse(result));
    } catch (e: any) {
      setEmailError(e.message || 'An unknown error occurred.');
    } finally {
      setIsEmailLoading(false);
    }
  }, [deal, emailObjective]);
  
  const handleLogActivity = () => {
      if (!newActivityNotes || !currentUser) return;
      onAddActivity({
          type: newActivityType,
          text: `logged a ${newActivityType.toLowerCase()}.`,
          notes: newActivityNotes,
          timestamp: new Date().toISOString(),
          userId: currentUser.id,
          dealId: deal.id,
      });
      if (newActivityNotes.toLowerCase().includes('follow up') || newActivityNotes.toLowerCase().includes('proposal')) {
        setShowTaskSuggestion(true);
      }
      setNewActivityNotes('');
  };

  const handleCreateSuggestedTask = () => {
    if (!currentUser) return;
    onAddTask({
      title: `Follow up on ${deal.title}`,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
      dealId: deal.id,
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      assignedToId: currentUser.id,
    });
    setShowTaskSuggestion(false);
  };
  
  const handleAddCompetitor = () => {
      if(newCompetitor && !deal.competitors?.includes(newCompetitor)) {
          const updatedDeal = { ...deal, competitors: [...(deal.competitors || []), newCompetitor] };
          onUpdateDeal(updatedDeal);
          setNewCompetitor('');
      }
  };
  
  const TabButton = ({ tabName, label }: {tabName: string; label: string}) => (
      <button 
        onClick={() => setActiveTab(tabName)}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === tabName ? 'border-b-2 border-indigo-600 text-indigo-700 font-semibold bg-indigo-50' : 'text-slate-500 hover:text-slate-700 border-b-2 border-transparent'}`}
      >
          {label}
      </button>
  );


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <Card 
        className="w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start flex-shrink-0">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">{deal.title}</h2>
                <p className="text-md text-slate-500">{deal.companyName}</p>
                {primaryContact && <p className="text-sm text-slate-500">Contact: {primaryContact.name}</p>}
            </div>
            <div className="flex items-center space-x-2">
                {currentUser?.role.permissions.admin_dashboard_view && (
                    <button onClick={handleAdminEmailCustomer} className="flex items-center px-3 py-1.5 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-lg hover:bg-indigo-200" title="Email Customer">
                        <EnvelopeIcon className="w-4 h-4 mr-2"/>
                        Email Customer
                    </button>
                )}
                <button onClick={() => onEditDeal(deal)} className="p-2 text-slate-500 hover:text-indigo-600 transition-colors" title="Edit Deal">
                    <PencilIcon className="w-5 h-5"/>
                </button>
                <button onClick={handleDelete} className="p-2 text-slate-500 hover:text-red-600 transition-colors" title="Delete Deal">
                    <TrashIcon className="w-5 h-5"/>
                </button>
                <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-800 transition-colors" title="Close">
                    <CloseIcon className="w-6 h-6"/>
                </button>
            </div>
        </div>
        
        <div className="border-b border-slate-200 mt-4 -mx-6 px-6 flex-shrink-0">
            <nav className="flex space-x-2">
                <TabButton tabName="details" label="Details"/>
                <TabButton tabName="ai" label="AI Insights"/>
                <TabButton tabName="activity" label="Activity Log"/>
            </nav>
        </div>

        <div className="overflow-y-auto pt-6 -mx-6 px-6 pb-6 no-scrollbar">
            {activeTab === 'details' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="bg-slate-50 p-3 rounded-lg">
                            <p className="text-slate-500 font-semibold">Value</p>
                            <p className="text-slate-800 font-bold text-lg">${deal.value.toLocaleString()}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                            <p className="text-slate-500 font-semibold">Stage</p>
                            <p className="text-slate-800 font-bold text-lg">{deal.stage}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                            <p className="text-slate-500 font-semibold">Close Date</p>
                            <p className="text-slate-800 font-bold text-lg">{new Date(deal.closeDate).toLocaleDateString()}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg flex items-center space-x-2">
                            <img src={owner?.avatarUrl} alt={owner?.name} className="w-8 h-8 rounded-full"/>
                            <div>
                                <p className="text-slate-500 font-semibold">Owner</p>
                                <p className="text-slate-800 font-bold">{owner?.name}</p>
                            </div>
                        </div>
                    </div>

                    {deal.leadScore && (
                        <div>
                            <h3 className="text-lg font-semibold text-slate-700">AI Lead Score</h3>
                            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-lg mt-2">
                                <DealHealthIndicator score={deal.leadScore.score} />
                                <div>
                                    <p className="text-sm text-slate-700">{deal.leadScore.justification}</p>
                                    <p className="text-xs text-slate-500 mt-1">AI-generated score for lead quality.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <h3 className="text-lg font-semibold text-slate-700">Deal Notes</h3>
                        <p className="text-slate-600 bg-slate-50 p-4 rounded-lg mt-2 text-sm">{deal.notes}</p>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">Competitors</h3>
                         <div className="flex gap-2 mb-2">
                            <input
                                type="text"
                                value={newCompetitor}
                                onChange={(e) => setNewCompetitor(e.target.value)}
                                placeholder="Add competitor name..."
                                className="flex-grow px-3 py-2 border border-slate-300 rounded-md shadow-sm sm:text-sm"
                            />
                            <button onClick={handleAddCompetitor} className="px-4 py-2 bg-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-300">Add</button>
                         </div>
                        <div className="flex flex-wrap gap-2">
                            {deal.competitors?.map(c => (
                                <span key={c} className="px-2 py-1 text-xs font-medium rounded-full bg-slate-200 text-slate-700">{c}</span>
                            ))}
                            {(!deal.competitors || deal.competitors.length === 0) && <p className="text-sm text-slate-500">No competitors tracked for this deal.</p>}
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'ai' && (
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-700">AI Next Best Action</h3>
                            <button onClick={handleGetNextAction} disabled={isActionLoading} className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 disabled:text-slate-400">
                                <SparklesIcon className="w-4 h-4 mr-1"/>
                                {isActionLoading ? 'Thinking...' : (nextAction ? 'Regenerate' : 'Get Action')}
                            </button>
                        </div>
                        {nextActionError && <p className="text-red-500 text-sm mt-2">{nextActionError}</p>}
                        {isActionLoading && <p className="text-slate-500 text-sm mt-2 animate-pulse">Gemini is determining the best next step...</p>}
                        {nextAction && !isActionLoading && (
                            <div className="mt-2 bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg">
                                <p className="font-bold text-indigo-800">{nextAction.action}</p>
                                <p className="text-sm text-indigo-700 mt-1">{nextAction.justification}</p>
                            </div>
                        )}
                    </div>

                     <div className="border-t pt-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-700">AI Deal Health</h3>
                            <button onClick={handleGetHealthScore} disabled={isHealthLoading} className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 disabled:text-slate-400">
                                <SparklesIcon className="w-4 h-4 mr-1"/>
                                {isHealthLoading ? 'Calculating...' : (healthScore ? 'Recalculate' : 'Get Health Score')}
                            </button>
                        </div>
                        {healthError && <p className="text-red-500 text-sm mt-2">{healthError}</p>}
                        {isHealthLoading && <p className="text-slate-500 text-sm mt-2 animate-pulse">Gemini is checking the vitals...</p>}
                        {healthScore && !isHealthLoading && (
                            <div className="mt-2 flex items-center gap-4 bg-slate-50 p-4 rounded-lg">
                                <DealHealthIndicator score={healthScore.score} />
                                <p className="text-sm text-slate-700">{healthScore.details}</p>
                            </div>
                        )}
                    </div>
                    
                    <div className="border-t pt-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-700">AI Deal Analysis</h3>
                            <button
                                onClick={handleGetAnalysis}
                                disabled={isAnalysisLoading}
                                className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 disabled:text-slate-400"
                            >
                                <SparklesIcon className="w-4 h-4 mr-1" />
                                {isAnalysisLoading ? 'Analyzing...' : (analysis ? 'Re-analyze' : 'Get Analysis')}
                            </button>
                        </div>
                        {analysisError && <p className="text-red-500 text-sm mt-2">{analysisError}</p>}
                        {isAnalysisLoading && <p className="text-slate-500 text-sm mt-2 animate-pulse">Gemini is analyzing the deal...</p>}
                        {analysis && !isAnalysisLoading && (
                            <div className="mt-4 space-y-4 text-sm">
                                <div>
                                    <h4 className="font-semibold text-green-700">Strengths</h4>
                                    <ul className="list-disc list-inside text-slate-600 mt-1 space-y-1">
                                        {analysis.strengths.map((item, i) => <li key={`strength-${i}`}>{item}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-red-700">Risks</h4>
                                    <ul className="list-disc list-inside text-slate-600 mt-1 space-y-1">
                                        {analysis.risks.map((item, i) => <li key={`risk-${i}`}>{item}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-blue-700">Suggested Next Steps</h4>
                                    <ul className="list-disc list-inside text-slate-600 mt-1 space-y-1">
                                        {analysis.next_steps.map((item, i) => <li key={`step-${i}`}>{item}</li>)}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    {deal.competitors && deal.competitors.length > 0 && (
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-slate-700">AI Competitor Battlecards</h3>
                            <div className="mt-2 space-y-3">
                                {deal.competitors.map(c => <AIBattlecard key={c} competitorName={c} articles={articles} />)}
                            </div>
                        </div>
                    )}


                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold text-slate-700">AI Email Assistant</h3>
                        <div className="mt-4 space-y-2">
                            <div>
                                <label htmlFor="emailObjective" className="block text-sm font-medium text-slate-700">Email Objective</label>
                                <div className="flex gap-2 mt-1">
                                    <input
                                        type="text"
                                        id="emailObjective"
                                        value={emailObjective}
                                        onChange={(e) => setEmailObjective(e.target.value)}
                                        className="flex-grow px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        placeholder="e.g., Send a proposal, follow up, etc."
                                    />
                                    <button
                                        onClick={handleGetEmail}
                                        disabled={isEmailLoading || !emailObjective}
                                        className="flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                                    >
                                        <SparklesIcon className="w-5 h-5 mr-2" />
                                        {isEmailLoading ? 'Generating...' : 'Generate'}
                                    </button>
                                </div>
                            </div>
                            {emailError && <p className="text-red-500 text-sm mt-2">{emailError}</p>}
                            {isEmailLoading && <p className="text-slate-500 text-sm mt-2 animate-pulse">Gemini is writing your email...</p>}
                            {email && !isEmailLoading && (
                                <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
                                    <p className="font-semibold text-slate-800">To: {primaryContact?.email || 'N/A'}</p>
                                    <p className="font-semibold text-slate-800">Subject: {email.subject}</p>
                                    <hr className="my-2"/>
                                    <p className="text-slate-700 whitespace-pre-wrap">{email.body}</p>
                                    <div className="flex items-center gap-4 mt-3">
                                        <button 
                                            onClick={handleSendEmail}
                                            disabled={!primaryContact}
                                            className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300"
                                        >
                                            Send Email
                                        </button>
                                        <button 
                                            onClick={() => navigator.clipboard.writeText(`Subject: ${email.subject}\n\n${email.body}`)}
                                            className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold"
                                        >
                                            Copy to Clipboard
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'activity' && (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">Log New Activity</h3>
                        <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                             <select 
                                value={newActivityType} 
                                onChange={e => setNewActivityType(e.target.value as ActivityType)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm"
                             >
                                <option value={ActivityType.MEETING}>Meeting</option>
                                <option value={ActivityType.CALL}>Call</option>
                                <option value={ActivityType.EMAIL}>Email</option>
                                <option value={ActivityType.NOTE_ADDED}>Note</option>
                            </select>
                            <textarea 
                                value={newActivityNotes}
                                onChange={e => setNewActivityNotes(e.target.value)}
                                placeholder="Add notes here... e.g., 'Client wants to see a proposal, will follow up next week'"
                                rows={3}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm"
                            />
                            <div className="text-right">
                                <button onClick={handleLogActivity} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">Log Activity</button>
                            </div>
                        </div>
                        {showTaskSuggestion && (
                            <div className="mt-3 bg-amber-50 border-l-4 border-amber-400 p-3 rounded-r-lg flex justify-between items-center">
                                <p className="text-sm text-amber-800">
                                    <strong className="font-semibold">AI Suggestion:</strong> It looks like you need to create a follow-up task.
                                </p>
                                <div>
                                    <button onClick={handleCreateSuggestedTask} className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600">Create Task</button>
                                    <button onClick={() => setShowTaskSuggestion(false)} className="ml-2 text-amber-700 text-xs font-semibold">Dismiss</button>
                                </div>
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">History</h3>
                        <ul className="space-y-4">
                            {dealActivities.map(activity => {
                                const user = users.find(u => u.id === activity.userId);
                                return (
                                    <li key={activity.id} className="flex items-start space-x-3">
                                        <img src={user?.avatarUrl} alt={user?.name} className="w-8 h-8 rounded-full flex-shrink-0 mt-1" />
                                        <div>
                                            <p className="text-sm text-slate-700">
                                            <span className="font-semibold">{user?.name}</span> {activity.text}
                                            </p>
                                            {activity.notes && <p className="text-sm text-slate-600 bg-slate-100 p-2 rounded-md mt-1">{activity.notes}</p>}
                                            <p className="text-xs text-slate-500 mt-1">{new Date(activity.timestamp).toLocaleString()}</p>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </div>
            )}
        </div>
      </Card>
    </div>
  );
};

export default DealDetailModal;