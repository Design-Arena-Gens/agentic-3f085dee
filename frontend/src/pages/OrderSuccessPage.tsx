import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { api } from '../api';
import { Order, Cake } from '../types';

export default function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const [orderData, cakesData] = await Promise.all([
        api.getOrder(orderId!),
        api.getCakes(),
      ]);
      setOrder(orderData);
      setCakes(cakesData);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCakeDetails = (cakeId: string) => {
    return cakes.find(c => c.id === cakeId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-xl text-gray-600">Order not found.</p>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-20 h-20 text-green-500" />
        </div>

        <h1 className="text-4xl font-bold text-gray-800 mb-4">Order Confirmed!</h1>
        <p className="text-xl text-gray-600 mb-8">
          Thank you for your order. We'll send you a confirmation email shortly.
        </p>

        <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-6 mb-8 text-left">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Order Details</h2>
          
          <div className="space-y-2 mb-4">
            <p className="text-gray-700">
              <strong>Order Number:</strong> #{order.id.slice(0, 8)}
            </p>
            <p className="text-gray-700">
              <strong>Order Date:</strong> {new Date(order.created_at).toLocaleDateString()}
            </p>
            <p className="text-gray-700">
              <strong>Status:</strong> <span className="capitalize">{order.status}</span>
            </p>
            {order.estimated_delivery && (
              <p className="text-gray-700">
                <strong>Estimated Delivery:</strong> {order.estimated_delivery}
              </p>
            )}
          </div>

          <div className="border-t border-gray-200 pt-4 mb-4">
            <h3 className="font-bold text-gray-800 mb-3">Items Ordered</h3>
            <div className="space-y-3">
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
                      {item.custom_message && (
                        <p className="text-sm text-gray-600">Message: "{item.custom_message}"</p>
                      )}
                    </div>
                    <p className="font-bold text-gray-800">${(cake.price * item.quantity).toFixed(2)}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 mb-4">
            <h3 className="font-bold text-gray-800 mb-2">Shipping Address</h3>
            <p className="text-gray-700">{order.shipping_address.street}</p>
            <p className="text-gray-700">
              {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip_code}
            </p>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>${order.shipping_cost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-800">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/account"
            className="px-6 py-3 bg-pink-400 text-white rounded-lg hover:bg-pink-500 transition-colors font-semibold"
          >
            View Order History
          </Link>
          <Link
            to="/catalog"
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
