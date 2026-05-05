'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { starFillVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export function StarRating({
  rating,
  reviewCount,
  interactive = false,
  onRate,
  size = 'md',
  className,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const displayRating = hoverRating ?? rating;

  const handleMouseEnter = (index: number) => {
    if (interactive) {
      setHoverRating(index + 1);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(null);
    }
  };

  const handleClick = (index: number) => {
    if (interactive && onRate) {
      onRate(index + 1);
    }
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => {
          const fillPercent = Math.min(Math.max(displayRating - index, 0), 1) * 100;
          const isFilled = fillPercent > 0;
          const isFullyFilled = fillPercent === 100;

          return (
            <motion.button
              key={index}
              type="button"
              className={cn(
                'relative',
                interactive ? 'cursor-pointer' : 'cursor-default'
              )}
              variants={starFillVariants}
              initial="empty"
              animate={isFullyFilled ? 'filled' : 'empty'}
              whileHover={interactive ? 'hover' : undefined}
              onMouseEnter={() => handleMouseEnter(index)}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleClick(index)}
              disabled={!interactive}
            >
              {/* Background star (empty) */}
              <Star
                className={cn(
                  sizeClasses[size],
                  'text-gray-300'
                )}
              />

              {/* Foreground star (filled) - uses clipPath for partial fill */}
              {isFilled && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fillPercent}%` }}
                >
                  <Star
                    className={cn(
                      sizeClasses[size],
                      'fill-yellow-400 text-yellow-400'
                    )}
                  />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Review count */}
      {reviewCount !== undefined && (
        <span className="text-sm text-muted-foreground">
          {rating.toFixed(1)} ({reviewCount.toLocaleString()} reviews)
        </span>
      )}
    </div>
  );
}
