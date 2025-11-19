import { createClient } from '@supabase/supabase-js';

// --- CONFIGURACIÓN RÁPIDA ---
// Si no sabes configurar un archivo .env, pega tus credenciales de Supabase aquí directamente:
// (Settings -> API en tu Dashboard de Supabase)
// IMPORTANTE: La 'ANON_KEY' debe comenzar con "eyJ..." (es un token JWT largo).
const HARDCODED_URL = 'https://updjpotkvwwnadswvteg.supabase.co'; // Pega tu URL aquí, ej: 'https://xyz.supabase.co'
const HARDCODED_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVwZGpwb3Rrdnd3bmFkc3d2dGVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MTE0MzAsImV4cCI6MjA3ODM4NzQzMH0.mjUIZlhb_NTCD-Iz3HH1WRqE4Mu8yv3WirofcKKhGqs'; // Pega tu 'anon' 'public' key aquí. Debe empezar con 'eyJ...'

// Helper to resolve environment variables safely across Vite and other environments
const getEnv = (key: string) => {
  // Check import.meta.env (Vite standard)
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

const supabaseUrl = getEnv('VITE_SUPABASE_URL') || HARDCODED_URL;
const supabaseKey = getEnv('VITE_SUPABASE_ANON_KEY') || HARDCODED_KEY;

// Validation helpers
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
// Standard Supabase Anon keys are JWTs and start with 'ey'.
// If it starts with 'sb_', it might be a different type of token not compatible with createClient in this context.
export const isKeyValidFormat = supabaseKey ? supabaseKey.startsWith('ey') : false; 

// Initialize with environment values or placeholders to prevent immediate crash
// If placeholders are used, requests will fail, so we gate this in App.tsx
const url = supabaseUrl || 'https://placeholder.supabase.co';
const key = supabaseKey || 'placeholder';

export const supabase = createClient(url, key);