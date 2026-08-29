'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Search, Filter, ChevronDown, ShoppingCart, CheckCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { OrderCard } from '@/components/orders/order-card';
import { AIRatingModal } from '@/components/orders/ai-rating-modal';
import { useCartStore } from '@/store/cart-store';
import { type Order } from '@/store/order-store';
import { MainLayout } from '@/components/layout';
import Link from 'next/link';
import { useEffect } from 'react';
import { getMyOrdersApi } from '@/lib/order-api';
import { isUserLoggedIn } from '@/lib/auth-api';

type FilterStatus = 'all' | Order['status'];

export default function OrderHistoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [reorderSuccess, setReorderSuccess] = useState<string | null>(null);

  const { addItem } = useCartStore();
  
  const [apiOrders, setApiOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      if (!isUserLoggedIn()) {
        setIsLoading(false);
        return;
      }
      try {
        const data = await getMyOrdersApi();
        const mappedOrders: Order[] = data.map((dto) => {
          let status: Order['status'] = 'ordered';
          if (dto.status === 'PROCESSING') status = 'processing';
          if (dto.status === 'SHIPPED') status = 'shipped';
          if (dto.status === 'DELIVERED') status = 'delivered';

          return {
            id: dto.id.toString(),
            orderNumber: `#DH-${dto.id}`,
            date: new Date(dto.createdAt).toLocaleString('vi-VN'),
            total: dto.totalAmount,
            status: status,
            items: dto.items.map(item => ({
              id: item.productId.toString(),
              name: item.productName,
              price: item.price,
              quantity: item.quantity,
              image: item.productImage || 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&h=400&fit=crop'
            })),
            timeline: [
              {
                status: 'ordered',
                date: new Date(dto.createdAt).toLocaleString('vi-VN'),
                description: 'Đơn hàng đã được ghi nhận',
              }
            ],
            shippingAddress: dto.shippingAddress || '',
            customerName: dto.customerName || '',
            customerPhone: dto.phone || '',
            customerEmail: '',
            paymentMethod: 'Thanh toán tiền mặt' // Default
          };
        });
        setApiOrders(mappedOrders);
      } catch (err) {
        console.error('Lỗi khi tải đơn hàng:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const orders = apiOrders;

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesFilter = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      addItem({
        id: `reorder-${item.id}-${Date.now()}`,
        productId: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
      });
    });
    setReorderSuccess(order.id);
    setTimeout(() => setReorderSuccess(null), 3000);
  };

  const handleRate = (order: Order) => {
    setSelectedOrder(order);
    setShowRatingModal(true);
  };

  const filterOptions: { value: FilterStatus; label: string }[] = [
    { value: 'all', label: 'Tất Cả' },
    { value: 'ordered', label: 'Đã Đặt' },
    { value: 'processing', label: 'Đang Xử Lý' },
    { value: 'shipped', label: 'Đang Giao' },
    { value: 'delivered', label: 'Đã Giao' },
  ];

  return (
    <MainLayout hideHeader>
      <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #cffafe 50%, #a7f3d0 100%)', backgroundAttachment: 'fixed' }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-emerald-100/50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0 mr-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-200">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <span className="hidden sm:block text-2xl font-bold tracking-tight">
                  <span className="text-emerald-700">Nutra</span><span className="text-teal-600">Well</span>
                </span>
              </Link>
              <div className="h-10 w-px bg-gray-200 hidden sm:block mx-2"></div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Đơn Hàng Của Tôi</h1>
                <p className="text-gray-500">
                  {orders.length === 0
                    ? 'Chưa có đơn hàng nào'
                    : `${orders.length} đơn hàng`}
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          {orders.length > 0 && (
            <div className="flex gap-3">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm đơn hàng, tên sản phẩm..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              {/* Filter dropdown */}
              <div className="relative">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl flex items-center gap-2 hover:border-gray-300 transition-colors bg-white"
                >
                  <Filter className="w-5 h-5 text-gray-500" />
                  <span className="hidden sm:inline text-gray-700">
                    {filterOptions.find((f) => f.value === filterStatus)?.label}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </motion.button>

                <AnimatePresence>
                  {showFilterDropdown && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-10"
                        onClick={() => setShowFilterDropdown(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border z-20 overflow-hidden"
                      >
                        {filterOptions.map((option, index) => (
                          <motion.button
                            key={option.value}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => {
                              setFilterStatus(option.value);
                              setShowFilterDropdown(false);
                            }}
                            className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center justify-between ${
                              filterStatus === option.value
                                ? 'bg-primary/5 text-primary'
                                : 'text-gray-700'
                            }`}
                          >
                            {option.label}
                            {filterStatus === option.value && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </motion.div>
                            )}
                          </motion.button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Orders list */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="text-center py-20 flex flex-col items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mb-4"
                />
                <p className="text-gray-500">Đang tải danh sách đơn hàng...</p>
              </div>
            ) : orders.length === 0 ? (
              /* Empty state when NO orders at all */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <motion.div
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/10 to-emerald-100 flex items-center justify-center mx-auto mb-6"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <ShoppingBag className="w-12 h-12 text-primary/60" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Chưa có đơn hàng nào
                </h3>
                <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                  Bạn chưa đặt đơn hàng nào. Hãy khám phá các sản phẩm chất lượng của chúng tôi!
                </p>
                <Link href="/products">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-primary text-white rounded-xl font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-shadow inline-flex items-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Đi Mua Sắm
                  </motion.button>
                </Link>
              </motion.div>
            ) : filteredOrders.length > 0 ? (
              filteredOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  layout
                >
                  <OrderCard
                    order={order}
                    onReorder={handleReorder}
                    onRate={handleRate}
                  />

                  {/* Reorder success toast */}
                  <AnimatePresence>
                    {reorderSuccess === order.id && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        className="mt-2 p-4 bg-green-50 border-2 border-green-200 rounded-xl flex items-center gap-3"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', delay: 0.1 }}
                        >
                          <ShoppingCart className="w-5 h-5 text-green-600" />
                        </motion.div>
                        <p className="text-green-700 font-medium">
                          Đã thêm sản phẩm vào giỏ hàng!
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            ) : (
              /* No results after filtering/searching */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <motion.div
                  className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Package className="w-10 h-10 text-gray-400" />
                </motion.div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Không tìm thấy đơn hàng
                </h3>
                <p className="text-gray-500">
                  {searchQuery
                    ? 'Thử tìm kiếm với từ khóa khác'
                    : 'Không có đơn hàng nào với trạng thái này'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* AI Rating Modal */}
      <AIRatingModal
        isOpen={showRatingModal}
        onClose={() => {
          setShowRatingModal(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
      />
    </div>
    </MainLayout>
  );
}
