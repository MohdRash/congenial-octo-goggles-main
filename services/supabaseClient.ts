import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

const getSupabaseCredentials = () => {
    const envUrl = process.env.SUPABASE_URL;
    const envKey = process.env.SUPABASE_ANON_KEY;

    if (envUrl && envKey) {
        return { supabaseUrl: envUrl, supabaseAnonKey: envKey };
    }

    try {
        const storedUrl = localStorage.getItem('SUPABASE_URL');
        const storedKey = localStorage.getItem('SUPABASE_ANON_KEY');
        if (storedUrl && storedKey) {
            return { supabaseUrl: storedUrl, supabaseAnonKey: storedKey };
        }
    } catch (e) {
        console.warn('Could not access localStorage.');
    }
    
    return {
        supabaseUrl: null,
        supabaseAnonKey: null
    };
};

const { supabaseUrl, supabaseAnonKey } = getSupabaseCredentials();

export const isSupabaseConfigured = (): boolean => {
    return !!supabaseUrl && !!supabaseAnonKey;
}

let supabase: SupabaseClient<Database>;

if (isSupabaseConfigured()) {
    supabase = createClient<Database>(supabaseUrl!, supabaseAnonKey!);
} else {
    // If not configured, we create a dummy client using a Proxy.
    // This prevents the app from crashing on startup. The main App component
    // is responsible for checking `isSupabaseConfigured` and rendering the 
    // config page, so these dummy methods should not be called in a normal flow.
    console.warn("Supabase is not configured. Application will start in configuration mode.");

    const dummySupabaseHandler = {
        get(target: any, prop: string | symbol) {
            const propName = String(prop);
            
            // Specifically handle 'auth' property
            if (propName === 'auth') {
                return new Proxy({}, {
                    get(authTarget: any, authProp: string | symbol) {
                        const authPropName = String(authProp);
                        
                        if (authPropName === 'onAuthStateChange') {
                            // This needs to return a specific structure for App.tsx's listener
                            return () => ({
                                data: {
                                    subscription: {
                                        unsubscribe: () => {},
                                    },
                                },
                            });
                        }
                        
                        // For other auth methods like getSession, signIn, etc.
                        return () => {
                            console.warn(`Supabase auth call to "${authPropName}" was intercepted and ignored.`);
                            return Promise.resolve({
                                data: { session: null },
                                error: { message: 'Supabase is not configured.' }
                            });
                        }
                    }
                });
            }

            // Handle 'from' for database queries
            if (propName === 'from') {
                return () => new Proxy({}, {
                    get(fromTarget: any, fromProp: string | symbol) {
                        const fromPropName = String(fromProp);
                        console.warn(`Supabase DB call ".from(...).${fromPropName}()" was intercepted and ignored.`);
                        // Return a promise-like object to handle chains
                        return () => Promise.resolve({
                            data: null,
                            error: { message: 'Supabase is not configured.' }
                        });
                    }
                });
            }

            // Default fallback for any other property access
            return () => {
                console.warn(`Supabase call to "${propName}" was intercepted and ignored.`);
            };
        }
    };

    supabase = new Proxy({}, dummySupabaseHandler) as SupabaseClient<Database>;
}

export { supabase };
