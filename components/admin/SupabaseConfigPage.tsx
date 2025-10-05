
import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import { SparklesIcon } from '../ui/Icons';

const SQL_QUERIES = `
-- 1. Create Roles Table
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  permissions JSONB NOT NULL
);

-- 2. Create Users Table (with role_id and notification_preferences)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  "avatarUrl" TEXT NOT NULL,
  role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  team TEXT NOT NULL,
  quota NUMERIC,
  notification_preferences JSONB,
  CONSTRAINT "users_id_fkey" FOREIGN KEY (id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- 3. Create Core Feature Tables
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  value NUMERIC NOT NULL,
  stage TEXT NOT NULL,
  "closeDate" DATE NOT NULL,
  "ownerId" UUID NOT NULL REFERENCES users(id),
  probability NUMERIC NOT NULL,
  "lastContact" DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  reason TEXT,
  "healthScore" JSONB,
  "nextBestAction" JSONB,
  competitors TEXT[],
  "leadScore" JSONB,
  "stage_last_updated" TIMESTAMPTZ DEFAULT now(),
  latitude NUMERIC,
  longitude NUMERIC
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  "dueDate" DATE NOT NULL,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  "dealId" UUID REFERENCES deals(id) ON DELETE SET NULL,
  "assignedToId" UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  text TEXT NOT NULL,
  notes TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  "userId" UUID NOT NULL REFERENCES users(id),
  "dealId" UUID REFERENCES deals(id) ON DELETE SET NULL
);

CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  "companyName" TEXT NOT NULL,
  "dealIds" UUID[],
  "ownerId" UUID NOT NULL REFERENCES users(id),
  "accountSummary" TEXT
);

-- 4. Create Previously Mocked Feature Tables
CREATE TABLE knowledge_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] NOT NULL
);

CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    participants TEXT[] NOT NULL,
    "startTime" TIMESTAMPTZ NOT NULL,
    "endTime" TIMESTAMPTZ NOT NULL,
    "relatedDealId" UUID REFERENCES deals(id) ON DELETE SET NULL,
    "ownerId" UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE cadences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    steps JSONB NOT NULL,
    "ownerId" UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES users(id),
    metric TEXT NOT NULL,
    target INTEGER NOT NULL,
    current INTEGER NOT NULL,
    period TEXT NOT NULL -- e.g., 'Weekly', 'Monthly'
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    details TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 5. Create Admin & Config Tables
CREATE TABLE commission_rules ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), threshold NUMERIC NOT NULL, rate NUMERIC NOT NULL );
CREATE TABLE territories ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, "assignedUserIds" UUID[] );
CREATE TABLE deal_assignment_rules ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, criteria TEXT NOT NULL, "assignTo" TEXT NOT NULL );
CREATE TABLE sales_playbooks ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, description TEXT NOT NULL, stages JSONB );


-- 6. Insert Default Roles and Permissions
INSERT INTO roles (name, permissions) VALUES
('Admin', '{
  "deals_view_all": true, "deals_create": true, "deals_edit_all": true, "deals_delete_all": true,
  "users_manage": true, "admin_dashboard_view": true, "admin_settings_manage": true
}'),
('Sales Manager', '{
  "deals_view_team": true, "deals_create": true, "deals_edit_own": true, "deals_delete_own": true,
  "users_manage": false, "admin_dashboard_view": true, "admin_settings_manage": false
}'),
('Sales Rep', '{
  "deals_view_own": true, "deals_create": true, "deals_edit_own": true, "deals_delete_own": true,
  "users_manage": false, "admin_dashboard_view": false, "admin_settings_manage": false
}');

-- 7. Setup Function to get user role name
CREATE OR REPLACE FUNCTION get_user_role_name(user_id UUID)
RETURNS TEXT AS $$
DECLARE
  role_name TEXT;
BEGIN
  SELECT r.name INTO role_name
  FROM public.users u
  JOIN public.roles r ON u.role_id = r.id
  WHERE u.id = user_id;
  RETURN role_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 8. Enable Row Level Security (RLS) for all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadences ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE territories ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_assignment_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_playbooks ENABLE ROW LEVEL SECURITY;

-- 9. Define RLS Policies
-- ROLES: Only Admins can manage roles
CREATE POLICY "Admins can manage roles" ON roles FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Authenticated users can view roles" ON roles FOR SELECT USING (auth.role() = 'authenticated');

-- USERS:
CREATE POLICY "Users can view their own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all user profiles" ON users FOR SELECT USING (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can manage all user profiles" ON users FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- DEALS:
CREATE POLICY "Reps/Managers can manage their own deals" ON deals FOR ALL USING (auth.uid() = "ownerId");
CREATE POLICY "Admins can manage all deals" ON deals FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- TASKS:
CREATE POLICY "Users can manage their own tasks" ON tasks FOR ALL USING (auth.uid() = "assignedToId");
CREATE POLICY "Admins can manage all tasks" ON tasks FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- CONTACTS:
CREATE POLICY "Users can manage their own contacts" ON contacts FOR ALL USING (auth.uid() = "ownerId");
CREATE POLICY "Admins can manage all contacts" ON contacts FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- ACTIVITIES:
CREATE POLICY "Users can manage their own activities" ON activities FOR ALL USING (auth.uid() = "userId");
CREATE POLICY "Users can view activities on their deals" ON activities FOR SELECT USING ( "dealId" IN (SELECT id FROM deals WHERE "ownerId" = auth.uid()) );
CREATE POLICY "Admins can manage all activities" ON activities FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- KNOWLEDGE BASE:
CREATE POLICY "Authenticated users can read articles" ON knowledge_articles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage articles" ON knowledge_articles FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- MEETINGS:
CREATE POLICY "Users can manage their own meetings" ON meetings FOR ALL USING (auth.uid() = "ownerId");
CREATE POLICY "Admins can manage all meetings" ON meetings FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- GOALS:
CREATE POLICY "Users can manage their own goals" ON goals FOR ALL USING (auth.uid() = "userId");
CREATE POLICY "Admins can manage all goals" ON goals FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');

-- AUDIT LOGS:
CREATE POLICY "Admins can view audit logs" ON audit_logs FOR SELECT USING (get_user_role_name(auth.uid()) = 'Admin');

-- CONFIG TABLES:
CREATE POLICY "Admins can manage config tables" ON commission_rules FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin') WITH CHECK (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Authenticated users can read config tables" ON commission_rules FOR SELECT USING (auth.role() = 'authenticated');
-- Repeat for territories, deal_assignment_rules, sales_playbooks...
CREATE POLICY "Admins can manage territories" ON territories FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Authenticated users can read territories" ON territories FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage assignment rules" ON deal_assignment_rules FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Authenticated users can read assignment rules" ON deal_assignment_rules FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage playbooks" ON sales_playbooks FOR ALL USING (get_user_role_name(auth.uid()) = 'Admin');
CREATE POLICY "Authenticated users can read playbooks" ON sales_playbooks FOR SELECT USING (auth.role() = 'authenticated');


-- 10. Create a trigger to insert a new user profile when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  target_role_id UUID;
BEGIN
  -- Try to get role_id from metadata, otherwise get default 'Sales Rep' role ID
  target_role_id := (new.raw_user_meta_data->>'role_id')::UUID;

  IF target_role_id IS NULL THEN
     SELECT id INTO target_role_id FROM public.roles WHERE name = 'Sales Rep' LIMIT 1;
  END IF;

  INSERT INTO public.users (id, email, name, "avatarUrl", role_id, team, quota)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'avatarUrl',
    target_role_id,
    'Unassigned',
    500000
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

`.trim();


