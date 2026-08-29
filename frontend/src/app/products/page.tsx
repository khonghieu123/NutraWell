'use client';

import { useMemo, useState, Suspense } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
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
import { useAuthStore } from '@/store/auth-store';
import { fetchAllProducts, fetchCategories, fetchPriceRange } from '@/lib/product-api';
import { isUserLoggedIn } from '@/lib/auth-api';
import type { FilterOptions } from '@/types/filter';
import type { Product } from '@/types/product';

function ProductsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKeyword = searchParams.get('search')?.toLowerCase() || '';
  const { isAuthenticated: _isAuthenticated } = useAuthStore();
  const {
    selectedCategories,
    inStock,
    priceRange: activePriceRange,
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

    // Search Keyword filter
    if (searchKeyword) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchKeyword) ||
        (p.description && p.description.toLowerCase().includes(searchKeyword)) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(searchKeyword))
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((p) => p.categoryId != null && selectedCategories.includes(p.categoryId));
    }

    // In stock filter
    if (inStock) {
      filtered = filtered.filter((p) => p.stock > 0);
    }

    // Price range filter
    if (activePriceRange && (activePriceRange[0] !== 0 || activePriceRange[1] !== 10000000)) {
      filtered = filtered.filter((p) => {
        return p.price >= activePriceRange[0] && p.price <= activePriceRange[1];
      });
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
  }, [products, selectedCategories, inStock, activePriceRange, sortBy, searchKeyword]);

  // Pagination
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalProducts);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handleAddToCart = (product: Product) => {
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    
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

  const handleBuyNow = (product: Product) => {
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent('/checkout')}`);
      return;
    }
    
    addItem({
      id: String(product.id),
      productId: String(product.id),
      name: product.name,
      price: product.price,
      image: product.thumbnailUrl || '',
      quantity: 1,
    });
    router.push('/checkout');
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50/50">

        {/* Hero Banner Section */}
        <div className="relative bg-emerald-900 overflow-hidden">
          {/* Background Elements */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay"></div>
            <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-teal-500/30 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-emerald-500/20 rounded-full blur-[100px] pointer-events-none"></div>
          </div>

          <div className="container mx-auto px-4 py-16 md:py-24 relative z-10 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-4xl text-white space-y-6"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight drop-shadow-sm">
                Giải Pháp Y Tế <span className="text-emerald-300 drop-shadow-md">Thông Minh & Chuyên Sâu</span>
              </h1>
              <p className="text-lg md:text-xl text-emerald-100/90 leading-relaxed max-w-3xl mx-auto">
                Khám phá hệ sinh thái sản phẩm y khoa và thực phẩm chức năng cao cấp. Được phân loại khoa học và kiểm định nghiêm ngặt để bảo vệ sức khỏe toàn diện cho gia đình bạn.
              </p>
            </motion.div>
          </div>

          {/* Decorative Divider */}
          <div className="absolute bottom-0 w-full">
            <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto text-slate-50/50">
              <path d="M0,80 L1440,80 L1440,40 C1440,40 1080,0 720,0 C360,0 0,40 0,40 L0,80 Z" fill="currentColor"/>
            </svg>
          </div>
        </div>

        {/* Main Content */}
        <section className="container mx-auto px-4 py-8">
          {searchKeyword && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Kết quả tìm kiếm cho: <span className="text-emerald-600">"{searchParams.get('search')}"</span>
              </h2>
              <p className="text-sm text-slate-500 mt-1">Tìm thấy {filteredProducts.length} sản phẩm</p>
            </div>
          )}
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
                  onBuyNow={handleBuyNow}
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

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <MainLayout>
        <div className="min-h-screen bg-transparent flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-emerald-700 font-medium">Đang tải danh sách sản phẩm...</p>
          </div>
        </div>
      </MainLayout>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}
