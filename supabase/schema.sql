-- =============================================================================
-- OLFAJI FRAGRANCES — SUPABASE DATABASE SCHEMA & SECURITY POLICIES
-- ZERO demo/fake products, orders, or reviews are seeded by this script.
-- Only the single store_settings config row with the real brand contacts is added.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. ADMIN USERS (Authorized Store Managers)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'manager' CHECK (role IN ('owner', 'manager')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.get_admin_status()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin();
$$;

-- -----------------------------------------------------------------------------
-- 2. STORE SETTINGS (Single configuration row — id = 1)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name text NOT NULL DEFAULT 'Olfaji Fragrances',
  owner_name text NOT NULL DEFAULT 'Wanjiru',
  location text NOT NULL DEFAULT 'Chuka, Kenya',
  contact_email text NOT NULL DEFAULT 'olfactrafragrance@gmail.com',
  tiktok_username text NOT NULL DEFAULT 'olfactra.fragranc',
  whatsapp_number text NOT NULL DEFAULT '0713004245',
  outside_chuka_fee numeric(10,2) NOT NULL DEFAULT 0 CHECK (outside_chuka_fee >= 0),
  chuka_delivery_note text NOT NULL DEFAULT 'Free delivery for Chuka University students and nearby Chuka residents.',
  outside_chuka_note text NOT NULL DEFAULT 'Delivery outside Chuka attracts a delivery fee confirmed before dispatch.',
  mpesa_mode text NOT NULL DEFAULT 'unconfigured' CHECK (mpesa_mode IN ('unconfigured', 'till', 'paybill', 'send_money')),
  mpesa_number text NOT NULL DEFAULT '',
  mpesa_account_name text NOT NULL DEFAULT '',
  payment_instructions text NOT NULL DEFAULT '',
  announcement_text text NOT NULL DEFAULT 'Free delivery for Chuka University students & nearby residents • Pay first, then delivery is dispatched',
  store_open boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.store_settings (
  id,
  brand_name,
  owner_name,
  location,
  contact_email,
  tiktok_username,
  whatsapp_number
) VALUES (
  1,
  'Olfaji Fragrances',
  'Wanjiru',
  'Chuka, Kenya',
  'olfactrafragrance@gmail.com',
  'olfactra.fragranc',
  '0713004245'
) ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 3. PRODUCTS (Managed exclusively by the Store Manager — starts empty)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('designer_perfume', 'perfume_oil', 'custom_blend', 'gift_set')),
  size_label text NOT NULL DEFAULT '',
  scent_family text NOT NULL DEFAULT '',
  top_notes text NOT NULL DEFAULT '',
  middle_notes text NOT NULL DEFAULT '',
  base_notes text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold integer NOT NULL DEFAULT 3 CHECK (low_stock_threshold >= 0),
  image_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);

-- -----------------------------------------------------------------------------
-- 4. ORDERS & ORDER ITEMS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text NOT NULL DEFAULT '',
  delivery_zone text NOT NULL CHECK (delivery_zone IN ('chuka_university', 'chuka_town', 'outside_chuka')),
  delivery_town text NOT NULL DEFAULT '',
  delivery_address text NOT NULL,
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  delivery_fee numeric(10,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
  payment_method text NOT NULL DEFAULT 'mpesa',
  payment_reference text NOT NULL DEFAULT '',
  payer_phone text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'awaiting_verification'
    CHECK (status IN ('awaiting_verification', 'payment_confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  stock_deducted boolean NOT NULL DEFAULT true,
  customer_notes text NOT NULL DEFAULT '',
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_size text NOT NULL DEFAULT '',
  product_category text NOT NULL DEFAULT '',
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(10,2) NOT NULL CHECK (line_total >= 0)
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- -----------------------------------------------------------------------------
-- 5. PERSONALISED BLEND REQUESTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blend_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_code text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text NOT NULL DEFAULT '',
  delivery_zone text NOT NULL DEFAULT 'chuka_university'
    CHECK (delivery_zone IN ('chuka_university', 'chuka_town', 'outside_chuka')),
  base_option text NOT NULL,
  addition_option text NOT NULL,
  selected_designer_product text NOT NULL DEFAULT '',
  selected_oil_product text NOT NULL DEFAULT '',
  scent_profile text NOT NULL,
  intensity text NOT NULL,
  preferred_size text NOT NULL,
  needs_assistance boolean NOT NULL DEFAULT false,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'consulting', 'quoted', 'in_progress', 'completed', 'cancelled')),
  quoted_price numeric(10,2),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. SCENT REQUESTS (Customer recommendations for perfumes to add to store)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.scent_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_contact text NOT NULL DEFAULT '',
  scent_name text NOT NULL,
  brand_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'designer_perfume'
    CHECK (category IN ('designer_perfume', 'perfume_oil', 'custom_blend', 'gift_set')),
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'considering', 'added', 'declined')),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 7. CUSTOMER REVIEWS / RECOMMENDATIONS (Moderated by Store Manager)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_location text NOT NULL DEFAULT '',
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL DEFAULT '',
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- UPDATED_AT TRIGGER HELPER
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_blend_requests_updated_at ON public.blend_requests;
CREATE TRIGGER trg_blend_requests_updated_at
  BEFORE UPDATE ON public.blend_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scent_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

