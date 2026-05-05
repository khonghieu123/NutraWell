'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, ShieldAlert, AlertTriangle, CheckCircle, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RiskLevel, AIRiskPrediction } from '@/types/inventory';

interface ExpiryBadgeProps {
  prediction: AIRiskPrediction;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const riskConfig: Record<RiskLevel, {
  color: string;
  bgColor: string;
  borderColor: string;
  icon: typeof ShieldAlert;
  label: string;
  pulseColor: string;
}> = {
  critical: {
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: ShieldAlert,
    label: 'Critical Risk',
    pulseColor: 'shadow-red-500/50',
  },
  high: {
    color: 'text-orange-700',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    icon: AlertTriangle,
    label: 'Rủi Ro Cao',
    pulseColor: 'shadow-orange-500/50',
  },
  medium: {
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    icon: TrendingDown,
    label: 'Medium Risk',
    pulseColor: 'shadow-amber-500/50',
  },
  low: {
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: CheckCircle,
    label: 'Low Risk',
    pulseColor: 'shadow-emerald-500/50',
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1.5 text-sm gap-2',
};

const iconSizes = {
  sm: 'w-3 h-3',
  md: 'w-3.5 h-3.5',
  lg: 'w-4 h-4',
};

export function ExpiryBadge({ prediction, showDetails = false, size = 'md' }: ExpiryBadgeProps) {
  const config = riskConfig[prediction.riskLevel];
  const Icon = config.icon;
  const isPulsing = prediction.riskLevel === 'critical' || prediction.riskLevel === 'high';

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="inline-flex flex-col items-start gap-1"
    >
      <motion.div
        animate={
          isPulsing
            ? {
                boxShadow: [
                  `0 0 0 0 rgba(0,0,0,0)`,
                  `0 0 8px 2px ${prediction.riskLevel === 'critical' ? 'rgba(239,68,68,0.4)' : 'rgba(249,115,22,0.4)'}`,
                  `0 0 0 0 rgba(0,0,0,0)`,
                ],
              }
            : {}
        }
        transition={
          isPulsing
            ? {
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : {}
        }
        className={cn(
          'inline-flex items-center rounded-full font-medium border transition-all',
          config.bgColor,
          config.borderColor,
          config.color,
          sizeClasses[size]
        )}
      >
        <Sparkles className={cn(iconSizes[size], 'opacity-70')} />
        <Icon className={iconSizes[size]} />
        <span>{config.label}</span>
        <span className="opacity-60 text-[10px] ml-0.5">
          {Math.round(prediction.confidence * 100)}%
        </span>
      </motion.div>

      {showDetails && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-1.5 text-xs text-slate-500 pl-1"
        >
          <Brain className="w-3 h-3 text-primary" />
          <span className="line-clamp-1">{prediction.recommendation}</span>
        </motion.div>
      )}
    </motion.div>
  );
}

interface ExpiryDaysIndicatorProps {
  daysUntilExpiry: number;
  size?: 'sm' | 'md';
}

export function ExpiryDaysIndicator({ daysUntilExpiry, size = 'md' }: ExpiryDaysIndicatorProps) {
  const getColor = () => {
    if (daysUntilExpiry <= 30) return 'text-red-600 bg-red-50';
    if (daysUntilExpiry <= 90) return 'text-orange-600 bg-orange-50';
    if (daysUntilExpiry <= 180) return 'text-amber-600 bg-amber-50';
    return 'text-emerald-600 bg-emerald-50';
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md font-mono font-medium',
        getColor(),
        size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm'
      )}
    >
      <span className="font-bold">{daysUntilExpiry}</span>
      <span className="opacity-70">days</span>
    </span>
  );
}
