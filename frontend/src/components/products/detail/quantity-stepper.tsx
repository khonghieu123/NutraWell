'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { stepperButtonVariants, priceDigitVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  className,
}: QuantityStepperProps) {
  const canDecrement = value > min && !disabled;
  const canIncrement = value < max && !disabled;

  const handleDecrement = () => {
    if (canDecrement) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (canIncrement) {
      onChange(value + 1);
    }
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-button border border-border bg-background',
        className
      )}
    >
      {/* Decrement Button */}
      <motion.button
        type="button"
        className={cn(
          'p-3 rounded-l-button transition-colors',
          canDecrement
            ? 'hover:bg-muted text-foreground'
            : 'text-muted-foreground cursor-not-allowed opacity-50'
        )}
        variants={stepperButtonVariants}
        whileTap={canDecrement ? 'tap' : undefined}
        onClick={handleDecrement}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" />
      </motion.button>

      {/* Quantity Display */}
      <div className="w-12 text-center">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            className="inline-block text-lg font-semibold tabular-nums"
            variants={priceDigitVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Increment Button */}
      <motion.button
        type="button"
        className={cn(
          'p-3 rounded-r-button transition-colors',
          canIncrement
            ? 'hover:bg-muted text-foreground'
            : 'text-muted-foreground cursor-not-allowed opacity-50'
        )}
        variants={stepperButtonVariants}
        whileTap={canIncrement ? 'tap' : undefined}
        onClick={handleIncrement}
        disabled={!canIncrement}
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" />
      </motion.button>
    </div>
  );
}
