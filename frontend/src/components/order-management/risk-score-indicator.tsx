'use client';

import { motion } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RiskLevel, RiskFactor } from '@/types/order-management';
import { riskLevelColors } from '@/data/order-management-mock';

interface RiskScoreIndicatorProps {
  score: number;
  level: RiskLevel;
  factors: RiskFactor[];
  compact?: boolean;
}

export function RiskScoreIndicator({
  score,
  level,
  factors,
  compact = false,
}: RiskScoreIndicatorProps): React.JSX.Element {
  const colors = riskLevelColors[level];

  const Icon = level === 'low' ? CheckCircle : level === 'medium' ? AlertCircle : AlertTriangle;

  const tooltipContent = (
    <div className="max-w-xs">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn('w-4 h-4', colors.text)} />
        <span className="font-semibold capitalize">{level} Risk</span>
        <span className="text-text-muted">({score}%)</span>
      </div>
      {factors.length > 0 ? (
        <ul className="space-y-1.5">
          {factors.map((factor, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <span className={cn(
                'w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                factor.severity === 'high' ? 'bg-red-500' :
                factor.severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
              )} />
              <div>
                <span className="font-medium capitalize">{factor.field}:</span>{' '}
                <span className="text-text-muted">{factor.reason}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">No risk factors detected. Order appears safe.</p>
      )}
    </div>
  );

  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <motion.div
            className={cn(
              'relative flex items-center gap-2 cursor-help',
              compact ? 'justify-center' : ''
            )}
            whileHover={{ scale: 1.05 }}
          >
            {/* Pulse animation for high risk */}
            {level === 'high' && (
              <motion.div
                className={cn(
                  'absolute inset-0 rounded-full',
                  colors.bg,
                  'opacity-30'
                )}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0, 0.3],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            )}

            {/* Score badge */}
            <div
              className={cn(
                'relative flex items-center gap-1.5 px-2.5 py-1 rounded-full',
                colors.bg,
                'text-white font-medium text-sm',
                level === 'high' && 'shadow-lg'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {!compact && <span>{score}%</span>}
            </div>
          </motion.div>
        </Tooltip.Trigger>

        <Tooltip.Portal>
          <Tooltip.Content
            className="z-50 bg-slate-900/50 rounded-lg shadow-lg border border-white/10 p-4 animate-in fade-in-0 zoom-in-95"
            sideOffset={5}
          >
            {tooltipContent}
            <Tooltip.Arrow className="fill-white" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
