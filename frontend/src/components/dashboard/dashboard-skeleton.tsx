'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface DashboardSkeletonProps {
  className?: string;
}

export function DashboardSkeleton({ className }: DashboardSkeletonProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} className="h-24" delay={i * 0.1} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SkeletonCard className="h-96" delay={0.4} />
        <SkeletonCard className="h-96" delay={0.5} />
      </div>

      {/* AI Cards Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <SkeletonCard key={i} className="h-80" delay={0.6 + i * 0.1} />
        ))}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SkeletonCard className="h-96" delay={0.9} />
        <SkeletonCard className="h-64" delay={1.0} />
      </div>
    </div>
  );
}

interface SkeletonCardProps {
  className?: string;
  delay?: number;
}

function SkeletonCard({ className, delay = 0 }: SkeletonCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 backdrop-blur-xl',
        className
      )}
    >
      {/* Shimmer Effect */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Content Skeleton */}
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-24 rounded bg-white/10" />
              <div className="h-3 w-16 rounded bg-white/5" />
            </div>
          </div>
          <div className="h-6 w-16 rounded-full bg-white/10" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-12 rounded bg-white/5" />
              <div className="h-6 w-16 rounded bg-white/10" />
            </div>
          ))}
        </div>

        {/* Chart Area */}
        <div className="h-40 rounded-xl bg-white/5" />
      </div>
    </motion.div>
  );
}

// Individual Widget Skeletons
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
      className
    )}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-white/10" />
              <div className="h-3 w-20 rounded bg-white/5" />
            </div>
          </div>
          <div className="h-6 w-20 rounded-full bg-white/10" />
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <div className="h-3 w-16 rounded bg-white/5 mb-2" />
              <div className="h-6 w-20 rounded bg-white/10" />
            </div>
          ))}
        </div>

        <div className="h-64 rounded-xl bg-white/5 flex items-end justify-between px-4 pb-4">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="w-4 rounded-t bg-white/10"
              style={{ height: `${Math.random() * 60 + 20}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AICardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
      className
    )}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-28 rounded bg-white/10" />
              <div className="h-3 w-20 rounded bg-white/5" />
            </div>
          </div>
          <div className="h-6 w-16 rounded-full bg-white/10" />
        </div>

        <div>
          <div className="h-3 w-24 rounded bg-white/5 mb-2" />
          <div className="h-8 w-32 rounded bg-white/10" />
        </div>

        <div className="rounded-xl bg-white/5 p-3 space-y-2">
          <div className="h-3 w-full rounded bg-white/10" />
          <div className="h-3 w-4/5 rounded bg-white/10" />
          <div className="h-3 w-3/5 rounded bg-white/10" />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <div className="h-3 w-20 rounded bg-white/5" />
            <div className="h-3 w-8 rounded bg-white/5" />
          </div>
          <div className="h-2 w-full rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export function ActivitySkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
      className
    )}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-white/10" />
              <div className="h-3 w-16 rounded bg-white/5" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-white/10" />
            <div className="h-3 w-8 rounded bg-white/5" />
          </div>
        </div>

        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl bg-white/5 p-3">
              <div className="h-8 w-8 rounded-lg bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-16 rounded bg-white/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
