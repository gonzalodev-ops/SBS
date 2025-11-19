import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import SellerApp from './components/SellerApp';
import BuyerApp from './components/BuyerApp';
import Landing from './components/Landing';
import { Toaster } from 'react-hot-toast';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  // Gate: If credentials are missing, render a setup screen to prevent "Failed to fetch" errors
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
             Por favor configura estas variables en tu entorno o archivo .env para iniciar la aplicación.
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