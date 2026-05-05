'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart-store';
import { MainLayout } from '@/components/layout';
import { CartItem } from '@/components/cart/cart-item';
import { PromoCodeInput } from '@/components/cart/promo-code-input';
import { RecommendationsSlider } from '@/components/cart/recommendations-slider';
import { EmptyCart } from '@/components/cart/empty-cart';
import { formatVND } from '@/lib/utils';

// Mock recommendations data
const recommendedProducts = [
  {
    id: 'rec-1',
    productId: 'prod-1',
    name: 'Whey Protein Isolate Cao Cấp',
    price: 999000,
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&h=400&fit=crop',
  },
  {
    id: 'rec-2',
    productId: 'prod-2',
    name: 'Omega-3 Dầu Cá Viên Nang',
    price: 499000,
    image: 'https://images.unsplash.com/photo-1550572017-4272f0b90040?w=400&h=400&fit=crop',
  },
  {
    id: 'rec-3',
    productId: 'prod-3',
    name: 'Vitamin Tổng Hợp Hàng Ngày',
    price: 399000,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop',
  },
  {
    id: 'rec-4',
    productId: 'prod-4',
    name: 'Collagen Peptides Dạng Bột',
    price: 799000,
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop',
  },
  {
    id: 'rec-5',
    productId: 'prod-5',
    name: 'BCAA Phục Hồi Cơ Bắp',
    price: 599000,
    image: 'https://images.unsplash.com/photo-1614729939124-032d120d6356?w=400&h=400&fit=crop',
  },
  {
    id: 'rec-6',
    productId: 'prod-6',
    name: 'Magie Glycinate Hỗ Trợ Giấc Ngủ',
    price: 459000,
    image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400&h=400&fit=crop',
  },
];

export default function CartPage() {
  const { items, clearCart, getCartSummary, promoCode } = useCartStore();
  const { subtotal, discount, total } = getCartSummary();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MainLayout hideHeader>
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #cffafe 50%, #a7f3d0 100%)', backgroundAttachment: 'fixed' }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-emerald-100/50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/products">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </motion.button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Giỏ Hàng</h1>
              <AnimatePresence mode="wait">
                <motion.p
                  key={itemCount}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="text-sm text-gray-500"
                >
                  {itemCount} sản phẩm
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {items.length > 0 && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearCart}
              className="flex items-center gap-2 text-red-500 hover:text-red-600 font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Xóa Tất Cả
            </motion.button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto pb-32">
        <AnimatePresence mode="wait">
          {items.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <EmptyCart />
            </motion.div>
          ) : (
            <motion.div
              key="cart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Cart Items */}
              <section className="bg-white rounded-xl shadow-sm overflow-hidden mt-6 mx-4">
                <AnimatePresence>
                  {items.map((item) => (
                    <CartItem key={item.id} item={item} />
                  ))}
                </AnimatePresence>
              </section>

              {/* Promo Code */}
              <section className="bg-white rounded-xl shadow-sm p-6 mx-4">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Mã Giảm Giá</h2>
                <PromoCodeInput />
              </section>

              {/* Order Summary */}
              <section className="bg-white rounded-xl shadow-sm p-6 mx-4">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Tóm Tắt Đơn Hàng</h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính</span>
                    <span className="font-medium">{formatVND(subtotal)}</span>
                  </div>

                  <AnimatePresence>
                    {discount > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex justify-between text-green-600"
                      >
                        <span className="flex items-center gap-2">
                          Giảm giá
                          {promoCode && (
                            <span className="text-xs bg-green-100 px-2 py-0.5 rounded-full">
                              {promoCode.code}
                            </span>
                          )}
                        </span>
                        <span className="font-medium">-{formatVND(discount)}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span className="font-medium text-green-600">Miễn phí</span>
                  </div>

                  <motion.div
                    className="border-t pt-3 flex justify-between items-center"
                    layout
                  >
                    <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
                    <span className="text-2xl font-bold text-primary">{formatVND(total)}</span>
                  </motion.div>
                </div>
              </section>

              {/* Recommendations */}
              <section className="px-4">
                <RecommendationsSlider products={recommendedProducts} />
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Checkout Bar */}
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl z-50"
          >
            <div className="max-w-4xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tổng cộng</p>
                  <span className="text-xl font-bold text-gray-900">{formatVND(total)}</span>
                </div>
                <Link href="/checkout" className="flex-1 max-w-md">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-4 px-8 bg-primary text-white rounded-xl font-semibold text-lg shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-shadow flex items-center justify-center gap-3"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    Tiến Hành Thanh Toán
                  </motion.button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MainLayout>
  );
}
