'use client';

import { motion } from 'framer-motion';
import { Package, CheckCircle, XCircle, Truck, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PreviousOrder, OrderStatus } from '@/types/order-management';
import { statusColors } from '@/data/order-management-mock';

interface OrderTimelineProps {
  orders: PreviousOrder[];
}

export function OrderTimeline({ orders }: OrderTimelineProps): React.JSX.Element {
  if (orders.length === 0) {
    return (
      <p className="text-sm text-text-muted text-center py-4">
        No previous orders found
      </p>
    );
  }

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return CheckCircle;
      case 'cancelled':
        return XCircle;
      case 'shipped':
        return Truck;
      case 'refunded':
        return RefreshCcw;
      default:
        return Package;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />

      <div className="space-y-4">
        {orders.slice(0, 5).map((order, idx) => {
          const Icon = getStatusIcon(order.status);
          const isHighRisk = order.riskScore > 70;
          const isMediumRisk = order.riskScore > 40 && order.riskScore <= 70;

          return (
            <motion.div
              key={order.id}
              className="relative flex items-start gap-4 pl-10"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              {/* Timeline dot */}
              <div
                className={cn(
                  'absolute left-2 w-5 h-5 rounded-full border-2 bg-slate-900/50 flex items-center justify-center',
                  order.status === 'delivered' ? 'border-emerald-500' :
                  order.status === 'cancelled' ? 'border-red-500' :
                  order.status === 'refunded' ? 'border-gray-500' :
                  'border-blue-500'
                )}
              >
                <Icon className={cn(
                  'w-3 h-3',
                  order.status === 'delivered' ? 'text-emerald-500' :
                  order.status === 'cancelled' ? 'text-red-500' :
                  order.status === 'refunded' ? 'text-gray-500' :
                  'text-blue-500'
                )} />
              </div>

              {/* Order card */}
              <div className="flex-1 bg-slate-800/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{order.id}</span>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full capitalize',
                    statusColors[order.status]
                  )}>
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">{formatDate(order.date)}</span>
                  <span className="font-semibold">{formatCurrency(order.total)}</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10">
                  <span className="text-xs text-text-muted">Risk Score</span>
                  <div className="flex items-center gap-1">
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full',
                        isHighRisk ? 'bg-red-500' :
                        isMediumRisk ? 'bg-amber-500' :
                        'bg-emerald-500'
                      )}
                    />
                    <span className={cn(
                      'text-xs font-medium',
                      isHighRisk ? 'text-red-400' :
                      isMediumRisk ? 'text-amber-600' :
                      'text-emerald-400'
                    )}>
                      {order.riskScore}%
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {orders.length > 5 && (
        <p className="text-center text-sm text-text-muted mt-4 pl-10">
          +{orders.length - 5} more orders
        </p>
      )}
    </div>
  );
}
