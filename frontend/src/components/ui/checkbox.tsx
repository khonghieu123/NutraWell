'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  indeterminate?: boolean;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, indeterminate, checked, onChange, ...props }, ref) => {
    const innerRef = React.useRef<HTMLInputElement>(null);

    React.useImperativeHandle(ref, () => innerRef.current!);

    React.useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);

    return (
      <label className={cn('flex items-center gap-2 cursor-pointer group', className)}>
        <div className="relative">
          <input
            type="checkbox"
            ref={innerRef}
            checked={checked}
            onChange={onChange}
            className="sr-only peer"
            {...props}
          />
          <motion.div
            className={cn(
              'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
              'border-slate-300 bg-white',
              'peer-checked:border-primary peer-checked:bg-primary',
              'peer-focus:ring-2 peer-focus:ring-primary/20',
              'group-hover:border-primary/50'
            )}
            whileTap={{ scale: 0.9 }}
          >
            <motion.div
              initial={false}
              animate={{
                scale: checked || indeterminate ? 1 : 0,
                opacity: checked || indeterminate ? 1 : 0,
              }}
              transition={{ duration: 0.15 }}
            >
              {indeterminate ? (
                <div className="w-2.5 h-0.5 bg-white rounded-full" />
              ) : (
                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
              )}
            </motion.div>
          </motion.div>
        </div>
        {label && (
          <span className="text-sm text-slate-700 select-none">{label}</span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
