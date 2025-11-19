# Puente de Pago (v4) Setup

To make this application work, you need to connect it to your Supabase backend.

## 1. Supabase Setup
1. Create a new project at [database.new](https://database.new).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Copy and paste the SQL script provided in your PDF (Pages 1-3) to create the tables (`products`, `orders`, `order_items`, `payment_proofs`) and the RPC function (`reserve_product_v4`).
4. **Important**: Create the Storage Buckets.
   - Go to **Storage**.
   - Create a public bucket named `products`.
   - Create a public bucket named `proofs`.

## 2. Environment Variables
This application expects the following values. Since this is a demo environment, you will need to hardcode them in `lib/supabaseClient.ts` or ensure your environment supports `.env`.

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 3. Usage
- **Seller URL**: `/#/seller` (Upload products, review orders)
- **Buyer URL**: `/#/item/{product_id}` (Reserve and pay)
