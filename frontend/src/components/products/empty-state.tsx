'use client';

import { motion } from 'framer-motion';
import { fadeIn } from '@/lib/motion';
import { PackageOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onClearFilters?: () => void;
  hasFilters?: boolean;
}

export function EmptyState({ onClearFilters, hasFilters = false }: EmptyStateProps) {
  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      {/* Icon */}
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
          <PackageOpen className="w-12 h-12 text-primary" />
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary/20 animate-pulse" />
        <div className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-primary/30 animate-pulse delay-75" />
      </div>

      {/* Message */}
      <h3 className="text-2xl font-bold text-foreground mb-2">
        {hasFilters ? 'No products found' : 'No products available'}
      </h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        {hasFilters
          ? 'Try adjusting your filters or search criteria to find what you\'re looking for.'
          : 'Check back later for new products.'}
      </p>

      {/* Action Button */}
      {hasFilters && onClearFilters && (
        <Button onClick={onClearFilters} size="lg">
          Clear All Filters
        </Button>
      )}
    </motion.div>
  );
}
