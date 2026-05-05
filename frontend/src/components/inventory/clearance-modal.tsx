'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  BarChart3,
  Target,
  Zap,
  CheckCircle2,
  Brain,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { modalVariants, backdropVariants } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import type { AIClearanceSuggestion, LotItem, UrgencyLevel } from '@/types/inventory';

interface ClearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  lot: LotItem | null;
  suggestion: AIClearanceSuggestion | null;
}

const urgencyConfig: Record<UrgencyLevel, {
  color: string;
  bgColor: string;
  borderColor: string;
  label: string;
  icon: typeof AlertTriangle;
}> = {
  urgent: {
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
    label: 'URGENT',
    icon: Zap,
  },
  high: {
    color: 'text-orange-700',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-300',
    label: 'HIGH',
    icon: AlertTriangle,
  },
  moderate: {
    color: 'text-amber-700',
    bgColor: 'bg-amber-100',
    borderColor: 'border-amber-300',
    label: 'MODERATE',
    icon: TrendingDown,
  },
  low: {
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-100',
    borderColor: 'border-emerald-300',
    label: 'LOW',
    icon: CheckCircle2,
  },
};

export function ClearanceModal({ isOpen, onClose, lot, suggestion }: ClearanceModalProps) {
  if (!lot || !suggestion) return null;

  const urgency = urgencyConfig[suggestion.urgency];
  const UrgencyIcon = urgency.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          variants={backdropVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50"
        />
      )}
      {isOpen && (
        <motion.div
          key="modal"
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-2xl md:w-full z-50"
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="relative bg-gradient-to-r from-primary/10 via-emerald-50 to-cyan-50 px-6 py-5 border-b border-slate-100">
                <div className="absolute inset-0 opacity-30">
                  <div className="absolute top-2 right-20 w-24 h-24 bg-primary/20 rounded-full blur-3xl" />
                  <div className="absolute bottom-0 left-10 w-32 h-16 bg-cyan-200/30 rounded-full blur-2xl" />
                </div>

                <div className="relative flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm border border-primary/20">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">AI Clearance Suggestion</h2>
                      <p className="text-sm text-slate-500 mt-0.5">{lot.product} • {lot.lotNumber}</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/80 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                {/* Urgency Badge */}
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className={cn(
                    'absolute top-4 right-14 flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-bold text-xs',
                    urgency.bgColor,
                    urgency.borderColor,
                    urgency.color
                  )}
                >
                  <UrgencyIcon className="w-3.5 h-3.5" />
                  {urgency.label} PRIORITY
                </motion.div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Discount & Price Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  {/* Discount */}
                  <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
                    <div className="flex items-center gap-2 text-red-600 mb-2">
                      <TrendingDown className="w-4 h-4" />
                      <span className="text-xs font-medium uppercase tracking-wide">Recommended Discount</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-red-700">{suggestion.discountPercentage}%</span>
                      <span className="text-red-500 text-sm font-medium">OFF</span>
                    </div>
                  </div>

                  {/* Original Price */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-xs font-medium uppercase tracking-wide">Original Price</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-400 line-through">${suggestion.originalPrice}</span>
                    </div>
                  </div>

                  {/* Suggested Price */}
                  <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-200">
                    <div className="flex items-center gap-2 text-emerald-600 mb-2">
                      <Target className="w-4 h-4" />
                      <span className="text-xs font-medium uppercase tracking-wide">Suggested Price</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-emerald-700">${suggestion.suggestedPrice}</span>
                    </div>
                  </div>
                </motion.div>

                {/* AI Reasoning */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-xl p-5 border border-slate-200"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-slate-800">AI Analysis</span>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">{suggestion.reasoning}</p>
                </motion.div>

                {/* Market Analysis */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-blue-50/50 rounded-xl p-5 border border-blue-100"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-slate-800">Market Analysis</span>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">{suggestion.marketAnalysis}</p>
                </motion.div>

                {/* Stats Row */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                    <div className="text-xs text-purple-600 font-medium uppercase tracking-wide mb-1">
                      Est. Sell-Through Rate
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-purple-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${suggestion.estimatedSellThrough}%` }}
                          transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
                          className="h-full bg-purple-500 rounded-full"
                        />
                      </div>
                      <span className="text-lg font-bold text-purple-700">{suggestion.estimatedSellThrough}%</span>
                    </div>
                  </div>

                  <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-100">
                    <div className="text-xs text-cyan-600 font-medium uppercase tracking-wide mb-1">
                      Current Stock
                    </div>
                    <div className="text-lg font-bold text-cyan-700">
                      {lot.quantity.toLocaleString()} {lot.unit}
                    </div>
                  </div>
                </motion.div>

                {/* Recommended Action */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gradient-to-r from-primary/5 to-emerald-50 rounded-xl p-5 border border-primary/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-slate-800">Recommended Action</span>
                  </div>
                  <p className="text-primary font-medium">{suggestion.recommendedAction}</p>
                </motion.div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Powered by AI Analysis Engine
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" size="sm" onClick={onClose}>
                    Dismiss
                  </Button>
                  <Button size="sm" className="gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Apply Suggestion
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
