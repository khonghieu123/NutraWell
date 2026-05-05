'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FilterCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  count?: number;
}

export function FilterCheckbox({ label, checked, onChange, count }: FilterCheckboxProps) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group py-2">
      {/* Checkbox Container */}
      <motion.div
        className={cn(
          'relative w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
          checked
            ? 'bg-primary border-primary'
            : 'border-gray-300 group-hover:border-primary/50'
        )}
        whileTap={{ scale: 0.9 }}
        animate={{ scale: checked ? [1, 1.1, 1] : 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* Animated Checkmark */}
        <AnimatePresence>
          {checked && (
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 absolute"
            >
              <motion.path
                d="M5 12l5 5L20 7"
                fill="none"
                stroke="white"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                exit={{ pathLength: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </svg>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Label */}
      <span className="flex-1 text-sm text-foreground group-hover:text-primary transition-colors">
        {label}
      </span>

      {/* Count Badge */}
      {count !== undefined && (
        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {count}
        </span>
      )}

      {/* Hidden Input */}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
    </label>
  );
}
