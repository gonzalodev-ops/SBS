import { createClient } from '@supabase/supabase-js';

// Helper to resolve environment variables safely across Vite and other environments
const getEnv = (key: string) => {
  // Check import.meta.env (Vite standard)
  // Casting to 'any' to avoid TypeScript errors if types aren't strictly configured
  if (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env[key]) {
    return (import.meta as any).env[key];
  }
  // Check process.env (Legacy/Node fallback)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // process might not be defined
  }
  return '';
};

const supabaseUrl = getEnv('VITE_SUPABASE_URL');
const supabaseKey = getEnv('VITE_SUPABASE_ANON_KEY');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Initialize with environment values or placeholders to prevent immediate crash
// If placeholders are used, requests will fail, so we gate this in App.tsx
const url = supabaseUrl || 'https://placeholder.supabase.co';
const key = supabaseKey || 'placeholder';

export const supabase = createClient(url, key);