-- admin_users
DROP POLICY IF EXISTS "Admins can view own row" ON public.admin_users;
CREATE POLICY "Admins can view own row" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

-- store_settings
DROP POLICY IF EXISTS "Public can read store settings" ON public.store_settings;
CREATE POLICY "Public can read store settings" ON public.store_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can update store settings" ON public.store_settings;
CREATE POLICY "Admins can update store settings" ON public.store_settings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- products
DROP POLICY IF EXISTS "Public can read active products" ON public.products;
CREATE POLICY "Public can read active products" ON public.products
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products" ON public.products
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products" ON public.products
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products" ON public.products
  FOR DELETE USING (public.is_admin());

-- orders & order_items (direct SELECT/UPDATE/DELETE restricted to admins;
-- customers place orders via create_order RPC and track via track_order RPC)
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage order items" ON public.order_items;
CREATE POLICY "Admins manage order items" ON public.order_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- blend_requests (public can submit, only admins read/manage)
DROP POLICY IF EXISTS "Public can submit blend request" ON public.blend_requests;
CREATE POLICY "Public can submit blend request" ON public.blend_requests
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admins manage blend requests" ON public.blend_requests;
CREATE POLICY "Admins manage blend requests" ON public.blend_requests
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- scent_requests (public can submit, only admins read/manage)
DROP POLICY IF EXISTS "Public can submit scent request" ON public.scent_requests;
CREATE POLICY "Public can submit scent request" ON public.scent_requests
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admins manage scent requests" ON public.scent_requests;
CREATE POLICY "Admins manage scent requests" ON public.scent_requests
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- customer_reviews (public can submit unapproved review & read approved reviews)
DROP POLICY IF EXISTS "Public can read approved reviews" ON public.customer_reviews;
CREATE POLICY "Public can read approved reviews" ON public.customer_reviews
  FOR SELECT USING (is_approved = true OR public.is_admin());

DROP POLICY IF EXISTS "Public can submit review pending approval" ON public.customer_reviews;
CREATE POLICY "Public can submit review pending approval" ON public.customer_reviews
  FOR INSERT WITH CHECK (is_approved = false);

