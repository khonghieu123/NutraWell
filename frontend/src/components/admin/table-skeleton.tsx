'use client';

import { cn } from '@/lib/utils';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({ rows = 5, columns = 5, className }: TableSkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 bg-slate-900/60 overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="border-b border-white/10 bg-slate-800/50 px-4 py-3 flex gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <div
            key={`h-${i}`}
            className="h-4 rounded bg-white/5 animate-pulse"
            style={{ width: `${60 + Math.random() * 60}px` }}
          />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={`r-${rowIdx}`}
          className="flex items-center gap-4 px-4 py-4 border-b border-white/5 last:border-0"
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <div
              key={`c-${colIdx}`}
              className="h-4 rounded bg-white/5 animate-pulse"
              style={{
                width: `${50 + Math.random() * 80}px`,
                animationDelay: `${rowIdx * 50 + colIdx * 30}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ==================== General Loading Spinner ====================

interface SpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const spinnerSizes = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-3',
};

export function Spinner({ className, size = 'md' }: SpinnerProps) {
  return (
    <div
      className={cn(
        'rounded-full border-emerald-500/30 border-t-emerald-400 animate-spin',
        spinnerSizes[size],
        className
      )}
    />
  );
}
