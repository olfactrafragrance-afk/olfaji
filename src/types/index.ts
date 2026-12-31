export type ProductCategory =
  | 'designer_perfume'
  | 'perfume_oil'
  | 'custom_blend'
  | 'gift_set';

export type DeliveryZone =
  | 'chuka_university'
  | 'chuka_town'
  | 'outside_chuka';

export type OrderStatus =
  | 'awaiting_verification'
  | 'payment_confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type BlendRequestStatus =
  | 'new'
  | 'consulting'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type ScentRequestStatus =
  | 'pending'
  | 'considering'
  | 'added'
  | 'declined';

export type MpesaMode = 'unconfigured' | 'till' | 'paybill' | 'send_money';

export interface StoreSettings {
  id: number;
  brand_name: string;
  owner_name: string;
  location: string;
  contact_email: string;
  tiktok_username: string;
  whatsapp_number: string;
  outside_chuka_fee: number;
  chuka_delivery_note: string;
  outside_chuka_note: string;
  mpesa_mode: MpesaMode;
  mpesa_number: string;
  mpesa_account_name: string;
  payment_instructions: string;
  announcement_text: string;
  store_open: boolean;
  updated_at?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  size_label: string;
  scent_family: string;
  top_notes: string;
  middle_notes: string;
  base_notes: string;
  description: string;
  price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url: string;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_name: string;
  product_size: string;
  product_category?: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_zone: DeliveryZone;
  delivery_town: string;
  delivery_address: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  payment_reference: string;
  payer_phone: string;
  status: OrderStatus;
  stock_deducted: boolean;
  customer_notes: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface TrackedOrder {
  order_number: string;
  customer_name: string;
  delivery_zone: DeliveryZone;
  delivery_town: string;
  delivery_address: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_reference: string;
  status: OrderStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface BlendRequest {
  id: string;
  request_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_zone: DeliveryZone;
  base_option: string;
  addition_option: string;
  selected_designer_product: string;
  selected_oil_product: string;
  scent_profile: string;
  intensity: string;
  preferred_size: string;
  needs_assistance: boolean;
  notes: string;
  status: BlendRequestStatus;
  quoted_price: number | null;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ScentRequest {
  id: string;
  customer_name: string;
  customer_contact: string;
  scent_name: string;
  brand_name: string;
  category: ProductCategory;
  notes: string;
  status: ScentRequestStatus;
  admin_notes: string;
  created_at: string;
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  customer_location: string;
  rating: number;
  comment: string;
  product_id: string | null;
  product_name: string;
  is_approved: boolean;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
