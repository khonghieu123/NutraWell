'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { chipVariants } from '@/lib/motion';
import type { ActiveFilter } from '@/types/filter';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FilterChipsProps {
  filters: ActiveFilter[];
  onRemove: (filter: ActiveFilter) => void;
  onClearAll?: () => void;
}

export function FilterChips({ filters, onRemove, onClearAll }: FilterChipsProps) {
  if (filters.length === 0) return null;

  return (
    <div className="space-y-3">
      {/* Active Filters Label */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">
          Active Filters ({filters.length})
        </span>
        {onClearAll && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-xs h-auto py-1"
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {filters.map((filter) => (
            <motion.div
              key={`${filter.type}-${filter.value}`}
              variants={chipVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              layout
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-xs font-medium text-primary"
            >
              <span>{filter.label}</span>
              <button
                onClick={() => onRemove(filter)}
                className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
                aria-label={`Remove ${filter.label} filter`}
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
