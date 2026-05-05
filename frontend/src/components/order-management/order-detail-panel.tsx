'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, MapPin, CreditCard, Clock, User, Mail, Phone, AlertTriangle, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order, OrderStatus } from '@/types/order-management';
import { statusColors, actionColors } from '@/data/order-management-mock';
import { RiskScoreIndicator } from './risk-score-indicator';
import { OrderTimeline } from './order-timeline';
import { Button } from '@/components/ui/button';

interface OrderDetailPanelProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

export function OrderDetailPanel({
  order,
  isOpen,
  onClose,
  onStatusChange,
}: OrderDetailPanelProps): React.JSX.Element {
  if (!order) return <></>;

  const ActionIcon = order.aiRecommendation.action === 'approve' ? CheckCircle :
    order.aiRecommendation.action === 'verify' ? AlertCircle :
    order.aiRecommendation.action === 'cancel' ? X : AlertTriangle;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/30 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-2xl bg-slate-900/50 shadow-2xl z-50 overflow-hidden flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10 bg-slate-800/50">
              <div>
                <h2 className="text-xl font-bold text-text">Order {order.id}</h2>
                <p className="text-sm text-text-muted">
                  Created {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn(
                  'px-3 py-1 rounded-full text-sm font-medium capitalize',
                  statusColors[order.status]
                )}>
                  {order.status}
                </span>
                <motion.button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-slate-200 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-5 h-5 text-text-muted" />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* AI Fraud Detection Section */}
              <motion.div
                className={cn(
                  'rounded-xl p-5 border-2',
                  order.riskLevel === 'high' ? 'bg-red-50 border-red-200' :
                  order.riskLevel === 'medium' ? 'bg-amber-50 border-amber-200' :
                  'bg-emerald-50 border-emerald-200'
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <RiskScoreIndicator
                      score={order.riskScore}
                      level={order.riskLevel}
                      factors={order.riskFactors}
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      <h3 className="font-semibold text-text">AI Fraud Analysis</h3>
                    </div>
                    <p className="text-sm text-text-muted mb-3">
                      {order.aiRecommendation.reasoning}
                    </p>

                    {/* Suspicious Fields Highlight */}
                    {order.riskFactors.length > 0 && (
                      <div className="space-y-2 mb-4">
                        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">
                          Flagged Fields
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {order.riskFactors.map((factor, idx) => (
                            <motion.span
                              key={idx}
                              className={cn(
                                'px-2 py-1 rounded text-xs font-medium border',
                                factor.severity === 'high' ? 'bg-red-500/20 text-red-700 border-red-300' :
                                factor.severity === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-300' :
                                'bg-white/5 text-slate-300 border-slate-300'
                              )}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.2 + idx * 0.05 }}
                            >
                              {factor.field}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* AI Recommendation */}
                    <div className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border',
                      actionColors[order.aiRecommendation.action]
                    )}>
                      <ActionIcon className="w-5 h-5" />
                      <div className="flex-1">
                        <span className="font-medium capitalize">
                          Recommended Action: {order.aiRecommendation.action}
                        </span>
                        <span className="text-sm ml-2">
                          ({order.aiRecommendation.confidence}% confidence)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Customer Info */}
              <motion.div
                className="bg-slate-900/50 rounded-xl border border-white/10 p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Customer Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-text-muted" />
                      <div>
                        <p className="text-sm text-text-muted">Name</p>
                        <p className={cn(
                          'font-medium',
                          order.riskFactors.some(f => f.field === 'customer') && 'text-red-400 bg-red-50 px-1 rounded'
                        )}>
                          {order.customer.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-text-muted" />
                      <div>
                        <p className="text-sm text-text-muted">Email</p>
                        <p className={cn(
                          'font-medium text-sm',
                          order.riskFactors.some(f => f.field === 'email') && 'text-red-400 bg-red-50 px-1 rounded'
                        )}>
                          {order.customer.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-text-muted" />
                      <div>
                        <p className="text-sm text-text-muted">Phone</p>
                        <p className="font-medium">{order.customer.phone}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-text-muted">Member Since</p>
                      <p className="font-medium">{new Date(order.customer.joinDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-text-muted">Tổng Đơn Hàng</p>
                      <p className="font-medium">{order.customer.totalOrders}</p>
                    </div>
                    <div>
                      <p className="text-sm text-text-muted">Lifetime Value</p>
                      <p className="font-medium text-cyan-400">{formatCurrency(order.customer.totalSpent)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Order Items */}
              <motion.div
                className="bg-slate-900/50 rounded-xl border border-white/10 p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Order Items
                </h3>
                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-lg bg-slate-800/50',
                        order.riskFactors.some(f => f.field === 'quantity') && 'ring-2 ring-amber-400'
                      )}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + idx * 0.05 }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center">
                          <Package className="w-6 h-6 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-text-muted">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Subtotal</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Tax</span>
                    <span>{formatCurrency(order.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Shipping</span>
                    <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className={cn(
                      'text-cyan-400',
                      order.riskFactors.some(f => f.field === 'orderValue') && 'text-red-400'
                    )}>
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Addresses */}
              <motion.div
                className="bg-slate-900/50 rounded-xl border border-white/10 p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Addresses
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(
                    'p-3 rounded-lg bg-slate-800/50',
                    order.riskFactors.some(f => f.field === 'shippingAddress') && 'ring-2 ring-red-400 bg-red-50'
                  )}>
                    <p className="text-sm font-medium text-text-muted mb-1">Shipping</p>
                    <p className="text-sm">{order.shippingAddress}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50">
                    <p className="text-sm font-medium text-text-muted mb-1">Billing</p>
                    <p className="text-sm">{order.billingAddress}</p>
                  </div>
                </div>
              </motion.div>

              {/* Payment */}
              <motion.div
                className="bg-slate-900/50 rounded-xl border border-white/10 p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Payment Method
                </h3>
                <p className="text-sm bg-slate-800/50 p-3 rounded-lg">{order.paymentMethod}</p>
              </motion.div>

              {/* Previous Orders Timeline */}
              <motion.div
                className="bg-slate-900/50 rounded-xl border border-white/10 p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Order History
                </h3>
                <OrderTimeline orders={order.previousOrders} />
              </motion.div>
            </div>

            {/* Footer Thao Tác */}
            <div className="p-6 border-t border-white/10 bg-slate-800/50 flex items-center justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>
                Close
              </Button>
              {order.aiRecommendation.action === 'verify' && (
                <Button variant="outline" onClick={() => onStatusChange(order.id, 'processing')}>
                  Request Verification
                </Button>
              )}
              {order.aiRecommendation.action === 'cancel' && (
                <Button
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-50"
                  onClick={() => onStatusChange(order.id, 'cancelled')}
                >
                  Hủy Order
                </Button>
              )}
              {order.status === 'pending' && order.aiRecommendation.action === 'approve' && (
                <Button variant="primary" onClick={() => onStatusChange(order.id, 'processing')}>
                  Approve & Process
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
