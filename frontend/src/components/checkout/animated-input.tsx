'use client';

import { useState, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value);
    };

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label className={cn(
          "text-sm font-bold tracking-tight transition-colors duration-200 ml-1",
          error ? "text-red-500" : isFocused ? "text-emerald-600" : "text-gray-700"
        )}>
          {label}
        </label>
        
        <div className="relative">
          {Icon && (
            <div className={cn(
              "absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200",
              error ? "text-red-400" : isFocused ? "text-emerald-500" : "text-gray-400"
            )}>
              <Icon className="w-5 h-5" />
            </div>
          )}
          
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
            className={cn(
              "w-full h-12 rounded-xl border-2 bg-white px-4 text-sm font-medium text-gray-900 transition-all duration-300 outline-none placeholder:text-gray-400/70",
              Icon ? "pl-11" : "",
              error 
                ? "border-red-300 bg-red-50/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-[0_2px_10px_rgba(239,68,68,0.05)]" 
                : "border-gray-200 hover:border-emerald-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 shadow-[0_2px_10px_rgba(0,0,0,0.02)]",
              disabled && "opacity-50 cursor-not-allowed bg-gray-50",
              className
            )}
          />
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              className="flex items-center gap-1.5 text-red-500 text-xs font-semibold mt-0.5 ml-1"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

AnimatedInput.displayName = 'AnimatedInput';
