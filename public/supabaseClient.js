/* Supabase Configuration Constants - Replace these with your actual Supabase URL and Anon Key */
const SUPABASE_URL = 'https://nbssieutwbtcfygfefbw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ic3NpZXV0d2J0Y2Z5Z2ZlZmJ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUyODMwMTQsImV4cCI6MjEwMDg1OTAxNH0.KxWIhk_JToesX7gm-9j-k_9dF9YnUramZpw3rpHMKo4';

/* Initialize Supabase Client */
if (window.supabase) {
    const supabaseLib = window.supabase;
    let client;
    try {
        client = supabaseLib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (error) {
        console.error('❌ Failed to initialize Supabase client:', error);

        /* Define a safe fallback stub client to prevent downstream scripts from crashing */
        client = {
            auth: {
                getSession: async () => ({ data: { session: null }, error }),
                signOut: async () => { },
                signInWithPassword: async () => ({ data: {}, error }),
                signUp: async () => ({ data: {}, error }),
                signInWithOAuth: async () => ({ error })
            },
            from: () => ({
                select: () => ({
                    eq: () => ({ order: () => Promise.resolve({ data: [], error }) }),
                    order: () => Promise.resolve({ data: [], error })
                }),
                insert: () => ({ select: () => Promise.resolve({ data: [], error }) }),
                update: () => ({ eq: () => ({ select: () => Promise.resolve({ data: [], error }) }) }),
                delete: () => ({ eq: () => Promise.resolve({ error }) })
            })
        };
    }
    window.supabaseClient = client;
    window.supabase = client;
} else {
    console.error('Supabase library not loaded. Please ensure the CDN script is loaded first.');
}

/* Global Sign Out Helper */
async function signOut(event) {
    if (event) event.preventDefault();
    if (window.supabase && typeof window.supabase.auth.signOut === 'function') {
        try {
            await window.supabase.auth.signOut();
        } catch (error) {
            console.error('Error during sign out:', error);
        }
    }
    window.location.href = 'login.html';
}
