import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Cake } from '../types';

export default function CatalogPage() {
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    flavor: '',
    occasion: '',
    min_price: '',
    max_price: '',
    dietary: '',
    sort_by: ''
  });

  useEffect(() => {
    loadCakes();
  }, [filters]);

  const loadCakes = async () => {
    setLoading(true);
    try {
      const data = await api.getCakes({
        flavor: filters.flavor || undefined,
        occasion: filters.occasion || undefined,
        min_price: filters.min_price ? parseFloat(filters.min_price) : undefined,
        max_price: filters.max_price ? parseFloat(filters.max_price) : undefined,
        dietary: filters.dietary || undefined,
        sort_by: filters.sort_by || undefined,
      });
      setCakes(data);
    } catch (error) {
      console.error('Error loading cakes:', error);
    } finally {
      setLoading(false);
    }
  };

  const flavors = ['Vanilla', 'Chocolate', 'Red Velvet', 'Lemon', 'Strawberry', 'Carrot', 'Coffee', 'Coconut'];
  const occasions = ['Birthday', 'Wedding', 'Summer Party', 'Dinner Party', 'Kids Birthday', 'Any'];
  const dietaryOptions = ['gluten_free', 'vegan', 'sugar_free', 'nut_free'];

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Our Cake Collection</h1>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1" aria-label="Filters">
          <div className="bg-white rounded-xl p-6 shadow-lg sticky top-24">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Filters</h2>

            <div className="space-y-6">
              <div>
                <label htmlFor="flavor" className="block text-sm font-medium text-gray-700 mb-2">
                  Flavor
                </label>
                <select
                  id="flavor"
                  value={filters.flavor}
                  onChange={(e) => setFilters({ ...filters, flavor: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                >
                  <option value="">All Flavors</option>
                  {flavors.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="occasion" className="block text-sm font-medium text-gray-700 mb-2">
                  Occasion
                </label>
                <select
                  id="occasion"
                  value={filters.occasion}
                  onChange={(e) => setFilters({ ...filters, occasion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                >
                  <option value="">All Occasions</option>
                  {occasions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="dietary" className="block text-sm font-medium text-gray-700 mb-2">
                  Dietary Restrictions
                </label>
                <select
                  id="dietary"
                  value={filters.dietary}
                  onChange={(e) => setFilters({ ...filters, dietary: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                >
                  <option value="">No Restrictions</option>
                  {dietaryOptions.map(d => (
                    <option key={d} value={d}>{d.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.min_price}
                    onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                    className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                    aria-label="Minimum price"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.max_price}
                    onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                    className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                    aria-label="Maximum price"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  id="sort"
                  value={filters.sort_by}
                  onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent"
                >
                  <option value="">Default</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name">Name</option>
                </select>
              </div>

              <button
                onClick={() => setFilters({ flavor: '', occasion: '', min_price: '', max_price: '', dietary: '', sort_by: '' })}
                className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400"></div>
            </div>
          ) : cakes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-600">No cakes found matching your filters.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cakes.map((cake) => (
                <Link
                  key={cake.id}
                  to={`/cake/${cake.id}`}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:scale-105"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={cake.image_url}
                      alt={cake.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{cake.name}</h3>
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">{cake.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-pink-400">${cake.price.toFixed(2)}</span>
                      <span className="text-sm text-gray-500">{cake.flavor}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
