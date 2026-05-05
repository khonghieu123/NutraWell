'use client';

import { useState, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, AlertCircle } from 'lucide-react';

interface AnimatedInputProps {
  label: string;
  icon?: LucideIcon;
  error?: string;
  onChange?: (value: string) => void;
  value?: string;
  defaultValue?: string;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({ label, icon: Icon, error, onChange, value, defaultValue, type = 'text', placeholder, disabled, className = '' }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(!!value || !!defaultValue);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(!!e.target.value);
      onChange?.(e.target.value);
    };

    const isLabelFloating = isFocused || hasValue;

    return (
      <motion.div
        className="relative"
        animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div className="relative">
          {/* Icon */}
          {Icon && (
            <motion.div
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10"
              animate={{
                color: error ? '#EF4444' : isFocused ? 'var(--color-primary)' : '#9CA3AF',
                scale: isFocused ? 1.1 : 1,
              }}
              transition={{ duration: 0.2 }}
            >
              <Icon className="w-5 h-5" />
            </motion.div>
          )}

          {/* Input wrapper with animated shadow */}
          <motion.div
            animate={{
              boxShadow: isFocused
                ? error
                  ? '0 0 0 4px rgba(239, 68, 68, 0.1)'
                  : '0 0 0 4px rgba(59, 130, 246, 0.1)'
                : '0 0 0 0px rgba(0, 0, 0, 0)',
            }}
            transition={{ duration: 0.2 }}
            className="rounded-xl"
          >
            <input
              ref={ref}
              type={type}
              value={value}
              defaultValue={defaultValue}
              placeholder={placeholder}
              disabled={disabled}
              onChange={handleChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              className={`
                w-full px-4 py-4 pt-6 border-2 rounded-xl outline-none transition-colors
                ${Icon ? 'pl-12' : ''}
                ${error
                  ? 'border-red-400 bg-red-50'
                  : isFocused
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }
                ${className}
              `}
            />
          </motion.div>

          {/* Floating label */}
          <motion.label
            className={`
              absolute pointer-events-none origin-left
              ${Icon ? 'left-12' : 'left-4'}
              ${error ? 'text-red-500' : isFocused ? 'text-primary' : 'text-gray-500'}
            `}
            initial={false}
            animate={{
              y: isLabelFloating ? 8 : 20,
              scale: isLabelFloating ? 0.75 : 1,
              x: 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
            }}
          >
            {label}
          </motion.label>

          {/* Focus line animation */}
          <motion.div
            className="absolute bottom-0 left-1/2 h-0.5 bg-primary rounded-full"
            initial={{ width: 0, x: '-50%' }}
            animate={{
              width: isFocused ? '100%' : '0%',
              x: '-50%',
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="flex items-center gap-1.5 mt-2 text-red-500 text-sm"
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }
);

AnimatedInput.displayName = 'AnimatedInput';
