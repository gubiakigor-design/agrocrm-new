import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && key && !url.includes('YOUR-PROJECT-REF'));

if (!supabaseConfigured && typeof window !== 'undefined') {
  console.warn(
    'Supabase is not configured. Copy .env.local.example to .env.local, fill in ' +
    'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from your Supabase ' +
    'project, and restart the dev server.'
  );
}

// A dummy URL/key when unset avoids a hard crash on import; calls will simply
// fail and the app falls back to a local-only session (see App.jsx).
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-key'
);

export const CRM_ROW_ID = 'main';
