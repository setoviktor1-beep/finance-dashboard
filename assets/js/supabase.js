// assets/js/supabase.js
const SUPABASE_URL = 'https://xvmpplrzxhslwlnegoai.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VpT-RY3NKTJBa6FJuxl7ZA_pR1p0WB1';

// Initialize Supabase client
const { createClient } = supabase;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

// Auth State Listener
sb.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
        if (window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html')) {
            window.location.href = 'dashboard.html';
        }
    } else if (event === 'SIGNED_OUT') {
        if (window.location.pathname.endsWith('dashboard.html')) {
            window.location.href = 'login.html';
        }
    }
});

async function checkSession() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session && window.location.pathname.endsWith('dashboard.html')) {
        window.location.href = 'login.html';
    }
    return session;
}

async function logout() {
    await sb.auth.signOut();
    window.location.href = 'login.html';
}
