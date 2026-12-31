# Connecting Olfaji Fragrances to Supabase

This website ships with **zero fake or demo data**. Every product, stock count, order, custom blend request, scent recommendation, customer review, payment setting, and analytics metric comes directly from your real Supabase project.

## Step 1: Create your Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project (e.g. `olfaji-fragrances`).
2. Save the database password somewhere safe.

## Step 2: Run the Database Schema
1. Open **SQL Editor** in your Supabase dashboard.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Paste it into a new query and click **Run**.

This creates:
- `store_settings` (pre-filled only with your real contacts: `olfactrafragrance@gmail.com`, `@olfactra.fragranc`, `0713004245`)
- `products` (empty — ready for you to add real fragrances)
- `orders` and `order_items` (empty)
- `blend_requests` (empty)
- `scent_requests` (empty)
- `customer_reviews` (empty)
- `admin_users` (controls who can open the Store Manager Dashboard)
- Secure RLS policies & RPC functions (`create_order`, `track_order`, `admin_update_order_status`)
- Public storage bucket `product-images` for uploading product photos

## Step 3: Create Your Store Manager Account
1. In Supabase, go to **Authentication → Users → Add user → Create new user**.
2. Enter your email (for example `olfactrafragrance@gmail.com`) and a strong password, and tick **Auto Confirm User**.
3. Run this query in **SQL Editor** (replacing the email if you used another one):

```sql
INSERT INTO public.admin_users (user_id, email, role)
SELECT id, email, 'owner'
FROM auth.users
WHERE email = 'olfactrafragrance@gmail.com'
ON CONFLICT (user_id) DO NOTHING;
```

## Step 4: Add Your Environment Variables
1. Copy `.env.example` to `.env`:
   ```
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
2. Find both values in Supabase under **Project Settings → API** (Project URL and `anon` public key).
3. Restart `npm run dev` (or add the same variables in Vercel / Netlify when deploying).

## Step 5: Open Your Store Manager Dashboard
Visit `/admin` (or click the **account icon** in the top navigation bar) and sign in with your manager email and password. From there:
1. Go to **Store Settings** first to enter your real **M-Pesa Paybill / Till / Send Money** details and your **Outside Chuka Delivery Fee (KSh)**.
2. Go to **Products & Inventory** to upload your real perfumes, perfume oils, and blends with descriptions, fragrance notes, prices, and exact stock quantities.