DROP POLICY IF EXISTS "Admins manage reviews" ON public.customer_reviews;
CREATE POLICY "Admins manage reviews" ON public.customer_reviews
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- SECURE RPC: CREATE ORDER (server-side pricing, stock check & atomic decrement)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_delivery_zone text,
  p_delivery_town text,
  p_delivery_address text,
  p_payment_reference text,
  p_payer_phone text,
  p_customer_notes text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settings public.store_settings%ROWTYPE;
  v_item jsonb;
  v_product public.products%ROWTYPE;
  v_qty integer;
  v_subtotal numeric(10,2) := 0;
  v_delivery_fee numeric(10,2) := 0;
  v_total numeric(10,2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_tries integer := 0;
BEGIN
  IF trim(coalesce(p_customer_name, '')) = '' THEN
    RAISE EXCEPTION 'Customer name is required.';
  END IF;
  IF trim(coalesce(p_customer_phone, '')) = '' THEN
    RAISE EXCEPTION 'Customer phone number is required.';
  END IF;
  IF trim(coalesce(p_delivery_address, '')) = '' THEN
    RAISE EXCEPTION 'Delivery address or pickup location is required.';
  END IF;
  IF p_delivery_zone NOT IN ('chuka_university', 'chuka_town', 'outside_chuka') THEN
    RAISE EXCEPTION 'Invalid delivery zone.';
  END IF;
  IF trim(coalesce(p_payment_reference, '')) = '' THEN
    RAISE EXCEPTION 'Payment confirmation code/reference is required (pay first before delivery).';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Your cart is empty.';
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
  IF v_settings.store_open = false THEN
    RAISE EXCEPTION 'The store is currently paused and not accepting new orders.';
  END IF;

  -- First pass: verify stock & calculate authoritative subtotal
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := coalesce((v_item->>'quantity')::integer, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be at least 1.';
    END IF;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid
      AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'One of the selected products is no longer available.';
    END IF;

    IF v_product.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for % (% left in stock).', v_product.name, v_product.stock_quantity;
    END IF;

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  END LOOP;

  IF p_delivery_zone = 'outside_chuka' THEN
    v_delivery_fee := coalesce(v_settings.outside_chuka_fee, 0);
  ELSE
    v_delivery_fee := 0;
  END IF;

  v_total := v_subtotal + v_delivery_fee;

  -- Generate unique order number
  LOOP
    v_tries := v_tries + 1;
    v_order_number := 'OLF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = v_order_number);
    IF v_tries > 10 THEN
      RAISE EXCEPTION 'Could not generate a unique order number. Please try again.';
    END IF;
  END LOOP;

  INSERT INTO public.orders (
    order_number,
    customer_name,
    customer_phone,
    customer_email,
    delivery_zone,
    delivery_town,
    delivery_address,
    subtotal,
    delivery_fee,
    total_amount,
    payment_method,
    payment_reference,
    payer_phone,
    status,
    stock_deducted,
    customer_notes
  ) VALUES (
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(coalesce(p_customer_email, '')),
    p_delivery_zone,
    trim(coalesce(p_delivery_town, '')),
    trim(p_delivery_address),
    v_subtotal,
    v_delivery_fee,
    v_total,
    'mpesa',
    upper(trim(p_payment_reference)),
    trim(coalesce(p_payer_phone, p_customer_phone)),
    'awaiting_verification',
    true,
    trim(coalesce(p_customer_notes, ''))
  )
  RETURNING id INTO v_order_id;

  -- Second pass: insert order items & atomically decrement stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::integer;
    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      product_size,
      product_category,
      unit_price,
      quantity,
      line_total
    ) VALUES (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.size_label,
      v_product.category,
      v_product.price,
      v_qty,
      v_product.price * v_qty
    );

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_qty
    WHERE id = v_product.id;
  END LOOP;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'total_amount', v_total,
    'status', 'awaiting_verification'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_order(text, text, text, text, text, text, text, text, text, jsonb) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- SECURE RPC: TRACK ORDER (matches order_number + last 9 digits of phone)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.track_order(
  p_order_number text,
  p_phone text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_input_phone text;
  v_stored_phone text;
  v_items jsonb;
BEGIN
  v_input_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  IF length(v_input_phone) >= 9 THEN
    v_input_phone := right(v_input_phone, 9);
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(order_number) = upper(trim(coalesce(p_order_number, '')));

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_stored_phone := regexp_replace(v_order.customer_phone, '[^0-9]', '', 'g');
  IF length(v_stored_phone) >= 9 THEN
    v_stored_phone := right(v_stored_phone, 9);
  END IF;

  IF v_input_phone = '' OR v_stored_phone <> v_input_phone THEN
    RETURN NULL;
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'product_name', product_name,
    'product_size', product_size,
    'quantity', quantity,
    'unit_price', unit_price,
    'line_total', line_total
  )), '[]'::jsonb)
  INTO v_items
  FROM public.order_items
  WHERE order_id = v_order.id;

  RETURN jsonb_build_object(
    'order_number', v_order.order_number,
    'customer_name', v_order.customer_name,
    'delivery_zone', v_order.delivery_zone,
    'delivery_town', v_order.delivery_town,
    'delivery_address', v_order.delivery_address,
    'subtotal', v_order.subtotal,
    'delivery_fee', v_order.delivery_fee,
    'total_amount', v_order.total_amount,
    'payment_reference', v_order.payment_reference,
    'status', v_order.status,
    'admin_notes', v_order.admin_notes,
    'created_at', v_order.created_at,
    'updated_at', v_order.updated_at,
    'items', v_items
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_order(text, text) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- SECURE RPC: ADMIN UPDATE ORDER STATUS (auto-restocks on cancel)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text,
  p_admin_notes text DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item record;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: store manager access required.';
  END IF;

  IF p_new_status NOT IN ('awaiting_verification', 'payment_confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid order status.';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  -- Restore stock when cancelling an order that previously deducted stock
  IF p_new_status = 'cancelled' AND v_order.stock_deducted = true THEN
    FOR v_item IN
      SELECT product_id, quantity FROM public.order_items WHERE order_id = p_order_id AND product_id IS NOT NULL
    LOOP
      UPDATE public.products
      SET stock_quantity = stock_quantity + v_item.quantity
      WHERE id = v_item.product_id;
    END LOOP;
    UPDATE public.orders SET stock_deducted = false WHERE id = p_order_id;
  END IF;

  -- Re-deduct stock if restoring a cancelled order back to active
  IF p_new_status <> 'cancelled' AND v_order.stock_deducted = false THEN
    FOR v_item IN
      SELECT product_id, product_name, quantity FROM public.order_items WHERE order_id = p_order_id AND product_id IS NOT NULL
    LOOP
      UPDATE public.products
      SET stock_quantity = stock_quantity - v_item.quantity
      WHERE id = v_item.product_id AND stock_quantity >= v_item.quantity;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'Not enough stock remaining to reinstate %.', v_item.product_name;
      END IF;
    END LOOP;
    UPDATE public.orders SET stock_deducted = true WHERE id = p_order_id;
  END IF;

  UPDATE public.orders
  SET status = p_new_status,
      admin_notes = coalesce(p_admin_notes, admin_notes),
      updated_at = now()
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN v_order;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, text, text) TO authenticated;

-- -----------------------------------------------------------------------------
-- STORAGE BUCKET: product-images (public read, admin write)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND public.is_admin());
