
import { supabase } from './supabaseClient';
import { User, Deal, Task, Activity, Contact, CommissionRule, Territory, DealAssignmentRule, SalesPlaybook, CustomRole, KnowledgeArticle, Meeting, Cadence, Goal, AuditLog } from '../types';
import { SignInWithPasswordCredentials } from '@supabase/supabase-js';

// --- Auth ---
export const signInWithPassword = async (credentials: SignInWithPasswordCredentials) => {
    return supabase.auth.signInWithPassword(credentials);
};

export const signUp = async (credentials: { email: string; password: string; name: string; role_id?: string }) => {
    const { email, password, name, role_id } = credentials;
    const avatarUrl = `https://i.pravatar.cc/150?u=${email}`; // Generate a consistent avatar
    return supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name,
                avatarUrl,
                role_id,
            },
        },
    });
};

export const signOut = async () => {
    return supabase.auth.signOut();
};

export const getSession = async () => {
    const { data } = await supabase.auth.getSession();
    return data.session;
};

export const onAuthStateChange = (callback: (event: string, session: import('@supabase/supabase-js').Session | null) => void) => {
    return supabase.auth.onAuthStateChange(callback);
};

// --- Audit Logging ---
const createAuditLog = async (logData: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const { data, error } = await supabase.from('audit_logs').insert(logData);
    if (error) console.error('Failed to create audit log:', error);
    return data;
};

const getAuthUserId = async (): Promise<string | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
}


// --- Users ---
export const getUsers = async (): Promise<User[]> => {
    const { data, error } = await supabase.from('users').select('*, role:roles(*)');
    if (error) {
        console.error('Failed to fetch users.', error);
        throw error;
    }
    return (data as unknown as User[]) || [];
};

export const getUserById = async (userId: string): Promise<User | null> => {
    const { data, error } = await supabase.from('users').select('*, role:roles(*)').eq('id', userId).single();
    if (error) {
        console.error(`Failed to fetch user ${userId}.`, error);
        throw error;
    }
    return (data as unknown as User) || null;
};

export const updateUser = async (userId: string, updates: Partial<User & { role_id: string }>): Promise<User> => {
    const { role, ...otherUpdates } = updates;
    const updateData = { ...otherUpdates, role_id: updates.role_id };

    const { data, error } = await supabase.from('users').update(updateData).eq('id', userId).select('*, role:roles(*)').single();
    if (error) {
        console.error(`Failed to update user ${userId}.`, error);
        throw error;
    }

    const authUserId = await getAuthUserId();
    if(authUserId) {
      await createAuditLog({ userId: authUserId, action: 'USER_UPDATE', details: `Updated profile for user ${data.name}.` });
    }

    return data as unknown as User;
};

export const deleteUser = async (userId: string): Promise<void> => {
    const { error } = await supabase.from('users').delete().eq('id', userId);
    if (error) {
        console.error(`Failed to delete user ${userId}.`, error);
        throw error;
    }
};

// --- Roles ---
export const getRoles = async (): Promise<CustomRole[]> => {
    const { data, error } = await supabase.from('roles').select('*');
    if (error) throw error;
    return (data as CustomRole[]) || [];
};
export const createRole = async (roleData: Omit<CustomRole, 'id'>): Promise<CustomRole> => {
    const { data, error } = await supabase.from('roles').insert(roleData).select().single();
    if (error) throw error;
    return data as CustomRole;
};
export const updateRole = async (roleId: string, updates: Partial<CustomRole>): Promise<CustomRole> => {
    const { data, error } = await supabase.from('roles').update(updates).eq('id', roleId).select().single();
    if (error) throw error;
    return data as CustomRole;
};
export const deleteRole = async (roleId: string): Promise<void> => {
    const { error } = await supabase.from('roles').delete().eq('id', roleId);
    if (error) throw error;
};


