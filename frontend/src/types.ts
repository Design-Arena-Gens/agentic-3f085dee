export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'customer' | 'admin';
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Cake {
  id: string;
  name: string;
  description: string;
  flavor: string;
  occasion: string;
  price: number;
  image_url: string;
  additional_images: string[];
  available_sizes: string[];
  frosting_options: string[];
  dietary_restrictions: string[];
  in_stock: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  cake_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  is_default: boolean;
}

export interface CartItem {
  cake_id: string;
  quantity: number;
  size: string;
  frosting: string;
  custom_message?: string;
}

export interface Order {
  id: string;
  user_id: string;
  items: CartItem[];
  subtotal: number;
  shipping_cost: number;
  total: number;
  shipping_address: Address;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  estimated_delivery?: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  featured: boolean;
}

export interface AdminStats {
  total_revenue: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  orders_by_status: Record<string, number>;
}