const SystemConfigPage: React.FC = () => {
    const [supabaseUrl, setSupabaseUrl] = useState('');
    const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    
    const geminiStatus = process.env.API_KEY ? { connected: true, text: 'Connected' } : { connected: false, text: 'Not Configured' };

    useEffect(() => {
        setSupabaseUrl(localStorage.getItem('SUPABASE_URL') || '');
        setSupabaseAnonKey(localStorage.getItem('SUPABASE_ANON_KEY') || '');
    }, []);

    const showMessage = (text: string, type: 'success' | 'error') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 5000);
    };

    const handleSupabaseSave = () => {
        if (!supabaseUrl || !supabaseAnonKey) {
            showMessage('Both Supabase URL and Anon Key are required.', 'error');
            return;
        }
        localStorage.setItem('SUPABASE_URL', supabaseUrl);
        localStorage.setItem('SUPABASE_ANON_KEY', supabaseAnonKey);
        showMessage('Credentials saved. You MUST refresh the page to connect.', 'success');
    };

    const handleCopyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        showMessage('SQL queries copied to clipboard!', 'success');
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">System Configuration</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <Card>
                        <h2 className="text-xl font-bold mb-2 flex items-center"><SparklesIcon className="w-6 h-6 mr-2 text-indigo-600"/>Gemini AI Configuration</h2>
                        <p className="text-slate-600 mb-4">
                            All AI features in this application are powered by the Google Gemini API.
                        </p>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <span className="font-semibold">Gemini API Status</span>
                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${geminiStatus.connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {geminiStatus.text}
                            </span>
                        </div>
                        {!geminiStatus.connected && (
                            <div className="mt-4 p-3 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg text-sm text-amber-800">
                                To enable AI features, the application must be run with an `API_KEY` environment variable set to your Google Gemini API key.
                            </div>
                        )}
                    </Card>

                    <Card>
                        <h2 className="text-xl font-bold mb-2">Gmail API Configuration</h2>
                        <p className="text-slate-600 mb-4">
                           Connect a Google Cloud project to enable sending emails directly from the application. This requires backend implementation and cannot be configured here.
                        </p>
                         <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                            <p className="text-sm text-slate-700 font-semibold">Status: Not Connected</p>
                            <p className="text-xs text-slate-500">A real-world Gmail integration requires server-side OAuth 2.0 flow handling and secure storage of access tokens. This UI is a placeholder for a future backend-powered connection.</p>
                         </div>
                    </Card>

                    <Card>
                        <h2 className="text-xl font-bold mb-2">Supabase Backend</h2>
                        <p className="text-slate-600 mb-4">
                            Enter the URL and Anon Key from your Supabase project settings.
                        </p>
                        <div className="space-y-4">
                            <input type="text" value={supabaseUrl} onChange={(e) => setSupabaseUrl(e.target.value)} placeholder="https://your-project-ref.supabase.co" className="form-input w-full" />
                            <input type="text" value={supabaseAnonKey} onChange={(e) => setSupabaseAnonKey(e.target.value)} placeholder="ey..." className="form-input w-full" />
                            <div className="flex justify-end">
                                <button onClick={handleSupabaseSave} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                                    Save & Connect
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
                
                 <div className="space-y-6">
                    <Card>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Database Schema & Security</h2>
                            <button onClick={() => handleCopyToClipboard(SQL_QUERIES)} className="px-3 py-1.5 bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-300">
                                Copy Queries
                            </button>
                        </div>
                        <p className="text-slate-600 mb-4">
                            Run these SQL queries in your Supabase project's SQL Editor to set up the database.
                        </p>
                        <pre className="bg-slate-800 text-white p-4 rounded-lg text-xs overflow-x-auto max-h-[400px] no-scrollbar">
                            <code>{SQL_QUERIES}</code>
                        </pre>
                    </Card>
                    <Card>
                        <h2 className="text-xl font-bold mb-2">User Setup</h2>
                         <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
                            <h3 className="font-bold text-amber-800">Creating an Admin User</h3>
                            <p className="text-sm text-amber-700 mt-1">
                                To set up an administrator, first, sign them up through the application like a regular user. Then, go to your Supabase project's <strong>Table Editor</strong>, find the user in the <span className="font-mono bg-amber-100 px-1 rounded">public.users</span> table, find the 'Admin' role ID in the <span className="font-mono bg-amber-100 px-1 rounded">public.roles</span> table, and update the user's <strong>role_id</strong> column with the Admin role's ID.
                            </p>
                        </div>
                    </Card>
                </div>

            </div>
            {message && (
                <div className="fixed top-5 right-5 z-[100]">
                    <div className={`p-4 rounded-lg shadow-lg text-white font-semibold ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {message.text}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SystemConfigPage;
