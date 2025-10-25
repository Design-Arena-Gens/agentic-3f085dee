import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Order, Address, Cake } from '../types';
import { Package, MapPin, User } from 'lucide-react';

export default function AccountPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersData, addressesData, cakesData] = await Promise.all([
        api.getOrders(),
        api.getAddresses(),
        api.getCakes(),
      ]);
      setOrders(ordersData);
      setAddresses(addressesData);
      setCakes(cakesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCakeDetails = (cakeId: string) => {
    return cakes.find(c => c.id === cakeId);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">My Account</h1>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <nav className="bg-white rounded-xl shadow-lg p-4 space-y-2" aria-label="Account navigation">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'orders'
                  ? 'bg-pink-400 text-white'
                  : 'text-gray-700 hover:bg-pink-50'
              }`}
            >
              <Package className="w-5 h-5 mr-3" />
              Orders
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'addresses'
                  ? 'bg-pink-400 text-white'
                  : 'text-gray-700 hover:bg-pink-50'
              }`}
            >
              <MapPin className="w-5 h-5 mr-3" />
              Addresses
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'profile'
                  ? 'bg-pink-400 text-white'
                  : 'text-gray-700 hover:bg-pink-50'
              }`}
            >
              <User className="w-5 h-5 mr-3" />
              Profile
            </button>
          </nav>
        </aside>

        <div className="lg:col-span-3">
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order History</h2>
              {orders.length === 0 ? (
                <div className="bg-white rounded-xl p-8 shadow-lg text-center">
                  <p className="text-gray-600">No orders yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-white rounded-xl p-6 shadow-lg">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Order #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>

                      <div className="space-y-3 mb-4">
                        {order.items.map((item, index) => {
                          const cake = getCakeDetails(item.cake_id);
                          if (!cake) return null;
                          return (
                            <div key={index} className="flex items-center space-x-4">
                              <img
                                src={cake.image_url}
                                alt={cake.name}
                                className="w-16 h-16 object-cover rounded-lg"
                              />
                              <div className="flex-1">
                                <p className="font-medium text-gray-800">{cake.name}</p>
                                <p className="text-sm text-gray-600">
                                  {item.size} | {item.frosting} | Qty: {item.quantity}
                                </p>
                              </div>
                              <p className="font-bold text-gray-800">${(cake.price * item.quantity).toFixed(2)}</p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t pt-4 flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-600">
                            Shipping to: {order.shipping_address.street}, {order.shipping_address.city}
                          </p>
                          {order.estimated_delivery && (
                            <p className="text-sm text-gray-600">
                              Estimated delivery: {order.estimated_delivery}
                            </p>
                          )}
                        </div>
                        <p className="text-xl font-bold text-gray-800">
                          Total: ${order.total.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Saved Addresses</h2>
              {addresses.length === 0 ? (
                <div className="bg-white rounded-xl p-8 shadow-lg text-center">
                  <p className="text-gray-600">No saved addresses.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {addresses.map((address) => (
                    <div key={address.id} className="bg-white rounded-xl p-6 shadow-lg">
                      <div className="flex justify-between items-start mb-2">
                        <MapPin className="w-5 h-5 text-pink-400" />
                        {address.is_default && (
                          <span className="px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-full">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-gray-800">{address.street}</p>
                      <p className="text-gray-600">
                        {address.city}, {address.state} {address.zip_code}
                      </p>
                      <p className="text-gray-600">{address.country}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Information</h2>
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    <p className="text-lg text-gray-800">{user?.first_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    <p className="text-lg text-gray-800">{user?.last_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <p className="text-lg text-gray-800">{user?.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Type
                    </label>
                    <p className="text-lg text-gray-800 capitalize">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
