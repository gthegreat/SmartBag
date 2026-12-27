import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Loader2, Plus, Radio } from 'lucide-react';
import { getProducts } from '../services/productService';
import ProductCard from '../components/customer/ProductCard';
import AddProductModal from '../components/admin/AddProductModal';
import { useAuth } from '../context/AuthContext';

const ProductsPage = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Fetch products using React Query
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['products', { search: searchTerm, category }],
    queryFn: () => getProducts({ search: searchTerm, category }),
    keepPreviousData: true,
  });

  const products = data?.products || [];
  const isAdminOrEmployee = user?.role === 'admin' || user?.role === 'employee';

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Our Products</h1>
          <p className="mt-1 text-gray-500">Find what you're looking for or scan RFID tags</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search products..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 w-full sm:w-64 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="border border-gray-300 rounded-lg py-2 pl-3 pr-8 focus:ring-brand-500 focus:border-brand-500 outline-none text-gray-700 bg-white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Groceries">Groceries</option>
            <option value="Home & Kitchen">Home & Kitchen</option>
            <option value="Fashion & Accessories">Fashion & Accessories</option>
          </select>

          {isAdminOrEmployee && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <Radio className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
              <span>Add Product</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center">
          Failed to load products. Please try again later.
        </div>
      ) : products.length === 0 ? (
        <div className="bg-gray-50 text-gray-600 p-12 rounded-lg text-center border border-gray-200">
          <p className="text-lg">No products found matching your search.</p>
          <button 
            className="mt-4 text-brand-600 font-medium hover:underline"
            onClick={() => { setSearchTerm(''); setCategory(''); }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={() => refetch()}
      />
    </div>
  );
};

export default ProductsPage;
