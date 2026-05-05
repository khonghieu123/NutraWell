'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 7 }: TableSkeletonProps) {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/10 bg-slate-900/50">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 bg-slate-800/50 border-b border-white/10">
        <div className="w-5 h-5 rounded bg-slate-200 shimmer" />
        {Array.from({ length: columns }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-4 rounded bg-slate-200 shimmer',
              i === 0 ? 'w-12' : i === 1 ? 'w-40' : 'w-24'
            )}
            style={{ animationDelay: `${i * 100}ms` }}
          />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <motion.div
          key={rowIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: rowIndex * 0.05 }}
          className="flex items-center gap-4 px-4 py-4 border-b border-white/5 last:border-b-0"
        >
          <div className="w-5 h-5 rounded bg-slate-200 shimmer" />

          {/* Image */}
          <div
            className="w-12 h-12 rounded-lg bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 100}ms` }}
          />

          {/* Name */}
          <div
            className="w-40 h-4 rounded bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 200}ms` }}
          />

          {/* Category */}
          <div
            className="w-24 h-4 rounded bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 300}ms` }}
          />

          {/* Stock */}
          <div
            className="w-16 h-4 rounded bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 400}ms` }}
          />

          {/* Expiry */}
          <div
            className="w-24 h-4 rounded bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 500}ms` }}
          />

          {/* Trạng Thái */}
          <div
            className="w-20 h-6 rounded-full bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 600}ms` }}
          />

          {/* AI Score */}
          <div
            className="w-16 h-6 rounded-full bg-slate-200 shimmer"
            style={{ animationDelay: `${rowIndex * 50 + 700}ms` }}
          />
        </motion.div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-6">
        {/* Image skeleton */}
        <div className="w-48 h-48 rounded-lg bg-slate-200 shimmer" />

        <div className="flex-1 space-y-3">
          {/* Title */}
          <div className="w-3/4 h-6 rounded bg-slate-200 shimmer" />

          {/* Description */}
          <div className="space-y-2">
            <div className="w-full h-4 rounded bg-slate-200 shimmer" style={{ animationDelay: '100ms' }} />
            <div className="w-5/6 h-4 rounded bg-slate-200 shimmer" style={{ animationDelay: '200ms' }} />
            <div className="w-4/6 h-4 rounded bg-slate-200 shimmer" style={{ animationDelay: '300ms' }} />
          </div>

          {/* Tags */}
          <div className="flex gap-2 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-20 h-6 rounded-full bg-slate-200 shimmer"
                style={{ animationDelay: `${400 + i * 100}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
