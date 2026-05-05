'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  accent?: 'emerald' | 'red' | 'amber' | 'cyan' | 'teal';
  className?: string;
  children?: ReactNode;
}

const accentMap = {
  emerald: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/20',
    icon: 'text-emerald-400',
    glow: 'shadow-emerald-500/5',
  },
  red: {
    bg: 'bg-red-500/15',
    border: 'border-red-500/20',
    icon: 'text-red-400',
    glow: 'shadow-red-500/5',
  },
  amber: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/20',
    icon: 'text-amber-400',
    glow: 'shadow-amber-500/5',
  },
  cyan: {
    bg: 'bg-cyan-500/15',
    border: 'border-cyan-500/20',
    icon: 'text-cyan-400',
    glow: 'shadow-cyan-500/5',
  },
  teal: {
    bg: 'bg-teal-500/15',
    border: 'border-teal-500/20',
    icon: 'text-teal-400',
    glow: 'shadow-teal-500/5',
  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  accent = 'emerald',
  className,
}: StatCardProps) {
  const colors = accentMap[accent];

  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-5',
        'hover:border-white/15 transition-colors duration-200',
        `shadow-lg ${colors.glow}`,
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-400 truncate">{title}</p>
          <p className="mt-1 text-2xl font-bold text-white">{value}</p>
          {trend && (
            <p
              className={cn(
                'mt-1 text-xs font-medium',
                trend.positive ? 'text-emerald-400' : 'text-red-400'
              )}
            >
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border',
            colors.bg,
            colors.border
          )}
        >
          <Icon className={cn('h-6 w-6', colors.icon)} />
        </div>
      </div>
    </div>
  );
}
