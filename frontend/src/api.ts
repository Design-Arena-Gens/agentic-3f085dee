import { User, AuthResponse, Cake, Review, Address, Order, Testimonial, AdminStats, CartItem } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw new Error(error.detail || 'An error occurred');
    }

    return response.json();
  }

  async register(email: string, password: string, firstName: string, lastName: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      }),
    });
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/auth/me');
  }

  async getCakes(filters?: {
    flavor?: string;
    occasion?: string;
    min_price?: number;
    max_price?: number;
    dietary?: string;
    sort_by?: string;
  }): Promise<Cake[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    const query = params.toString();
    return this.request<Cake[]>(`/api/cakes${query ? `?${query}` : ''}`);
  }

  async getCake(id: string): Promise<Cake> {
    return this.request<Cake>(`/api/cakes/${id}`);
  }

  async createCake(cake: Omit<Cake, 'id' | 'created_at'>): Promise<Cake> {
    return this.request<Cake>('/api/cakes', {
      method: 'POST',
      body: JSON.stringify(cake),
    });
  }

  async updateCake(id: string, cake: Partial<Omit<Cake, 'id' | 'created_at'>>): Promise<Cake> {
    return this.request<Cake>(`/api/cakes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cake),
    });
  }

  async deleteCake(id: string): Promise<void> {
    return this.request<void>(`/api/cakes/${id}`, {
      method: 'DELETE',
    });
  }

  async getCakeReviews(cakeId: string): Promise<Review[]> {
    return this.request<Review[]>(`/api/cakes/${cakeId}/reviews`);
  }

  async createReview(cakeId: string, rating: number, comment: string): Promise<Review> {
    return this.request<Review>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ cake_id: cakeId, rating, comment }),
    });
  }

  async getAddresses(): Promise<Address[]> {
    return this.request<Address[]>('/api/addresses');
  }

  async createAddress(address: Omit<Address, 'id' | 'user_id'>): Promise<Address> {
    return this.request<Address>('/api/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  }

  async updateAddress(id: string, address: Omit<Address, 'id' | 'user_id'>): Promise<Address> {
    return this.request<Address>(`/api/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(address),
    });
  }

  async deleteAddress(id: string): Promise<void> {
    return this.request<void>(`/api/addresses/${id}`, {
      method: 'DELETE',
    });
  }

  async createOrder(items: CartItem[], shippingAddressId: string, shippingOption: string): Promise<Order> {
    return this.request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items,
        shipping_address_id: shippingAddressId,
        shipping_option: shippingOption,
      }),
    });
  }

  async getOrders(): Promise<Order[]> {
    return this.request<Order[]>('/api/orders');
  }

  async getOrder(id: string): Promise<Order> {
    return this.request<Order>(`/api/orders/${id}`);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    return this.request<Order>(`/api/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async getTestimonials(featuredOnly: boolean = false): Promise<Testimonial[]> {
    return this.request<Testimonial[]>(`/api/testimonials${featuredOnly ? '?featured_only=true' : ''}`);
  }

  async createTestimonial(testimonial: Omit<Testimonial, 'id' | 'created_at'>): Promise<Testimonial> {
    return this.request<Testimonial>('/api/testimonials', {
      method: 'POST',
      body: JSON.stringify(testimonial),
    });
  }

  async updateTestimonial(id: string, testimonial: Omit<Testimonial, 'id' | 'created_at'>): Promise<Testimonial> {
    return this.request<Testimonial>(`/api/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(testimonial),
    });
  }

  async deleteTestimonial(id: string): Promise<void> {
    return this.request<void>(`/api/testimonials/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminStats(): Promise<AdminStats> {
    return this.request<AdminStats>('/api/admin/stats');
  }

  async getAllUsers(): Promise<User[]> {
    return this.request<User[]>('/api/admin/users');
  }
}

export const api = new ApiClient();
