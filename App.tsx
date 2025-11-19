import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import SellerApp from './components/SellerApp';
import BuyerApp from './components/BuyerApp';
import Landing from './components/Landing';
import { Toaster } from 'react-hot-toast';
import { isSupabaseConfigured, isKeyValidFormat } from './lib/supabaseClient';
import { AlertCircle, KeyRound } from 'lucide-react';

const App: React.FC = () => {
  // Gate 1: Missing Credentials
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-red-100 text-center">
           <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
             <AlertCircle className="w-6 h-6 text-red-600" />
           </div>
           <h1 className="text-xl font-bold text-gray-900 mb-2">Faltan Credenciales</h1>
           <p className="text-gray-600 mb-6 text-sm">
             No se han detectado las variables de entorno para conectar con Supabase.
           </p>
           <div className="bg-gray-100 p-4 rounded-lg text-xs font-mono text-left overflow-x-auto mb-6 border border-gray-200">
             VITE_SUPABASE_URL=...<br/>
             VITE_SUPABASE_ANON_KEY=...
           </div>
           <p className="text-xs text-gray-400">
             Configura estas variables o edita <code>lib/supabaseClient.ts</code> con tus llaves.
           </p>
        </div>
      </div>
    );
  }

  // Gate 2: Invalid Key Format (e.g. user pasted a non-JWT key)
  if (!isKeyValidFormat) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-yellow-100 text-center">
           <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
             <KeyRound className="w-6 h-6 text-yellow-600" />
           </div>
           <h1 className="text-xl font-bold text-gray-900 mb-2">Llave API Inválida</h1>
           <p className="text-gray-600 mb-4 text-sm">
             La <strong>VITE_SUPABASE_ANON_KEY</strong> detectada no parece válida.
           </p>
           <div className="bg-yellow-50 p-4 rounded-lg text-sm text-left mb-6 border border-yellow-200 text-yellow-800">
             <p className="font-bold mb-1">¿Qué está mal?</p>
             <p>Las llaves 'anon' de Supabase son tokens JWT y <strong>siempre comienzan con "ey..."</strong>.</p>
             <p className="mt-2">Es probable que hayas copiado una llave incorrecta (como la 'sb_publishable').</p>
           </div>
           <p className="text-xs text-gray-400">
             Ve a Supabase > Settings > API y copia la llave que dice <code>anon public</code>.
           </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-white shadow-xl overflow-hidden relative">
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/seller/*" element={<SellerApp />} />
          <Route path="/item/:id" element={<BuyerApp />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
      <Toaster position="bottom-center" />
    </div>
  );
};

export default App;