import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if Supabase keys are configured in the environment
export const isSupabaseConfigured = supabaseUrl.trim() !== '' && supabaseAnonKey.trim() !== '';

// Create the client conditionally to avoid runtime crashes when variables are empty
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false // For administrative pimpinan dashboard, we handle sessions in our Zustand store
      }
    })
  : null;

// Helper to push Audit Logs to Supabase or fall back to local console
export async function pushAuditLog(action: string, actor: string, details: string) {
  const timestamp = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('audit_logs').insert([
        {
          timestamp,
          action,
          actor,
          details,
          compliance: 'UU PDP No. 27/2022 & Perpres SPBE No. 95/2018',
          encryption: 'Mock AES-256'
        }
      ]);
    } catch (error) {
      console.error("Gagal mengirim audit log ke Supabase:", error);
    }
  }
}
