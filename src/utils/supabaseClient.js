import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Helper to check if Valid
const isValid = (val) => val && val !== 'undefined' && val.length > 0;

let client;

try {
    if (isValid(supabaseUrl) && isValid(supabaseKey)) {
        client = createClient(supabaseUrl, supabaseKey);
    } else {
        throw new Error('Missing Env Vars');
    }
} catch (e) {
    // Mock client for build time or missing configuration
    client = {
        auth: {
            getSession: async () => ({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
            signUp: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
            signInWithPassword: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
            signOut: async () => ({ error: null })
        }
    };
}

export const supabase = client;
