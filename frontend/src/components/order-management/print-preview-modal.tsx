'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, FileText, Package, User, MapPin, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order } from '@/types/order-management';
import { statusColors } from '@/data/order-management-mock';
import { Button } from '@/components/ui/button';

interface PrintPreviewModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PrintPreviewModal({
  order,
  isOpen,
  onClose,
}: PrintPreviewModalProps): React.JSX.Element {
  const [isPrinting, setIsPrinting] = useState(false);

  if (!order) return <></>;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 bg-black/50 z-50 print:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
      )}
      {isOpen && (
        <motion.div
          key="modal"
          className="fixed inset-4 md:inset-10 z-50 flex items-center justify-center print:inset-0 print:fixed print:bg-slate-900/50"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
            }}
          >
            <div className="w-full max-w-4xl max-h-full bg-slate-900/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden print:shadow-none print:rounded-none print:max-w-full">
              {/* Header - Hidden in print */}
              <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-800/50 print:hidden">
                <div className="flex items-center gap-3">
                  <motion.div
                    initial={{ rotate: 0 }}
                    animate={isPrinting ? { rotate: 360 } : { rotate: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <FileText className="w-5 h-5 text-cyan-400" />
                  </motion.div>
                  <h2 className="text-lg font-bold text-text">Print Preview</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                    isLoading={isPrinting}
                    className="flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </Button>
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

              {/* Preview Content */}
              <div className="flex-1 overflow-auto p-8 bg-slate-900/50">
                {/* Animated Paper Effect */}
                <motion.div
                  className="max-w-2xl mx-auto"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {/* Invoice Header */}
                  <motion.div
                    className="flex justify-between items-start mb-8 pb-8 border-b-2 border-white/10"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div>
                      <motion.h1
                        className="text-3xl font-bold text-cyan-400 mb-1"
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                      >
                        ORDER INVOICE
                      </motion.h1>
                      <p className="text-text-muted">Premium Health Store</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-text">{order.id}</p>
                      <p className="text-text-muted">{formatDate(order.createdAt)}</p>
                      <motion.span
                        className={cn(
                          'inline-block px-3 py-1 rounded-full text-sm font-medium capitalize mt-2',
                          statusColors[order.status]
                        )}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: 'spring' }}
                      >
                        {order.status}
                      </motion.span>
                    </div>
                  </motion.div>

                  {/* Customer & Shipping Info */}
                  <motion.div
                    className="grid grid-cols-2 gap-8 mb-8"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <User className="w-4 h-4 text-cyan-400" />
                        <h3 className="font-semibold text-text">Bill To</h3>
                      </div>
                      <p className="font-medium">{order.customer.name}</p>
                      <p className="text-sm text-text-muted">{order.customer.email}</p>
                      <p className="text-sm text-text-muted">{order.customer.phone}</p>
                      <p className="text-sm text-text-muted mt-2">{order.billingAddress}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <h3 className="font-semibold text-text">Ship To</h3>
                      </div>
                      <p className="font-medium">{order.customer.name}</p>
                      <p className="text-sm text-text-muted mt-2">{order.shippingAddress}</p>
                    </div>
                  </motion.div>

                  {/* Order Items Table */}
                  <motion.div
                    className="mb-8"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-4 h-4 text-cyan-400" />
                      <h3 className="font-semibold text-text">Order Items</h3>
                    </div>
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-white/10">
                          <th className="text-left py-3 text-text-muted font-medium">Item</th>
                          <th className="text-center py-3 text-text-muted font-medium">Qty</th>
                          <th className="text-right py-3 text-text-muted font-medium">Price</th>
                          <th className="text-right py-3 text-text-muted font-medium">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item, idx) => (
                          <motion.tr
                            key={item.id}
                            className="border-b border-white/5"
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.5 + idx * 0.05 }}
                          >
                            <td className="py-3">{item.name}</td>
                            <td className="py-3 text-center">{item.quantity}</td>
                            <td className="py-3 text-right">{formatCurrency(item.price)}</td>
                            <td className="py-3 text-right font-medium">
                              {formatCurrency(item.price * item.quantity)}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>

                  {/* Order Summary */}
                  <motion.div
                    className="flex justify-end mb-8"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="w-64 space-y-2">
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
                      <motion.div
                        className="flex justify-between pt-3 border-t-2 border-white/10"
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.7, type: 'spring' }}
                      >
                        <span className="font-bold text-lg">Total</span>
                        <span className="font-bold text-lg text-cyan-400">
                          {formatCurrency(order.total)}
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Payment Info */}
                  <motion.div
                    className="flex items-center gap-2 p-4 bg-slate-800/50 rounded-lg"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <CreditCard className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm">
                      <span className="text-text-muted">Payment Method:</span>{' '}
                      <span className="font-medium">{order.paymentMethod}</span>
                    </span>
                  </motion.div>

                  {/* Footer Note */}
                  <motion.div
                    className="mt-8 pt-8 border-t border-white/10 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <p className="text-sm text-text-muted">
                      Thank you for your order! If you have any questions, please contact our support team.
                    </p>
                    <p className="text-xs text-text-muted mt-2">
                      This invoice was generated automatically. Document ID: {order.id}-INV
                    </p>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
