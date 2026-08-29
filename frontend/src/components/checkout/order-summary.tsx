'use client';

import { motion } from 'framer-motion';
import { ShoppingBag, Tag, Truck, Shield } from 'lucide-react';
import { AnimatedPrice } from '@/components/cart/animated-price';
import { formatVND } from '@/lib/utils';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

interface OrderSummaryProps {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string;
  onCheckout?: () => void;
  isSubmitting?: boolean;
}

export function OrderSummary({
  items,
  subtotal,
  discount,
  shipping,
  total,
  promoCode,
  onCheckout,
  isSubmitting = false,
}: OrderSummaryProps) {
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      {/* Floating container with subtle animation */}
      <motion.div
        className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        animate={{
          y: [0, -4, 0],
          boxShadow: [
            '0 10px 40px rgba(0, 0, 0, 0.08)',
            '0 20px 50px rgba(0, 0, 0, 0.12)',
            '0 10px 40px rgba(0, 0, 0, 0.08)',
          ],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <motion.div
              className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <ShoppingBag className="w-5 h-5 text-primary" />
            </motion.div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Tóm Tắt Đơn Hàng</h2>
              <p className="text-sm text-gray-500">{items.length} sản phẩm</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="p-6 space-y-4 max-h-64 overflow-y-auto">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                <motion.img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.1 }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate text-sm">
                  {item.name}
                </p>
                <p className="text-xs text-gray-500">SL: {item.quantity}</p>
              </div>
              <p className="font-semibold text-gray-900">
                {formatVND(item.price * item.quantity)}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Pricing breakdown */}
        <div className="p-6 space-y-3 bg-gray-50 border-t">
          <div className="flex justify-between text-gray-600">
            <span>Tạm tính</span>
            <AnimatedPrice value={subtotal} className="font-medium" />
          </div>

          {discount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex justify-between text-green-600"
            >
              <span className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Giảm giá {promoCode && `(${promoCode})`}
              </span>
              <AnimatedPrice value={-discount} className="font-medium" />
            </motion.div>
          )}

          <div className="flex justify-between text-gray-600">
            <span className="flex items-center gap-2">
              <Truck className="w-4 h-4" />
              Vận chuyển
            </span>
            <span className="font-medium">
              {shipping === 0 ? (
                <span className="text-green-600">Miễn phí</span>
              ) : (
                formatVND(shipping)
              )}
            </span>
          </div>

          <motion.div
            className="pt-3 border-t flex justify-between items-center"
            layout
          >
            <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
            <AnimatedPrice
              value={total}
              className="text-2xl font-bold text-primary"
            />
          </motion.div>
        </div>

        {/* Trust badges */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-t">
          <div className="flex items-center justify-center gap-2 text-green-700 mb-4">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Shield className="w-4 h-4" />
            </motion.div>
            <span className="text-sm font-medium">Thanh toán bảo mật</span>
          </div>

          {onCheckout && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCheckout}
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 disabled:opacity-70 transition-all"
            >
              {isSubmitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Xác Nhận Đặt Hàng
                </>
              )}
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Floating shadow */}
      <motion.div
        className="absolute -bottom-4 left-4 right-4 h-8 bg-black/10 blur-xl rounded-full -z-10"
        animate={{
          scaleX: [0.9, 1, 0.9],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
}
