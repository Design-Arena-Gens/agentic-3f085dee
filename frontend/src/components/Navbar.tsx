import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { getCartItemCount } = useCart();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50" role="navigation" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-pink-400 hover:text-pink-500 transition-colors" aria-label="Sweet Dreams Cake Shop Home">
            Sweet Dreams
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/catalog" className="text-gray-700 hover:text-pink-400 transition-colors font-medium" aria-label="Browse cake catalog">
              Catalog
            </Link>

            {user && (
              <Link to="/account" className="text-gray-700 hover:text-pink-400 transition-colors font-medium" aria-label="My account">
                Account
              </Link>
            )}

            {isAdmin && (
              <Link to="/admin" className="flex items-center text-gray-700 hover:text-pink-400 transition-colors font-medium" aria-label="Admin dashboard">
                <LayoutDashboard className="w-5 h-5 mr-1" aria-hidden="true" />
                Admin
              </Link>
            )}

            <Link to="/cart" className="relative text-gray-700 hover:text-pink-400 transition-colors" aria-label={`Shopping cart with ${getCartItemCount()} items`}>
              <ShoppingCart className="w-6 h-6" aria-hidden="true" />
              {getCartItemCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" aria-label={`${getCartItemCount()} items in cart`}>
                  {getCartItemCount()}
                </span>
              )}
            </Link>

            {user ? (
              <button
                onClick={logout}
                className="flex items-center text-gray-700 hover:text-pink-400 transition-colors"
                aria-label="Log out"
              >
                <LogOut className="w-5 h-5" aria-hidden="true" />
              </button>
            ) : (
              <Link to="/login" className="flex items-center text-gray-700 hover:text-pink-400 transition-colors" aria-label="Log in">
                <User className="w-5 h-5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