// --- Deals ---
export const getDeals = async (): Promise<Deal[]> => {
    const { data, error } = await supabase.from('deals').select('*');
    if (error) {
        console.error('Failed to fetch deals.', error);
        throw error;
    }
    return (data as unknown as Deal[]) || [];
};
export const createDeal = async (dealData: Omit<Deal, 'id'>): Promise<Deal> => {
    const { data, error } = await supabase.from('deals').insert(dealData).select().single();
    if (error) {
        console.error('Failed to create deal.', error);
        throw error;
    }
    
    const authUserId = await getAuthUserId();
    if(authUserId) {
      await createAuditLog({ userId: authUserId, action: 'DEAL_CREATE', details: `Created deal: ${data.title}` });
    }

    return data as unknown as Deal;
};
export const updateDeal = async (dealId: string, updates: Partial<Deal>): Promise<Deal> => {
    const { data, error } = await supabase.from('deals').update(updates).eq('id', dealId).select().single();
    if (error) {
        console.error(`Failed to update deal ${dealId}.`, error);
        throw error;
    }
    return data as unknown as Deal;
};
export const deleteDeal = async (dealId: string): Promise<void> => {
    const { error } = await supabase.from('deals').delete().eq('id', dealId);
    if (error) {
        console.error(`Failed to delete deal ${dealId}.`, error);
        throw error;
    }
};

// --- Tasks ---
export const getTasks = async (): Promise<Task[]> => {
    const { data, error } = await supabase.from('tasks').select('*');
    if (error) {
        console.error('Failed to fetch tasks.', error);
        throw error;
    }
    return ((data || []).map(task => ({
        ...task,
        dueDate: new Date(task.dueDate).toISOString().split('T')[0]
    })) as unknown) as Task[];
};
export const createTask = async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    const { data, error } = await supabase.from('tasks').insert(taskData).select().single();
    if (error) {
        console.error('Failed to create task.', error);
        throw error;
    }
    return data as unknown as Task;
};
export const updateTask = async (taskId: string, updates: Partial<Task>): Promise<Task> => {
    const { data, error } = await supabase.from('tasks').update(updates).eq('id', taskId).select().single();
    if (error) {
        console.error(`Failed to update task ${taskId}.`, error);
        throw error;
    }
    return data as unknown as Task;
};
export const deleteTask = async (taskId: string): Promise<void> => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
        console.error(`Failed to delete task ${taskId}.`, error);
        throw error;
    }
};

// --- Activities ---
export const getActivities = async (): Promise<Activity[]> => {
    const { data, error } = await supabase.from('activities').select('*').order('timestamp', { ascending: false });
    if (error) {
        console.error('Failed to fetch activities.', error);
        throw error;
    }
    return (data as unknown as Activity[]) || [];
};
export const createActivity = async (activityData: Omit<Activity, 'id'>): Promise<Activity> => {
    const { data, error } = await supabase.from('activities').insert(activityData).select().single();
    if (error) {
        console.error('Failed to create activity.', error);
        throw error;
    }
    return data as unknown as Activity;
};

// --- Contacts ---
export const getContacts = async (): Promise<Contact[]> => {
    const { data, error } = await supabase.from('contacts').select('*');
    if (error) {
        console.error('Failed to fetch contacts.', error);
        throw error;
    }
    return data || [];
};
export const createContact = async (contactData: Omit<Contact, 'id'>): Promise<Contact> => {
    const { data, error } = await supabase.from('contacts').insert(contactData).select().single();
    if (error) {
        console.error('Failed to create contact.', error);
        throw error;
    }
    return data;
};
export const updateContact = async (contactId: string, updates: Partial<Contact>): Promise<Contact> => {
    const { data, error } = await supabase.from('contacts').update(updates).eq('id', contactId).select().single();
    if (error) {
        console.error(`Failed to update contact ${contactId}.`, error);
        throw error;
    }
    return data;
};
export const deleteContact = async (contactId: string): Promise<void> => {
    const { error } = await supabase.from('contacts').delete().eq('id', contactId);
    if (error) {
        console.error(`Failed to delete contact ${contactId}.`, error);
        throw error;
    }
};

