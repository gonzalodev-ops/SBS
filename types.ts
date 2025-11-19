export interface Product {
  id: string;
  name: string;
  price_transfer: number;
  price_card?: number;
  stock: number;
  image_url?: string;
  created_at: string;
}

export type OrderStatus = 'reserved' | 'pending_proof' | 'paid' | 'expired';

export interface Order {
  id: string;
  buyer_phone: string;
  buyer_name: string;
  status: OrderStatus;
  expires_at: string;
  total_amount: number;
  payment_method: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
}

export interface PaymentProof {
  id: string;
  order_id: string;
  file_url: string;
  uploaded_at: string;
}

// RPC Response
export interface ReserveResponse {
  order_id: string;
  total_amount: number;
  expires_at: string;
}
