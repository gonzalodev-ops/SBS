import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Product, Order } from '../types';
import toast from 'react-hot-toast';
import { Clock, CheckCircle, AlertCircle, Upload, Camera, ShieldCheck } from 'lucide-react';

const BuyerApp: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewState, setViewState] = useState<'details' | 'auth' | 'payment' | 'success'>('details');
  
  // Auth / Form State
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  // Reservation State
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [uploading, setUploading] = useState(false);

  // 1. Load Product & Realtime Stock
  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error("Product fetch error:", error);
        setError('Producto no encontrado o agotado');
      } else {
        setProduct(data);
      }
      setLoading(false);
    };

    fetchProduct();

    const channel = supabase
      .channel(`product_${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products', filter: `id=eq.${id}` }, (payload) => {
        setProduct(payload.new as Product);
      })
      .subscribe();

    // Auto-fill user details if previously saved
    const savedPhone = localStorage.getItem('buyer_phone');
    const savedName = localStorage.getItem('buyer_name');
    if (savedPhone) setBuyerPhone(savedPhone);
    if (savedName) setBuyerName(savedName);

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  // 2. Reserve Logic (Atomic RPC)
  const handleReserve = async () => {
    if (!buyerName || !buyerPhone) {
      toast.error('Nombre y teléfono requeridos');
      return;
    }
    if (!product) return;

    setLoading(true);
    
    // Save identity for "Lazy Auth"
    localStorage.setItem('buyer_phone', buyerPhone);
    localStorage.setItem('buyer_name', buyerName);

    try {
      const { data, error } = await supabase.rpc('reserve_product_v4', {
        p_product_id: product.id,
        p_quantity: quantity,
        p_buyer_phone: buyerPhone,
        p_buyer_name: buyerName
      });

      if (error) throw error;

      // The RPC returns the new order details
      setCurrentOrder({
        id: data.order_id,
        total_amount: data.total_amount,
        expires_at: data.expires_at,
        buyer_name: buyerName,
        buyer_phone: buyerPhone,
        status: 'reserved',
        payment_method: 'transfer',
        created_at: new Date().toISOString()
      });

      setViewState('payment');
      toast.success('¡Apartado con éxito! Tienes 15 mins.');
    } catch (err: any) {
      console.error(err);
      const msg = err?.message || (typeof err === 'string' ? err : 'No se pudo apartar. Intenta de nuevo.');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // 3. Upload Proof Logic
  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !currentOrder) return;
    
    setUploading(true);
    const file = e.target.files[0];
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${currentOrder.id}_${Math.random()}.${fileExt}`;
      
      // Upload
      const { error: uploadError } = await supabase.storage
        .from('proofs')
        .upload(fileName, file);
        
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage.from('proofs').getPublicUrl(fileName);

      // Logic from PDF Section 3: upload_proof
      // Insert proof record
      const { error: proofDbError } = await supabase
        .from('payment_proofs')
        .insert({
          order_id: currentOrder.id,
          file_url: publicUrl
        });
      
      if (proofDbError) throw proofDbError;

      // Update order status
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'pending_proof',
          // Extend expiration logic would go here or be handled by backend trigger/edge function
          // For MVP frontend, we simply mark status change
        })
        .eq('id', currentOrder.id);

      if (updateError) throw updateError;

      setViewState('success');
      toast.success('Comprobante enviado');

    } catch (err: any) {
      console.error(err);
      const msg = err?.message || 'Error subiendo comprobante';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  if (loading && !product) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div></div>;
  if (error || !product) return <div className="p-6 text-center text-red-500">{error || 'Error desconocido'}</div>;

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex items-center gap-2 text-sm font-medium text-gray-500">
        <ShieldCheck className="w-4 h-4 text-green-500" />
        Compra Segura y Directa
      </div>

      {/* --- VIEW: PRODUCT DETAILS --- */}
      {viewState === 'details' && (
        <div className="flex-1 flex flex-col">
          <div className="relative h-80 bg-gray-100">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">Sin Imagen</div>
            )}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent text-white">
               <h1 className="text-2xl font-bold leading-tight">{product.name}</h1>
            </div>
          </div>

          <div className="p-6 space-y-6 flex-1">
             <div className="flex justify-between items-baseline border-b border-gray-100 pb-4">
                <div className="text-3xl font-bold text-brand-900">${product.price_transfer}</div>
                <div className="text-sm text-gray-500">Disponibles: <span className="font-bold text-gray-900">{product.stock}</span></div>
             </div>

             <p className="text-gray-600 text-sm leading-relaxed">
               Oferta por tiempo limitado. Al apartar, el inventario se bloquea para ti por 15 minutos.
             </p>

             <div className="bg-brand-50 p-4 rounded-xl border border-brand-100 text-sm text-brand-800 flex gap-3">
                <Clock className="w-5 h-5 shrink-0" />
                <div>
                  <span className="font-bold block">Reserva Atómica</span>
                  Tu lugar en la fila se asegura instantáneamente.
                </div>
             </div>
          </div>

          <div className="p-4 border-t sticky bottom-0 bg-white safe-area-pb">
             <button 
               onClick={() => setViewState('auth')}
               disabled={product.stock <= 0}
               className="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-brand-200 active:scale-95 transition-transform disabled:bg-gray-300 disabled:shadow-none"
             >
               {product.stock > 0 ? 'Apartar Ahora' : 'Agotado'}
             </button>
          </div>
        </div>
      )}

      {/* --- VIEW: AUTH (LAZY AUTH) --- */}
      {viewState === 'auth' && (
        <div className="flex-1 p-6 flex flex-col justify-center max-w-sm mx-auto w-full">
           <h2 className="text-2xl font-bold mb-2 text-gray-900">Tus Datos</h2>
           <p className="text-gray-500 mb-8">Necesitamos esto para identificar tu pago.</p>

           <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu Nombre</label>
                <input 
                  type="text" 
                  value={buyerName}
                  onChange={e => setBuyerName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                  placeholder="Ej. Juan Pérez"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp / Teléfono</label>
                <input 
                  type="tel" 
                  value={buyerPhone}
                  onChange={e => setBuyerPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                  placeholder="Ej. 55 1234 5678"
                />
              </div>
              
              <div className="pt-4">
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" defaultChecked className="rounded text-brand-600" />
                  Recordar mis datos en este dispositivo
                </label>
              </div>
           </div>

           <div className="mt-auto pt-8">
             <button 
                onClick={handleReserve}
                disabled={loading}
                className="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-brand-200"
             >
                {loading ? 'Apartando...' : 'Continuar al Pago'}
             </button>
             <button 
               onClick={() => setViewState('details')}
               className="w-full mt-4 py-2 text-gray-500 font-medium"
             >
               Cancelar
             </button>
           </div>
        </div>
      )}

      {/* --- VIEW: PAYMENT --- */}
      {viewState === 'payment' && currentOrder && (
        <div className="flex-1 p-6 flex flex-col max-w-sm mx-auto w-full">
           <div className="text-center mb-6">
             <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
               <Clock className="w-8 h-8 text-green-600 animate-pulse" />
             </div>
             <h2 className="text-xl font-bold text-gray-900">¡Producto Apartado!</h2>
             <p className="text-sm text-gray-500 mt-1">Tienes 15 minutos para transferir.</p>
           </div>

           <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6 space-y-3">
             <div className="flex justify-between text-sm">
               <span className="text-gray-500">Total a pagar:</span>
               <span className="font-bold text-xl text-brand-900">${currentOrder.total_amount}</span>
             </div>
             <div className="h-px bg-gray-200 my-2"></div>
             <div className="space-y-1 text-sm">
               <p className="flex justify-between"><span className="text-gray-500">Banco:</span> <span className="font-medium">BBVA</span></p>
               <p className="flex justify-between"><span className="text-gray-500">CLABE:</span> <span className="font-mono select-all bg-white px-1 rounded">012345678901234567</span></p>
               <p className="flex justify-between"><span className="text-gray-500">Concepto:</span> <span className="font-bold select-all bg-white px-1 rounded">ORDEN-{currentOrder.id.slice(0,4)}</span></p>
             </div>
           </div>

           <div className="mt-auto">
             <label className={`block w-full cursor-pointer group ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
               <div className="bg-brand-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-brand-200 flex items-center justify-center gap-2 transition-transform active:scale-95">
                 {uploading ? (
                    <span>Subiendo...</span>
                 ) : (
                   <>
                    <Camera className="w-6 h-6" />
                    <span>Subir Comprobante</span>
                   </>
                 )}
               </div>
               <input type="file" accept="image/*" onChange={handleUploadProof} className="hidden" />
             </label>
             <p className="text-center text-xs text-gray-400 mt-4">
               Al subir la foto, tu orden cambiará a "Pendiente de Validación".
             </p>
           </div>
        </div>
      )}

      {/* --- VIEW: SUCCESS --- */}
      {viewState === 'success' && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
           <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
             <CheckCircle className="w-10 h-10 text-green-600" />
           </div>
           <h2 className="text-2xl font-bold text-gray-900 mb-2">Comprobante Recibido</h2>
           <p className="text-gray-500 mb-8">
             El vendedor está validando tu pago. Te notificaremos por WhatsApp si hay algún problema.
           </p>
           <button 
             onClick={() => window.location.reload()}
             className="text-brand-600 font-bold hover:underline"
           >
             Volver al inicio
           </button>
        </div>
      )}
    </div>
  );
};

export default BuyerApp;