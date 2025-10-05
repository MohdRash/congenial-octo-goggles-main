import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import * as api from './services/api';
import { isSupabaseConfigured } from './services/supabaseClient';
import LoginPage from './components/auth/LoginPage';
import MainAppLayout from './components/layout/MainAppLayout';

const LoadingSpinner: React.FC = () => (
    <div className="flex items-center justify-center h-screen w-screen bg-slate-100">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-600"></div>
    </div>
);

const App: React.FC = () => {
  const [configured] = useState(isSupabaseConfigured());
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
        setLoading(false);
        return;
    }

    const fetchSession = async () => {
      try {
        const currentSession = await api.getSession();
        setSession(currentSession);
      } catch (err) {
        console.error("Error fetching session:", err);
        setError("Could not connect to the authentication service.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchSession();

    const { data: authListener } = api.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [configured]);

  if (!configured) {
    return <MainAppLayout isUnconfigured={true} />;
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-600 font-semibold">{error}</div>;
  }
  
  if (!session) {
    return <LoginPage />;
  }
  
  return <MainAppLayout session={session} />;
};

export default App;