// --- Knowledge Base ---
export const getKnowledgeArticles = async (): Promise<KnowledgeArticle[]> => {
    const { data, error } = await supabase.from('knowledge_articles').select('*');
    if (error) throw error;
    return data || [];
};

export const saveKnowledgeArticle = async (article: KnowledgeArticle): Promise<KnowledgeArticle> => {
    if (article.id) {
        const { data, error } = await supabase.from('knowledge_articles').update(article).eq('id', article.id).select().single();
        if (error) throw error;
        return data;
    } else {
        const { id, ...newArticle } = article;
        const { data, error } = await supabase.from('knowledge_articles').insert(newArticle).select().single();
        if (error) throw error;
        return data;
    }
};

export const deleteKnowledgeArticle = async (articleId: string): Promise<void> => {
    const { error } = await supabase.from('knowledge_articles').delete().eq('id', articleId);
    if (error) throw error;
};

// --- Meetings ---
export const getMeetings = async (): Promise<Meeting[]> => {
    const { data, error } = await supabase.from('meetings').select('*');
    if (error) throw error;
    return data || [];
};
export const saveMeeting = async (meeting: Meeting): Promise<Meeting> => {
    if (meeting.id) {
        const { data, error } = await supabase.from('meetings').update(meeting).eq('id', meeting.id).select().single();
        if (error) throw error;
        return data;
    } else {
        const { id, ...newMeeting } = meeting;
        const { data, error } = await supabase.from('meetings').insert(newMeeting).select().single();
        if (error) throw error;
        return data;
    }
};
export const deleteMeeting = async (meetingId: string): Promise<void> => {
    const { error } = await supabase.from('meetings').delete().eq('id', meetingId);
    if (error) throw error;
};

// --- Goals ---
export const getGoals = async (): Promise<Goal[]> => {
    const { data, error } = await supabase.from('goals').select('*');
    if (error) throw error;
    // We cast here because Supabase returns a generic `string` type for `metric` and `period`,
    // but our frontend type is a stricter string literal union. This assumes the DB data is valid.
    return (data as Goal[]) || [];
};
export const saveGoal = async (goal: Goal): Promise<Goal> => {
    if (goal.id) {
        const { data, error } = await supabase.from('goals').update(goal).eq('id', goal.id).select().single();
        if (error) throw error;
        return data as Goal;
    } else {
        const { id, ...newGoal } = goal;
        const { data, error } = await supabase.from('goals').insert(newGoal).select().single();
        if (error) throw error;
        return data as Goal;
    }
};
export const deleteGoal = async (goalId: string): Promise<void> => {
    const { error } = await supabase.from('goals').delete().eq('id', goalId);
    if (error) throw error;
};

// --- Read-only & Config ---
export const getCadences = async (): Promise<Cadence[]> => {
    const { data, error } = await supabase.from('cadences').select('*');
    if (error) throw error;
    // We cast here because Supabase returns a generic `Json` type for `steps`,
    // but our frontend type is a stricter `CadenceStep[]`. This assumes the DB data structure is correct.
    return (data as unknown as Cadence[]) || [];
};

export const getAuditLogs = async (): Promise<AuditLog[]> => {
    const { data, error } = await supabase.from('audit_logs').select('*').order('timestamp', { ascending: false });
    if (error) throw error;
    return data || [];
};

export const getCommissionRules = async (): Promise<CommissionRule[]> => {
    const { data, error } = await supabase.from('commission_rules').select('*');
    if (error) throw error;
    return data || [];
};

export const getTerritories = async (): Promise<Territory[]> => {
    const { data, error } = await supabase.from('territories').select('*');
    if (error) throw error;
    return data || [];
};

export const getDealAssignmentRules = async (): Promise<DealAssignmentRule[]> => {
    const { data, error } = await supabase.from('deal_assignment_rules').select('*');
    if (error) throw error;
    return data || [];
};

export const getSalesPlaybooks = async (): Promise<SalesPlaybook[]> => {
    const { data, error } = await supabase.from('sales_playbooks').select('*');
    if (error) throw error;
    return (data as unknown as SalesPlaybook[]) || [];
};
