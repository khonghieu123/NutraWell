'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Sparkles, Edit2, Trash2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExpiryBadge, ExpiryDaysIndicator } from './expiry-badge';
import { Badge } from '@/components/ui/badge';
import type { LotItem, AIRiskPrediction, LotStatus } from '@/types/inventory';

interface LotRowProps {
  lot: LotItem;
  prediction: AIRiskPrediction;
  onSuggestSale: (lot: LotItem) => void;
  onView?: (lot: LotItem) => void;
  onEdit?: (lot: LotItem) => void;
  onDelete?: (lot: LotItem) => void;
  index: number;
}

const statusConfig: Record<LotStatus, { variant: 'success' | 'warning' | 'danger' | 'info' | 'default'; label: string }> = {
  'in-stock': { variant: 'success', label: 'In Stock' },
  'low-stock': { variant: 'warning', label: 'Low Stock' },
  'out-of-stock': { variant: 'danger', label: 'Out của Stock' },
  reserved: { variant: 'info', label: 'Reserved' },
  expired: { variant: 'default', label: 'Expired' },
};

export function LotRow({ lot, prediction, onSuggestSale, onView, onEdit, onDelete, index }: LotRowProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const statusInfo = statusConfig[lot.status];

  // Calculate expiry glow effect
  const getExpiryGlow = () => {
    if (prediction.daysUntilExpiry <= 90) {
      return 'ring-2 ring-orange-400/50 bg-orange-50/30';
    }
    if (prediction.daysUntilExpiry <= 30) {
      return 'ring-2 ring-red-400/60 bg-red-50/40';
    }
    return '';
  };

  const getPulseAnimation = () => {
    if (prediction.daysUntilExpiry <= 90) {
      return {
        boxShadow: [
          '0 0 0 0 rgba(251, 146, 60, 0)',
          '0 0 20px 4px rgba(251, 146, 60, 0.3)',
          '0 0 0 0 rgba(251, 146, 60, 0)',
        ],
      };
    }
    return {};
  };

  const shouldPulse = prediction.daysUntilExpiry <= 90;

  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{
        opacity: 1,
        x: 0,
        ...(shouldPulse ? getPulseAnimation() : {}),
      }}
      transition={{
        opacity: { duration: 0.3, delay: index * 0.05 },
        x: { duration: 0.3, delay: index * 0.05 },
        ...(shouldPulse ? {
          boxShadow: {
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        } : {}),
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'group transition-all duration-200 border-b border-slate-100',
        getExpiryGlow(),
        isHovered && 'bg-slate-50/80 shadow-sm'
      )}
    >
      {/* Lot Number */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold text-slate-700">{lot.lotNumber}</span>
          {prediction.riskLevel === 'critical' && (
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-red-500"
            />
          )}
        </div>
      </td>

      {/* Product */}
      <td className="px-4 py-4">
        <div>
          <p className="font-medium text-slate-800">{lot.product}</p>
          <p className="text-xs text-slate-500 mt-0.5">{lot.productCategory}</p>
        </div>
      </td>

      {/* Production Date */}
      <td className="px-4 py-4">
        <span className="text-sm text-slate-600">{lot.productionDate}</span>
      </td>

      {/* Expiry Date */}
      <td className="px-4 py-4">
        <div className="flex flex-col items-start gap-1">
          <span className="text-sm text-slate-600">{lot.expiryDate}</span>
          <ExpiryDaysIndicator daysUntilExpiry={prediction.daysUntilExpiry} size="sm" />
        </div>
      </td>

      {/* Quantity */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-slate-700">{lot.quantity.toLocaleString()}</span>
          <span className="text-xs text-slate-400">{lot.unit}</span>
        </div>
      </td>

      {/* Trạng Thái */}
      <td className="px-4 py-4">
        <Badge variant={statusInfo.variant} size="sm">
          {statusInfo.label}
        </Badge>
      </td>

      {/* AI Prediction */}
      <td className="px-4 py-4">
        <ExpiryBadge prediction={prediction} size="sm" />
      </td>

      {/* Thao Tác */}
      <td className="px-4 py-4">
        <AnimatePresence>
          {isHovered ? (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1"
            >
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSuggestSale(lot)}
                className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                title="AI Suggest Sale"
              >
                <Sparkles className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onView?.(lot)}
                className="p-2 hover:bg-slate-100 text-slate-500 rounded-lg transition-colors"
                title="View Details"
              >
                <Eye className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onEdit?.(lot)}
                className="p-2 hover:bg-slate-100 text-slate-500 rounded-lg transition-colors"
                title="Sửa"
              >
                <Edit2 className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onDelete?.(lot)}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                title="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            </motion.div>
          ) : (
            <motion.button
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-2 text-slate-400"
            >
              <MoreHorizontal className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </td>
    </motion.tr>
  );
}
