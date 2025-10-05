

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Session } from '@supabase/supabase-js';
import { User, Deal, View, Task, TaskStatus, Activity, Contact, CommissionRule, Territory, DealAssignmentRule, SalesPlaybook, DealStage, CustomRole, KnowledgeArticle, Meeting, Cadence, Goal, AuditLog } from '../../types';
import * as api from '../../services/api';
import Sidebar from './Sidebar';
import Header from './Header';
import SalesDashboard from '../sales/SalesDashboard';
import MyDeals from '../sales/MyDeals';
import TasksPage from '../tasks/TasksPage';
import AdminDashboard from '../admin/AdminDashboard';
import TeamManagement from '../admin/TeamManagement';
import { UserContext } from '../../contexts/UserContext';
import DealDetailModal from '../deals/DealDetailModal';
import Toast from '../ui/Toast';
import KnowledgeBasePage from '../knowledge/KnowledgeBasePage';
import ContactsPage from '../sales/ContactsPage';
import PersonalAnalyticsPage from '../sales/PersonalAnalyticsPage';
import CommissionPage from '../admin/CommissionPage';
import ReportingPage from '../admin/ReportingPage';
import TeamComparisonPage from '../admin/TeamComparisonPage';
import SalesPlaybooksPage from '../admin/SalesPlaybooksPage';
import TerritoryManagementPage from '../admin/TerritoryManagementPage';
import DealAssignmentRulesPage from '../admin/DealAssignmentRulesPage';
import AuditLogPage from '../admin/AuditLogPage';
import IntegrationsPage from '../admin/IntegrationsPage';
import MeetingsPage from '../sales/MeetingsPage';
import CadencesPage from '../sales/CadencesPage';
import MyTerritoryPage from '../sales/MyTerritoryPage';
import AddEditDealModal from '../deals/AddEditDealModal';
import SettingsModal from '../settings/SettingsModal';
import LiveCallCoachPage from '../sales/LiveCallCoachPage';
import SystemConfigPage from '../admin/SupabaseConfigPage';
import RoleManagementPage from '../admin/RoleManagementPage';
import EmailModal from '../sales/EmailModal';

const LoadingSpinner: React.FC = () => (
    <div className="flex items-center justify-center h-screen w-screen bg-slate-100">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-600"></div>
    </div>
);

interface MainAppLayoutProps {
    session?: Session;
    isUnconfigured?: boolean;
}

interface EmailModalData {
    show: boolean;
    to: string;
    subject?: string;
    body?: string;
    dealContext?: Deal;
}


