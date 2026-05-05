'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Package, MapPin, Calendar, RotateCcw, CreditCard, User, Phone } from 'lucide-react';
import Image from 'next/image';
import { OrderTimeline } from './order-timeline';
import { formatVND } from '@/lib/utils';
import type { Order } from '@/store/order-store';

interface OrderCardProps {
  order: Order;
  onReorder: (order: Order) => void;
  onRate: (order: Order) => void;
}

const statusColors = {
  ordered: 'bg-blue-100 text-blue-700',
  processing: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
};

const statusLabels = {
  ordered: 'Đã Đặt',
  processing: 'Đang Xử Lý',
  shipped: 'Đang Giao',
  delivered: 'Đã Giao',
};

export function OrderCard({ order, onReorder, onRate }: OrderCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border-2 border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Header - Always visible */}
      <motion.div
        layout="position"
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            {/* Order icon */}
            <motion.div
              className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.4 }}
            >
              <Package className="w-6 h-6 text-primary" />
            </motion.div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-bold text-gray-900">Đơn hàng #{order.orderNumber}</h3>
                <motion.span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.status]}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                >
                  {statusLabels[order.status]}
                </motion.span>
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {order.date}
                </span>
                <span className="font-semibold text-gray-900">
                  {formatVND(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Expand button */}
          <motion.button
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <ChevronDown className="w-5 h-5 text-gray-600" />
          </motion.button>
        </div>

        {/* Preview items */}
        <div className="flex items-center gap-2 mt-4">
          {order.items.slice(0, 3).map((item, index) => (
            <motion.div
              key={item.id}
              className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border-2 border-white shadow-sm flex items-center justify-center"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Package className="w-5 h-5 text-gray-400" />
              )}
            </motion.div>
          ))}
          {order.items.length > 3 && (
            <motion.div
              className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              +{order.items.length - 3}
            </motion.div>
          )}
          <span className="ml-2 text-sm text-gray-400">
            {order.items.length} sản phẩm
          </span>
        </div>
      </motion.div>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 },
            }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 space-y-6 border-t">
              {/* Items list */}
              <div className="pt-6">
                <h4 className="font-semibold text-gray-900 mb-4">Sản Phẩm</h4>
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="w-16 h-16 rounded-lg bg-white overflow-hidden flex items-center justify-center flex-shrink-0">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={64}
                            height={64}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package className="w-8 h-8 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-sm text-gray-500">SL: {item.quantity} × {formatVND(item.price)}</p>
                      </div>
                      <p className="font-semibold text-gray-900 whitespace-nowrap">
                        {formatVND(item.price * item.quantity)}
                      </p>
                    </motion.div>
                  ))}
                </div>

                {/* Order total */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Tổng cộng</span>
                  <span className="text-xl font-bold text-primary">{formatVND(order.total)}</span>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Trạng Thái Đơn Hàng</h4>
                <OrderTimeline timeline={order.timeline} currentStatus={order.status} />
              </div>

              {/* Customer & Shipping info */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Customer info */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <User className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Người Nhận</p>
                    <p className="text-sm text-gray-900 font-medium">{order.customerName}</p>
                    {order.customerPhone && (
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3" />
                        {order.customerPhone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Shipping address */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Địa Chỉ Giao Hàng</p>
                    <p className="text-sm text-gray-500">{order.shippingAddress}</p>
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <CreditCard className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Phương Thức Thanh Toán</p>
                  <p className="text-sm text-gray-500">{order.paymentMethod}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onReorder(order);
                  }}
                  className="flex-1 py-3 px-4 bg-primary text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
                >
                  <motion.div
                    animate={{ rotate: [0, -15, 15, -15, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                  >
                    <RotateCcw className="w-5 h-5" />
                  </motion.div>
                  Đặt Lại
                </motion.button>

                {order.status === 'delivered' && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRate(order);
                    }}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
                  >
                    <span>✨</span>
                    Đánh Giá AI
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
