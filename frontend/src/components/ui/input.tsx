'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends Omit<HTMLMotionProps<'input'>, 'type'> {
  label?: string;
  error?: string;
  type?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, icon, type = 'text', ...props }, ref): React.JSX.Element => {
    return (
      <div className="w-full">
        {label && (
          <motion.label
            className="block text-sm font-medium text-text mb-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {label}
          </motion.label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
              {icon}
            </div>
          )}

          <motion.input
            ref={ref}
            type={type}
            className={cn(
              'w-full px-4 py-3 rounded-button',
              'glass border-2 border-transparent',
              'text-text placeholder:text-text-muted',
              'transition-all duration-200',
              'focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(5,150,105,0.1)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-red-500 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]',
              icon && 'pl-12',
              className
            )}
            whileFocus={{
              scale: 1.01,
              transition: { duration: 0.2 },
            }}
            {...props}
          />
        </div>

        {error && (
          <motion.p
            className="mt-2 text-sm text-red-500"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
