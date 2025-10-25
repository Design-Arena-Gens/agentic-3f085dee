import { useEffect, useState } from 'react';
import { api } from '../api';
import { Cake, Order, User, Testimonial, AdminStats } from '../types';
import { Package, Users, DollarSign, ShoppingBag, Plus, Edit, Trash2, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'cakes' | 'orders' | 'customers' | 'testimonials'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCakeForm, setShowCakeForm] = useState(false);
  const [editingCake, setEditingCake] = useState<Cake | null>(null);
  const [cakeForm, setCakeForm] = useState({
    name: '',
    description: '',
    flavor: '',
    occasion: '',
    price: 0,
    image_url: '',
    additional_images: [] as string[],
    available_sizes: ['6 inch', '8 inch', '10 inch'],
    frosting_options: ['Buttercream', 'Cream Cheese', 'Whipped Cream'],
    dietary_restrictions: ['none'],
    in_stock: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, cakesData, ordersData, customersData, testimonialsData] = await Promise.all([
        api.getAdminStats(),
        api.getCakes(),
        api.getOrders(),
        api.getAllUsers(),
        api.getTestimonials(),
      ]);
      setStats(statsData);
      setCakes(cakesData);
      setOrders(ordersData);
      setCustomers(customersData);
      setTestimonials(testimonialsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCake = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCake(cakeForm);
      setShowCakeForm(false);
      resetCakeForm();
      loadData();
    } catch (error) {
      console.error('Error creating cake:', error);
      alert('Failed to create cake');
    }
  };

  const handleUpdateCake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCake) return;
    try {
      await api.updateCake(editingCake.id, cakeForm);
      setEditingCake(null);
      resetCakeForm();
      loadData();
    } catch (error) {
      console.error('Error updating cake:', error);
      alert('Failed to update cake');
    }
  };

  const handleDeleteCake = async (id: string) => {
    if (!confirm('Are you sure you want to delete this cake?')) return;
    try {
      await api.deleteCake(id);
      loadData();
    } catch (error) {
      console.error('Error deleting cake:', error);
      alert('Failed to delete cake');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status);
      loadData();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    }
  };

  const resetCakeForm = () => {
    setCakeForm({
      name: '',
      description: '',
      flavor: '',
      occasion: '',
      price: 0,
      image_url: '',
      additional_images: [],
      available_sizes: ['6 inch', '8 inch', '10 inch'],
      frosting_options: ['Buttercream', 'Cream Cheese', 'Whipped Cream'],
      dietary_restrictions: ['none'],
      in_stock: true,
    });
  };

  const startEditCake = (cake: Cake) => {
    setEditingCake(cake);
    setCakeForm({
      name: cake.name,
      description: cake.description,
      flavor: cake.flavor,
      occasion: cake.occasion,
      price: cake.price,
      image_url: cake.image_url,
      additional_images: cake.additional_images,
      available_sizes: cake.available_sizes,
      frosting_options: cake.frosting_options,
      dietary_restrictions: cake.dietary_restrictions,
      in_stock: cake.in_stock,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
      </div>
    );
  }

  const orderStatusData = stats?.orders_by_status ? Object.entries(stats.orders_by_status).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  })) : [];

  const COLORS = ['#F8BBD0', '#E1BEE7', '#BBDEFB', '#C5E1A5', '#FFE082'];

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

      <div className="flex space-x-2 mb-8 overflow-x-auto">
        {['overview', 'cakes', 'orders', 'customers', 'testimonials'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'bg-pink-400 text-white'
                : 'bg-white text-gray-700 hover:bg-pink-50'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stats && (
        <div>
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">${stats.total_revenue.toFixed(2)}</p>
              <p className="text-gray-600">Total Revenue</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <Package className="w-8 h-8 text-blue-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.total_orders}</p>
              <p className="text-gray-600">Total Orders</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.total_customers}</p>
              <p className="text-gray-600">Customers</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <ShoppingBag className="w-8 h-8 text-pink-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.total_products}</p>
              <p className="text-gray-600">Products</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Orders by Status</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={orderStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#F8BBD0" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Order Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cakes' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Manage Cakes</h2>
            <button
              onClick={() => {
                setShowCakeForm(true);
                setEditingCake(null);
                resetCakeForm();
              }}
              className="flex items-center px-4 py-2 bg-pink-400 text-white rounded-lg hover:bg-pink-500 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Cake
            </button>
          </div>

          {(showCakeForm || editingCake) && (
            <form onSubmit={editingCake ? handleUpdateCake : handleCreateCake} className="bg-white rounded-xl p-6 shadow-lg mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editingCake ? 'Edit Cake' : 'Add New Cake'}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={cakeForm.name}
                    onChange={(e) => setCakeForm({ ...cakeForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={cakeForm.price}
                    onChange={(e) => setCakeForm({ ...cakeForm, price: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Flavor</label>
                  <input
                    type="text"
                    required
                    value={cakeForm.flavor}
                    onChange={(e) => setCakeForm({ ...cakeForm, flavor: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Occasion</label>
                  <input
                    type="text"
                    required
                    value={cakeForm.occasion}
                    onChange={(e) => setCakeForm({ ...cakeForm, occasion: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    required
                    value={cakeForm.description}
                    onChange={(e) => setCakeForm({ ...cakeForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="url"
                    required
                    value={cakeForm.image_url}
                    onChange={(e) => setCakeForm({ ...cakeForm, image_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={cakeForm.in_stock}
                      onChange={(e) => setCakeForm({ ...cakeForm, in_stock: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium text-gray-700">In Stock</span>
                  </label>
                </div>
              </div>
              <div className="flex space-x-4 mt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-pink-400 text-white rounded-lg hover:bg-pink-500 transition-colors"
                >
                  {editingCake ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCakeForm(false);
                    setEditingCake(null);
                    resetCakeForm();
                  }}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cakes.map((cake) => (
              <div key={cake.id} className="bg-white rounded-xl overflow-hidden shadow-lg">
                <img src={cake.image_url} alt={cake.name} className="w-full h-48 object-cover" />
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{cake.name}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{cake.description}</p>
                  <p className="text-2xl font-bold text-pink-400 mb-4">${cake.price.toFixed(2)}</p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => startEditCake(cake)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCake(cake.id)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Orders</h2>
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-lg font-bold text-gray-800">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Items: {order.items.length}</p>
                    <p className="text-sm font-medium text-gray-700">Total: ${order.total.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      {order.shipping_address.street}, {order.shipping_address.city}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Management</h2>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-pink-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {customer.first_name} {customer.last_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{customer.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        customer.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {customer.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'testimonials' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Testimonials</h2>
          <div className="space-y-4">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <div className="flex mr-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < testimonial.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="font-semibold text-gray-800">{testimonial.user_name}</span>
                      {testimonial.featured && (
                        <span className="ml-2 px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-full">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700">{testimonial.comment}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {new Date(testimonial.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
