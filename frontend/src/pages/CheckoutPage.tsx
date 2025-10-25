import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { api } from '../api';
import { Address, Cake } from '../types';

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [shippingOption, setShippingOption] = useState('standard');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'USA',
    is_default: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cakesData, addressesData] = await Promise.all([
        api.getCakes(),
        api.getAddresses(),
      ]);
      setCakes(cakesData);
      setAddresses(addressesData);
      if (addressesData.length > 0) {
        const defaultAddr = addressesData.find(a => a.is_default) || addressesData[0];
        setSelectedAddressId(defaultAddr.id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const address = await api.createAddress(newAddress);
      setAddresses([...addresses, address]);
      setSelectedAddressId(address.id);
      setShowAddressForm(false);
      setNewAddress({
        street: '',
        city: '',
        state: '',
        zip_code: '',
        country: 'USA',
        is_default: false,
      });
    } catch (error) {
      console.error('Error adding address:', error);
      alert('Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert('Please select a shipping address');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createOrder(cart, selectedAddressId, shippingOption);
      clearCart();
      navigate(`/order-success/${order.id}`);
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
      </div>
    );
  }

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const subtotal = getCartTotal(cakes);
  const shippingCost = shippingOption === 'standard' ? 10.00 : 20.00;
  const total = subtotal + shippingCost;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Shipping Address</h2>
            
            {addresses.length === 0 ? (
              <p className="text-gray-600 mb-4">No saved addresses. Please add one.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      selectedAddressId === address.id
                        ? 'border-pink-400 bg-pink-50'
                        : 'border-gray-200 hover:border-pink-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={address.id}
                      checked={selectedAddressId === address.id}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="mr-3"
                    />
                    <span className="font-medium">{address.street}</span>
                    <br />
                    <span className="text-gray-600">
                      {address.city}, {address.state} {address.zip_code}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAddressForm(!showAddressForm)}
              className="text-pink-400 hover:text-pink-500 font-medium"
            >
              {showAddressForm ? 'Cancel' : '+ Add New Address'}
            </button>

            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                  </label>
                  <input
                    id="street"
                    type="text"
                    required
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      required
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      id="state"
                      type="text"
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <input
                    id="zip"
                    type="text"
                    required
                    value={newAddress.zip_code}
                    onChange={(e) => setNewAddress({ ...newAddress, zip_code: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2 bg-pink-400 text-white rounded-lg hover:bg-pink-500 transition-colors"
                >
                  Save Address
                </button>
              </form>
            )}
          </section>

          <section className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Shipping Options</h2>
            
            <div className="space-y-3">
              <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                shippingOption === 'standard'
                  ? 'border-pink-400 bg-pink-50'
                  : 'border-gray-200 hover:border-pink-200'
              }`}>
                <input
                  type="radio"
                  name="shipping"
                  value="standard"
                  checked={shippingOption === 'standard'}
                  onChange={(e) => setShippingOption(e.target.value)}
                  className="mr-3"
                />
                <span className="font-medium">Standard Shipping</span>
                <span className="float-right font-bold">$10.00</span>
                <br />
                <span className="text-sm text-gray-600 ml-7">Delivery in 5-7 business days</span>
              </label>

              <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                shippingOption === 'express'
                  ? 'border-pink-400 bg-pink-50'
                  : 'border-gray-200 hover:border-pink-200'
              }`}>
                <input
                  type="radio"
                  name="shipping"
                  value="express"
                  checked={shippingOption === 'express'}
                  onChange={(e) => setShippingOption(e.target.value)}
                  className="mr-3"
                />
                <span className="font-medium">Express Shipping</span>
                <span className="float-right font-bold">$20.00</span>
                <br />
                <span className="text-sm text-gray-600 ml-7">Delivery in 2-3 business days</span>
              </label>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Payment</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">
                <strong>Demo Mode:</strong> This is a demonstration checkout. No actual payment will be processed.
              </p>
            </div>
          </section>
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
                <span>${shippingCost.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-xl font-bold text-gray-800">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={submitting || !selectedAddressId}
              className="w-full px-6 py-4 bg-pink-400 text-white rounded-lg text-lg font-semibold hover:bg-pink-500 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {submitting ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
