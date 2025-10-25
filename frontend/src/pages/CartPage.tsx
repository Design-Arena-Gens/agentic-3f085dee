import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Cake } from '../types';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCakes();
  }, []);

  const loadCakes = async () => {
    try {
      const data = await api.getCakes();
      setCakes(data);
    } catch (error) {
      console.error('Error loading cakes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCakeDetails = (cakeId: string) => {
    return cakes.find(c => c.id === cakeId);
  };

  const subtotal = getCartTotal(cakes);
  const shipping = subtotal > 0 ? 10.00 : 0;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h1>
          <p className="text-gray-600 mb-8">Add some delicious cakes to your cart!</p>
          <Link
            to="/catalog"
            className="inline-block px-6 py-3 bg-pink-400 text-white rounded-lg hover:bg-pink-500 transition-colors"
          >
            Browse Cakes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const cake = getCakeDetails(item.cake_id);
            if (!cake) return null;

            return (
              <div key={`${item.cake_id}-${item.size}-${item.frosting}`} className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex gap-4">
                  <img
                    src={cake.image_url}
                    alt={cake.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{cake.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">
                      Size: {item.size} | Frosting: {item.frosting}
                    </p>
                    {item.custom_message && (
                      <p className="text-gray-600 text-sm mb-2">
                        Message: "{item.custom_message}"
                      </p>
                    )}
                    <p className="text-lg font-bold text-pink-400">${cake.price.toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeFromCart(item.cake_id)}
                      className="text-red-500 hover:text-red-600 transition-colors"
                      aria-label="Remove from cart"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.cake_id, item.quantity - 1)}
                        className="p-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.cake_id, item.quantity + 1)}
                        className="p-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-lg sticky top-24">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-xl font-bold text-gray-800">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {user ? (
              <button
                onClick={() => navigate('/checkout')}
                className="w-full px-6 py-4 bg-pink-400 text-white rounded-lg text-lg font-semibold hover:bg-pink-500 transition-all transform hover:scale-105 shadow-lg"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div>
                <p className="text-sm text-gray-600 mb-4 text-center">
                  Please log in to complete your purchase
                </p>
                <Link
                  to="/login"
                  className="block w-full px-6 py-4 bg-pink-400 text-white rounded-lg text-lg font-semibold hover:bg-pink-500 transition-all text-center"
                >
                  Log In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
