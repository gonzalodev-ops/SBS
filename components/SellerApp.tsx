import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Plus, List, Check, X, Upload, RefreshCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { Product, Order } from '../types';

type Tab = 'upload' | 'orders';

const SellerApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('upload');

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="bg-white border-b px-4 py-4 sticky top-0 z-10 flex justify-between items-center">
        <h1 className="font-bold text-xl text-brand-900">Cabina Vendedor</h1>
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'upload' ? 'bg-white shadow text-brand-600' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Cargar
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'orders' ? 'bg-white shadow text-brand-600' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Conciliar
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        {activeTab === 'upload' ? <UploadProduct /> : <ReconcileOrders />}
      </main>
    </div>
  );
};

// --- Sub-component: Upload Product ---
const UploadProduct: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [priceTransfer, setPriceTransfer] = useState('');
  const [stock, setStock] = useState('1');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !priceTransfer || !stock || !imageFile) {
      toast.error('Todos los campos son obligatorios');
      return;
    }

    setLoading(true);
    try {
      // 1. Upload Image
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { data: storageData, error: storageError } = await supabase.storage
        .from('products')
        .upload(fileName, imageFile);

      if (storageError) throw storageError;

      const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(fileName);

      // 2. Insert Product
      const { data: productData, error: dbError } = await supabase
        .from('products')
        .insert({
          name,
          price_transfer: parseFloat(priceTransfer),
          stock: parseInt(stock),
          image_url: publicUrl,
          price_card: parseFloat(priceTransfer) * 1.05, // Example logic
        })
        .select()
        .single();

      if (dbError) throw dbError;

      toast.success('Producto creado!');
      
      // Reset form
      setName('');
      setPriceTransfer('');
      setStock('1');
      setImageFile(null);
      setPreviewUrl(null);

      // Optional: Copy link to clipboard
      const link = `${window.location.origin}/#/item/${productData.id}`;
      navigator.clipboard.writeText(link);
      toast('Link copiado al portapapeles', { icon: '🔗' });

    } catch (error: any) {
      console.error(error);
      const msg = error?.message || (typeof error === 'string' ? error : 'Error desconocido');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-sm mx-auto mt-4">
      
      {/* Image Upload */}
      <div className="relative w-full aspect-square bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden group">
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center p-4">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <span className="text-sm text-gray-500">Toca para subir foto</span>
          </div>
        )}
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleImageChange}
          className="absolute inset-0 opacity-0 cursor-pointer" 
        />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre del Producto</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
            placeholder="Ej. iPhone 15 Pro Max"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio (Transfer)</label>
            <input
              type="number"
              value={priceTransfer}
              onChange={(e) => setPriceTransfer(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Stock Inicial</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
              placeholder="1"
            />
          </div>
        </div>
      </div>

      <button
        disabled={loading}
        type="submit"
        className="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-brand-200 active:scale-95 transition-transform disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Publicar Producto'}
      </button>
    </form>
  );
};

// --- Sub-component: Reconcile Orders ---
const ReconcileOrders: React.FC = () => {
  const [orders, setOrders] = useState<(Order & { payment_proofs: { file_url: string }[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        payment_proofs (file_url)
      `)
      .eq('status', 'pending_proof')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Error cargando ordenes');
      console.error(error);
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    
    // Realtime subscription for new orders needing attention
    const channel = supabase
      .channel('orders_reconcile')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleConfirm = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'paid' })
        .eq('id', orderId);

      if (error) throw error;
      toast.success('Pago confirmado');
      setOrders(prev => prev.filter(o => o.id !== orderId));
    } catch (err: any) {
      const msg = err?.message || 'Error al confirmar';
      toast.error(msg);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && orders.length === 0) return <div className="p-8 text-center text-gray-500">Cargando...</div>;
  if (orders.length === 0) return (
    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
      <Check className="w-12 h-12 mb-2 text-green-200" />
      <p>Todo al día. No hay pagos pendientes.</p>
      <button onClick={fetchOrders} className="mt-4 text-brand-600 text-sm flex items-center">
        <RefreshCcw className="w-4 h-4 mr-1" /> Refrescar
      </button>
    </div>
  );

  return (
    <div className="space-y-6 pb-20">
      {orders.map(order => (
        <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-50 bg-gray-50 flex justify-between items-center">
            <div>
              <p className="font-bold text-gray-900">{order.buyer_name}</p>
              <p className="text-xs text-gray-500">{order.buyer_phone}</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-bold text-brand-600">${order.total_amount}</p>
              <span className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium uppercase tracking-wide">
                Revisión
              </span>
            </div>
          </div>
          
          <div className="p-4">
            <p className="text-xs text-gray-500 mb-2 uppercase font-bold">Comprobante</p>
            {order.payment_proofs?.[0]?.file_url ? (
              <a href={order.payment_proofs[0].file_url} target="_blank" rel="noopener noreferrer">
                <img 
                  src={order.payment_proofs[0].file_url} 
                  alt="Proof" 
                  className="w-full h-48 object-cover rounded-lg border border-gray-200 hover:opacity-90 transition-opacity"
                />
              </a>
            ) : (
              <div className="h-32 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                Sin imagen
              </div>
            )}
            
            <div className="mt-4 grid grid-cols-2 gap-3">
              {/* In a real app, 'Reject' might release stock or mark as failed */}
              <button 
                className="flex items-center justify-center py-3 rounded-lg border border-red-200 text-red-600 font-medium hover:bg-red-50"
                onClick={() => toast('Funcionalidad de rechazo pendiente', { icon: '🚧' })}
              >
                <X className="w-4 h-4 mr-2" /> Rechazar
              </button>
              <button 
                onClick={() => handleConfirm(order.id)}
                disabled={processingId === order.id}
                className="flex items-center justify-center py-3 rounded-lg bg-brand-600 text-white font-bold shadow-md shadow-brand-200 active:translate-y-0.5 transition-all"
              >
                {processingId === order.id ? '...' : (
                  <>
                    <Check className="w-4 h-4 mr-2" /> Aprobar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerApp;