'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ShoppingCart } from 'lucide-react';
import { FilterSidebar } from '@/components/products/filter/filter-sidebar';
import { FilterDrawer } from '@/components/products/filter/filter-drawer';
import { ProductsToolbar } from '@/components/products/toolbar/products-toolbar';
import { ProductGrid } from '@/components/products/product-grid';
import { ProductGridSkeleton } from '@/components/products/product-card-skeleton';
import { EmptyState } from '@/components/products/empty-state';
import { useProductFilters } from '@/hooks/use-product-filters';
import { MainLayout } from '@/components/layout';
import { useCartStore } from '@/store/cart-store';
import { fetchAllProducts, fetchCategories, fetchPriceRange } from '@/lib/product-api';
import type { FilterOptions } from '@/types/filter';
import type { Product } from '@/types/product';

export default function ProductsPage() {
  const {
    selectedCategories,
    inStock,
    sortBy,
    currentPage,
    itemsPerPage,
    clearFilters,
    hasActiveFilters,
  } = useProductFilters();

  const { addItem } = useCartStore();
  const [toastProduct, setToastProduct] = useState<string | null>(null);

  // Fetch all products from API
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchAllProducts,
  });

  // Fetch categories from API
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  // Fetch price range from API
  const { data: priceRange } = useQuery({
    queryKey: ['priceRange'],
    queryFn: fetchPriceRange,
  });

  // Build filter options from API data
  const filterOptions: FilterOptions = useMemo(() => ({
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      count: c.productCount,
    })),
    priceRange: {
      min: priceRange?.min ?? 0,
      max: priceRange?.max ?? 10000000,
    },
  }), [categories, priceRange]);

  // Filter and sort products client-side
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((p) => p.categoryId != null && selectedCategories.includes(p.categoryId));
    }

    // In stock filter
    if (inStock) {
      filtered = filtered.filter((p) => p.stock > 0);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'name_asc':
          return a.name.localeCompare(b.name, 'vi');
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [products, selectedCategories, inStock, sortBy]);

  // Pagination
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalProducts);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handleAddToCart = (product: Product) => {
    addItem({
      id: String(product.id),
      productId: String(product.id),
      name: product.name,
      price: product.price,
      image: product.thumbnailUrl || '',
      quantity: 1,
    });
    setToastProduct(product.name);
    setTimeout(() => setToastProduct(null), 2500);
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-transparent">

        {/* Main Content */}
        <section className="container mx-auto px-4 py-8">
          <div className="flex gap-8">
            {/* Desktop Filter Sidebar */}
            <FilterSidebar filterOptions={filterOptions} />

            {/* Main Content Area */}
            <div className="flex-1 space-y-6">
              {/* Toolbar */}
              <ProductsToolbar
                totalProducts={totalProducts}
                currentStart={totalProducts > 0 ? startIndex + 1 : 0}
                currentEnd={endIndex}
                totalPages={totalPages}
              />

              {/* Products Grid or Loading/Empty State */}
              {productsLoading ? (
                <ProductGridSkeleton count={itemsPerPage} />
              ) : paginatedProducts.length > 0 ? (
                <ProductGrid
                  products={paginatedProducts}
                  onAddToCart={handleAddToCart}
                />
              ) : (
                <EmptyState
                  onClearFilters={clearFilters}
                  hasFilters={hasActiveFilters}
                />
              )}

              {/* Bottom Pagination */}
              {!productsLoading && paginatedProducts.length > 0 && totalPages > 1 && (
                <div className="flex justify-center pt-8">
                  <div className="inline-block">
                    <ProductsToolbar
                      totalProducts={totalProducts}
                      currentStart={startIndex + 1}
                      currentEnd={endIndex}
                      totalPages={totalPages}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Filter Drawer */}
        <FilterDrawer filterOptions={filterOptions} />
      </div>

      {/* Add to Cart Toast */}
      <AnimatePresence>
        {toastProduct && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] border border-green-100">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0"
              >
                <CheckCircle className="w-5 h-5 text-green-600" />
              </motion.div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Đã thêm vào giỏ hàng!</p>
                <p className="text-xs text-gray-500 max-w-[200px] truncate">{toastProduct}</p>
              </div>
              <ShoppingCart className="w-5 h-5 text-primary ml-2" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
}