const MainAppLayout: React.FC<MainAppLayoutProps> = ({ session, isUnconfigured = false }) => {
  // Centralized State
  const [users, setUsers] = useState<User[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [assignmentRules, setAssignmentRules] = useState<DealAssignmentRule[]>([]);
  const [playbooks, setPlaybooks] = useState<SalesPlaybook[]>([]);
  const [roles, setRoles] = useState<CustomRole[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [cadences, setCadences] = useState<Cadence[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [toast, setToast] = useState<{ message: string; show: boolean } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [emailModalData, setEmailModalData] = useState<EmailModalData | null>(null);
  
  // Fetch current user profile or create dummy for config mode
  useEffect(() => {
    const setupUser = async () => {
        if (isUnconfigured) {
            const dummyAdminRole: CustomRole = {
              id: 'dummy-admin-role',
              name: 'Admin',
              permissions: { admin_settings_manage: true }
            };
            const dummyUser: User = {
              id: 'dummy-user', name: 'Admin', email: 'config@setup.local',
              avatarUrl: 'https://i.pravatar.cc/150?u=config-admin',
              role: dummyAdminRole, team: 'System'
            };
            setCurrentUser(dummyUser);
            setActiveView(View.SYSTEM_CONFIG);
            setIsLoading(false);
            return;
        }

        if (session?.user) {
            try {
                const userProfile = await api.getUserById(session.user.id);
                setCurrentUser(userProfile);
                if (userProfile?.role) {
                    setActiveView(userProfile.role.permissions.admin_dashboard_view ? View.ADMIN_DASHBOARD : View.SALES_DASHBOARD);
                }
            } catch (e) {
                console.error("Could not fetch user profile.", e);
                setError("Error loading user profile. Please check configuration.");
            }
        }
    };
    setupUser();
  }, [session, isUnconfigured]);

  // Initial Data Load (runs after user profile is fetched)
  useEffect(() => {
    if (!currentUser || isUnconfigured) {
        // Don't load data if in config mode or user not set
        if (!isUnconfigured) setIsLoading(false);
        return;
    }

    const loadData = async () => {
      try {
        setIsLoading(true);
        const [usersData, dealsData, tasksData, activitiesData, contactsData, commissionRulesData, territoriesData, assignmentRulesData, playbooksData, rolesData, articlesData, meetingsData, cadencesData, goalsData, auditLogsData] = await Promise.all([
          api.getUsers(),
          api.getDeals(),
          api.getTasks(),
          api.getActivities(),
          api.getContacts(),
          api.getCommissionRules(),
          api.getTerritories(),
          api.getDealAssignmentRules(),
          api.getSalesPlaybooks(),
          api.getRoles(),
          api.getKnowledgeArticles(),
          api.getMeetings(),
          api.getCadences(),
          api.getGoals(),
          api.getAuditLogs(),
        ]);
        setUsers(usersData);
        setDeals(dealsData);
        setTasks(tasksData);
        setActivities(activitiesData);
        setContacts(contactsData);
        setCommissionRules(commissionRulesData);
        setTerritories(territoriesData);
        setAssignmentRules(assignmentRulesData);
        setPlaybooks(playbooksData);
        setRoles(rolesData);
        setArticles(articlesData);
        setMeetings(meetingsData);
        setCadences(cadencesData);
        setGoals(goalsData);
        setAuditLogs(auditLogsData);
      } catch (err) {
        console.error("Failed to load data:", err);
        setError("Could not connect to the database. Please check your Supabase configuration and RLS policies.");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [currentUser, isUnconfigured]);

  // Toast notifications for tasks
  useEffect(() => {
    if (!currentUser || isUnconfigured) return;

    const myTasks = tasks.filter(task => task.assignedToId === currentUser.id && task.status !== TaskStatus.DONE);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasksCount = myTasks.filter(task => new Date(task.dueDate) < today).length;
    const dueTodayTasksCount = myTasks.filter(task => new Date(task.dueDate).toDateString() === today.toDateString()).length;
    
    let message = '';
    if (overdueTasksCount > 0) message += `${overdueTasksCount} task${overdueTasksCount > 1 ? 's are' : ' is'} overdue. `;
    if (dueTodayTasksCount > 0) message += `${dueTodayTasksCount > 1 ? 's are' : ' is'} due today.`;

    if (message) {
        setToast({ message, show: true });
        const timer = setTimeout(() => setToast(null), 5000); 
        return () => clearTimeout(timer);
    } else {
        setToast(null);
    }
  }, [currentUser, tasks, isUnconfigured]);
  
  // Keep currentUser in sync with the main users list and handle role changes
  useEffect(() => {
    if (currentUser && !isUnconfigured) {
      const updatedUser = users.find(u => u.id === currentUser.id);
      if (updatedUser && updatedUser.role.id !== currentUser.role.id) {
        // Role has changed!
        setCurrentUser(updatedUser);
        // Redirect to the appropriate dashboard for the new role
        const newDefaultView = updatedUser.role.permissions.admin_dashboard_view ? View.ADMIN_DASHBOARD : View.SALES_DASHBOARD;
        setActiveView(newDefaultView);
        setToast({ message: "Your role has been updated. Redirecting to your new dashboard.", show: true });
      } else if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }
  }, [users, currentUser?.id, currentUser?.role.id, isUnconfigured]);
  
  const handleDealClick = (deal: Deal) => setSelectedDeal(deal);
  const handleCloseDetailModal = useCallback(() => setSelectedDeal(null), []);
  const handleCloseDealModal = useCallback(() => {
    setIsDealModalOpen(false);
    setEditingDeal(null);
  }, []);
  const handleCloseSettingsModal = useCallback(() => setIsSettingsModalOpen(false), []);
  const handleCloseEmailModal = useCallback(() => setEmailModalData(null), []);

  // --- Escape Key to Close Modals ---
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            if (selectedDeal) handleCloseDetailModal();
            else if (isDealModalOpen) handleCloseDealModal();
            else if (isSettingsModalOpen) handleCloseSettingsModal();
            else if (emailModalData?.show) handleCloseEmailModal();
        }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
        document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedDeal, isDealModalOpen, isSettingsModalOpen, emailModalData, handleCloseDetailModal, handleCloseDealModal, handleCloseSettingsModal, handleCloseEmailModal]);


  // --- State Handlers ---

  // Deals
  const handleOpenDealModal = (deal: Deal | null = null) => {
    setEditingDeal(deal);
    setIsDealModalOpen(true);
    handleCloseDetailModal();
  };
  
  const handleSaveDeal = async (deal: Deal) => {
    try {
      if (editingDeal) {
        const updatedDeal = await api.updateDeal(editingDeal.id, deal);
        setDeals(prev => prev.map(d => d.id === updatedDeal.id ? updatedDeal : d));
        setToast({ message: `Deal '${deal.title}' updated.`, show: true });
      } else {
        const { id, ...newDealData } = deal;
        const createdDeal = await api.createDeal(newDealData as Omit<Deal, 'id'>);
        setDeals(prev => [...prev, createdDeal]);
        setToast({ message: `Deal '${deal.title}' created.`, show: true });
      }
    } catch (error) {
      console.error("Failed to save deal:", error);
      setToast({ message: "Error saving deal.", show: true });
    } finally {
      handleCloseDealModal();
    }
  };
  
  const handleDeleteDeal = async (dealId: string) => {
    try {
      await api.deleteDeal(dealId);
      setDeals(prev => prev.filter(d => d.id !== dealId));
      setToast({ message: 'Deal deleted.', show: true });
    } catch (error) {
      console.error("Failed to delete deal:", error);
      setToast({ message: "Error deleting deal.", show: true });
    } finally {
      handleCloseDetailModal();
    }
  };

  const handleUpdateDealDetails = async (updatedDeal: Deal) => {
    try {
        const result = await api.updateDeal(updatedDeal.id, updatedDeal);
        setDeals(prevDeals => prevDeals.map(d => d.id === result.id ? result : d));
        if (selectedDeal?.id === result.id) {
            setSelectedDeal(result);
        }
    } catch (error) {
        console.error("Failed to update deal details:", error);
        setToast({ message: 'Error updating deal.', show: true });
    }
  };

  // Tasks
  const handleAddTask = async (newTask: Omit<Task, 'id'>) => {
    try {
        const createdTask = await api.createTask(newTask);
        setTasks(prevTasks => [...prevTasks, createdTask]);
        setToast({ message: 'Task successfully added!', show: true });
    } catch (error) {
        console.error("Failed to add task:", error);
        setToast({ message: 'Error adding task.', show: true });
    }
  };
  
  const handleUpdateTask = async (updatedTask: Task) => {
    try {
        const result = await api.updateTask(updatedTask.id, updatedTask);
        setTasks(prev => prev.map(t => t.id === result.id ? result : t));
        setToast({ message: `Task '${result.title}' updated.`, show: true });
    } catch (error) {
        console.error("Failed to update task:", error);
        setToast({ message: 'Error updating task.', show: true });
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
        await api.deleteTask(taskId);
        setTasks(prev => prev.filter(t => t.id !== taskId));
        setToast({ message: 'Task deleted.', show: true });
    } catch (error) {
        console.error("Failed to delete task:", error);
        setToast({ message: 'Error deleting task.', show: true });
    }
  };

  // Contacts
  const handleSaveContact = async (contact: Contact) => {
    try {
        if(contact.id){
            const updated = await api.updateContact(contact.id, contact);
            setContacts(prev => prev.map(c => c.id === updated.id ? updated : c));
        } else {
            const { id, ...newContactData } = contact;
            const created = await api.createContact(newContactData as Omit<Contact, 'id'>);
            setContacts(prev => [...prev, created]);
        }
        setToast({ message: `Contact ${contact.name} saved.`, show: true });
    } catch (error) {
        console.error("Failed to save contact:", error);
        setToast({ message: 'Error saving contact.', show: true });
    }
  };
  
  const handleDeleteContact = async (contactId: string) => {
    try {
        await api.deleteContact(contactId);
        setContacts(prev => prev.filter(c => c.id !== contactId));
        setToast({ message: 'Contact deleted.', show: true });
    } catch (error) {
        console.error("Failed to delete contact:", error);
        setToast({ message: 'Error deleting contact.', show: true });
    }
  };
  
  // Users
    const handleAddUser = async (userData: { name: string; email: string; password: string; role_id: string; team: string; quota: number; }) => {
        try {
            const { error } = await api.signUp(userData);
            if (error) throw error;
            const updatedUsers = await api.getUsers();
            setUsers(updatedUsers);
            setToast({ message: `Invitation sent to ${userData.name}.`, show: true });
        } catch (error: any) {
            console.error("Failed to add user:", error);
            setToast({ message: error.message || 'Error adding user.', show: true });
        }
    };
  
  const handleUpdateUser = async (updatedUser: User & { role_id: string }) => {
    try {
        const result = await api.updateUser(updatedUser.id, updatedUser);
        setUsers(prev => prev.map(u => u.id === result.id ? result : u));
        setToast({ message: `${result.name}'s profile updated.`, show: true });
        setIsSettingsModalOpen(false);
    } catch (error) {
        console.error("Failed to update user:", error);
        setToast({ message: 'Error updating user profile.', show: true });
    }
  };
  
  const handleDeleteUser = async (userId: string) => {
      try {
          await api.deleteUser(userId);
          setUsers(prev => prev.filter(u => u.id !== userId));
          setToast({ message: 'User removed.', show: true });
      } catch (error) {
          console.error("Failed to delete user:", error);
          setToast({ message: 'Error removing user.', show: true });
      }
  };
  
  const handleEmailUser = (user: User) => {
      setEmailModalData({
          show: true,
          to: user.email,
          subject: `Message from Admin`,
      });
  };

  const handleEmailContact = (email: string, deal: Deal) => {
      setEmailModalData({
          show: true,
          to: email,
          subject: `Regarding: ${deal.title}`,
          dealContext: deal,
      });
  };

  const handleSendEmail = (to: string, subject: string) => {
      console.log(`Sending email to ${to} with subject "${subject}"`);
      setToast({ message: `Email successfully sent to ${to}! (Mocked)`, show: true });
      setEmailModalData(null);
  };

  // Roles
    const handleSaveRole = async (role: CustomRole) => {
        try {
            const savedRole = role.id ? await api.updateRole(role.id, role) : await api.createRole(role);
            setRoles(prev => {
                const exists = prev.some(r => r.id === savedRole.id);
                return exists ? prev.map(r => (r.id === savedRole.id ? savedRole : r)) : [...prev, savedRole];
            });
            const updatedUsers = await api.getUsers();
            setUsers(updatedUsers);
            setToast({ message: `Role '${savedRole.name}' saved.`, show: true });
        } catch (error) {
            console.error('Failed to save role:', error);
            setToast({ message: 'Error saving role.', show: true });
        }
    };

    const handleDeleteRole = async (roleId: string) => {
        try {
            await api.deleteRole(roleId);
            setRoles(prev => prev.filter(r => r.id !== roleId));
            setToast({ message: 'Role deleted.', show: true });
        } catch (error) {
            console.error('Failed to delete role:', error);
            setToast({ message: 'Error deleting role. Make sure no users are assigned to it.', show: true });
        }
    };
  
    // Knowledge Base
    const handleSaveArticle = async (article: KnowledgeArticle) => {
        try {
            const savedArticle = await api.saveKnowledgeArticle(article);
            setArticles(prev => {
                const exists = prev.some(a => a.id === savedArticle.id);
                return exists ? prev.map(a => (a.id === savedArticle.id ? savedArticle : a)) : [...prev, savedArticle];
            });
            setToast({ message: `Article '${savedArticle.title}' saved.`, show: true });
        } catch (error) {
             setToast({ message: 'Error saving article.', show: true });
        }
    };

    const handleDeleteArticle = async (articleId: string) => {
        try {
            await api.deleteKnowledgeArticle(articleId);
            setArticles(prev => prev.filter(a => a.id !== articleId));
            setToast({ message: 'Article deleted.', show: true });
        } catch (error) {
            setToast({ message: 'Error deleting article.', show: true });
        }
    };

    // Meetings
    const handleSaveMeeting = async (meeting: Meeting) => {
        try {
            const savedMeeting = await api.saveMeeting(meeting);
            setMeetings(prev => {
                const exists = prev.some(m => m.id === savedMeeting.id);
                return exists ? prev.map(m => (m.id === savedMeeting.id ? savedMeeting : m)) : [...prev, savedMeeting];
            });
            setToast({ message: 'Meeting saved.', show: true });
        } catch (error) {
            setToast({ message: 'Error saving meeting.', show: true });
        }
    };

    const handleDeleteMeeting = async (meetingId: string) => {
        try {
            await api.deleteMeeting(meetingId);
            setMeetings(prev => prev.filter(m => m.id !== meetingId));
            setToast({ message: 'Meeting deleted.', show: true });
        } catch (error) {
            setToast({ message: 'Error deleting meeting.', show: true });
        }
    };

    // Goals
    const handleSaveGoal = async (goal: Goal) => {
        try {
            const savedGoal = await api.saveGoal(goal);
            setGoals(prev => {
                const exists = prev.some(g => g.id === savedGoal.id);
                return exists ? prev.map(g => (g.id === savedGoal.id ? savedGoal : g)) : [...prev, savedGoal];
            });
            setToast({ message: 'Goal saved.', show: true });
        } catch (error) {
             setToast({ message: 'Error saving goal.', show: true });
        }
    };
    
    const handleDeleteGoal = async (goalId: string) => {
        try {
            await api.deleteGoal(goalId);
            setGoals(prev => prev.filter(g => g.id !== goalId));
            setToast({ message: 'Goal deleted.', show: true });
        } catch (error) {
            setToast({ message: 'Error deleting goal.', show: true });
        }
    };


  // Other Handlers
  const handleAddActivity = async (newActivity: Omit<Activity, 'id'>) => {
    try {
        const createdActivity = await api.createActivity(newActivity);
        setActivities(prev => [createdActivity, ...prev]);
    } catch (error) {
        console.error("Failed to add activity:", error);
    }
  };
  
  const handleUpdateCommissionRules = (newRules: CommissionRule[]) => {
    setCommissionRules(newRules);
    setToast({ message: 'Commission rules updated.', show: true });
  };
  
  // Fix: Make the function async to return a Promise.
  const handleSaveTerritory = async (territory: Territory) => {
    setTerritories(prev => {
      const exists = prev.some(t => t.id === territory.id);
      if (exists) {
        return prev.map(t => t.id === territory.id ? territory : t);
      }
      return [...prev, { ...territory, id: String(Date.now()) }];
    });
    setToast({ message: `Territory ${territory.name} saved.`, show: true });
  };
  
  const handleDeleteTerritory = (territoryId: string) => {
    setTerritories(prev => prev.filter(t => t.id !== territoryId));
    setToast({ message: 'Territory deleted.', show: true });
  };

  // Fix: Make the function async to return a Promise.
  const handleSaveAssignmentRule = async (rule: DealAssignmentRule) => {
    setAssignmentRules(prev => {
        const exists = prev.some(r => r.id === rule.id);
        if(exists) return prev.map(r => r.id === rule.id ? rule : r);
        return [...prev, {...rule, id: String(Date.now())}];
    });
    setToast({ message: `Assignment rule '${rule.name}' saved.`, show: true });
  };

  const handleDeleteAssignmentRule = (ruleId: string) => {
    setAssignmentRules(prev => prev.filter(r => r.id !== ruleId));
    setToast({ message: 'Assignment rule deleted.', show: true });
  };

  // Fix: Make the function async to return a Promise.
  const handleSavePlaybook = async (playbook: SalesPlaybook) => {
     setPlaybooks(prev => {
        const exists = prev.some(p => p.id === playbook.id);
        if(exists) return prev.map(p => p.id === playbook.id ? playbook : p);
        return [...prev, {...playbook, id: String(Date.now())}];
    });
    setToast({ message: `Playbook '${playbook.title}' saved.`, show: true });
  };
  
  const handleDeletePlaybook = (playbookId: string) => {
    setPlaybooks(prev => prev.filter(p => p.id !== playbookId));
    setToast({ message: 'Playbook deleted.', show: true });
  };


  const userContextValue = useMemo(() => ({ currentUser }), [currentUser]);

  const renderContent = () => {
    if (!currentUser || !activeView) return null;

    // In unconfigured mode, only show the system config page
    if (isUnconfigured) {
        return <SystemConfigPage />;
    }

    switch (activeView) {
      // Sales Rep Views
      case View.SALES_DASHBOARD:
        return <SalesDashboard deals={deals} onDealClick={handleDealClick} tasks={tasks} activities={activities} users={users} />;
      case View.MY_DEALS:
        return <MyDeals deals={deals} onDealClick={handleDealClick} onAddNewDeal={() => handleOpenDealModal(null)} users={users} />;
      case View.TASKS:
        return <TasksPage tasks={tasks} deals={deals} onUpdateTask={handleUpdateTask} onAddTask={handleAddTask} onDeleteTask={handleDeleteTask} />;
       case View.CONTACTS:
        return <ContactsPage contacts={contacts} onSaveContact={handleSaveContact} onDeleteContact={handleDeleteContact} deals={deals} />;
      case View.MEETINGS:
        return <MeetingsPage deals={deals} meetings={meetings} onSaveMeeting={handleSaveMeeting} onDeleteMeeting={handleDeleteMeeting} />;
      case View.CADENCES:
        return <CadencesPage deals={deals} cadences={cadences} />;
      case View.MY_TERRITORY:
        return <MyTerritoryPage deals={deals} />;
      case View.SALES_ANALYTICS:
        return <PersonalAnalyticsPage deals={deals} goals={goals} onSaveGoal={handleSaveGoal} onDeleteGoal={handleDeleteGoal} />;
      case View.KNOWLEDGE_BASE:
        return <KnowledgeBasePage articles={articles} onSaveArticle={handleSaveArticle} onDeleteArticle={handleDeleteArticle} />;
      case View.LIVE_CALL_COACH:
        return <LiveCallCoachPage deals={deals} articles={articles} />;

      // Admin Views
      case View.ADMIN_DASHBOARD:
        return <AdminDashboard deals={deals} users={users} activities={activities} onDealClick={handleDealClick} />;
      case View.TEAM_MANAGEMENT:
        return <TeamManagement users={users} deals={deals} roles={roles} onUpdateUser={handleUpdateUser} onAddUser={handleAddUser} onDeleteUser={handleDeleteUser} onEmailUser={handleEmailUser} />;
      case View.COMMISSIONS:
        return <CommissionPage users={users} deals={deals} rules={commissionRules} onUpdateRules={handleUpdateCommissionRules} />;
      case View.REPORTING:
        return <ReportingPage deals={deals} users={users} />;
      case View.TEAM_COMPARISON:
        return <TeamComparisonPage users={users} deals={deals} />;
      case View.SALES_PLAYBOOKS:
        return <SalesPlaybooksPage playbooks={playbooks} onSavePlaybook={handleSavePlaybook} onDeletePlaybook={handleDeletePlaybook} />;
      case View.TERRITORIES:
        return <TerritoryManagementPage territories={territories} users={users} deals={deals} onSaveTerritory={handleSaveTerritory} onDeleteTerritory={handleDeleteTerritory} />;
      case View.DEAL_ASSIGNMENT:
        return <DealAssignmentRulesPage rules={assignmentRules} onSaveRule={handleSaveAssignmentRule} onDeleteRule={handleDeleteAssignmentRule} />;
      case View.AUDIT_LOG:
        return <AuditLogPage users={users} auditLogs={auditLogs} />;
      case View.INTEGRATIONS:
        return <IntegrationsPage />;
      case View.ROLE_MANAGEMENT:
        return <RoleManagementPage roles={roles} onSaveRole={handleSaveRole} onDeleteRole={handleDeleteRole} />;
      case View.SYSTEM_CONFIG:
        return <SystemConfigPage />;
      
      default:
        return <SalesDashboard deals={deals} onDealClick={handleDealClick} tasks={tasks} activities={activities} users={users} />;
    }
  };

  if (isLoading || !currentUser || !activeView) return <LoadingSpinner />;
  if (error && !isUnconfigured) return <div className="flex items-center justify-center h-screen text-red-600 font-semibold">{error}</div>;

  return (
    <UserContext.Provider value={userContextValue}>
      <div className="flex h-screen bg-slate-100 text-slate-800">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onOpenSettings={() => setIsSettingsModalOpen(true)} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-6 md:p-8 no-scrollbar">
            {renderContent()}
          </main>
        </div>
        
        {isDealModalOpen && (
            <AddEditDealModal
                deal={editingDeal}
                onClose={handleCloseDealModal}
                onSave={handleSaveDeal}
                users={users}
            />
        )}
        
        {isSettingsModalOpen && currentUser && currentUser.id !== 'dummy-user' && (
            <SettingsModal
                user={currentUser}
                onClose={handleCloseSettingsModal}
                onSave={handleUpdateUser as any}
            />
        )}
        
        {selectedDeal && (
          <DealDetailModal 
            deal={selectedDeal} 
            onClose={handleCloseDetailModal} 
            onAddTask={handleAddTask} 
            onUpdateDeal={handleUpdateDealDetails}
            onAddActivity={handleAddActivity}
            onEditDeal={handleOpenDealModal}
            onDeleteDeal={handleDeleteDeal}
            onEmailContact={handleEmailContact}
            activities={activities}
            users={users}
            contacts={contacts}
            articles={articles}
          />
        )}
        {emailModalData?.show && (
            <EmailModal
                show={emailModalData.show}
                onClose={handleCloseEmailModal}
                to={emailModalData.to}
                initialSubject={emailModalData.subject}
                initialBody={emailModalData.body}
                dealContext={emailModalData.dealContext}
                onSend={handleSendEmail}
            />
        )}
        {toast && <Toast message={toast.message} show={toast.show} onClose={() => setToast(null)} />}
      </div>
    </UserContext.Provider>
  );
};

export default MainAppLayout;