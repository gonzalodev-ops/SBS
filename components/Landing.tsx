import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Store } from 'lucide-react';

const Landing: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-brand-900 mb-2">Puente de Pago</h1>
        <p className="text-gray-500">Terminal de Subasta Inversa B2B</p>
      </div>

      <div className="grid gap-4 w-full">
        <Link 
          to="/seller" 
          className="flex items-center justify-center gap-3 p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:border-brand-500 hover:shadow-md transition-all"
        >
          <Store className="w-8 h-8 text-brand-600" />
          <div className="text-left">
            <span className="block font-semibold text-lg">Soy Vendedor</span>
            <span className="text-sm text-gray-400">Cabina de control</span>
          </div>
        </Link>

        <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 opacity-75">
          <div className="flex items-center justify-center gap-3 mb-3">
            <ShoppingBag className="w-8 h-8 text-purple-600" />
            <div className="text-left">
              <span className="block font-semibold text-lg">Soy Comprador</span>
              <span className="text-sm text-gray-400">Simulación (Célula)</span>
            </div>
          </div>
          <p className="text-xs text-center text-gray-400">
            Para probar la vista de comprador, sube un producto primero y usa el link generado.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
