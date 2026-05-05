'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { forwardRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ValidationHint } from '@/types/auth';
import { Eye, EyeOff, Check, AlertCircle, Info, AlertTriangle } from 'lucide-react';

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  hint?: ValidationHint | null;
  showPasswordToggle?: boolean;
  strengthIndicator?: { score: number; label: string; color: string } | null;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  (
    {
      label,
      error,
      className,
      icon,
      hint,
      type = 'text',
      showPasswordToggle,
      strengthIndicator,
      ...props
    },
    ref
  ): React.JSX.Element => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [hasError, setHasError] = useState(false);

    const inputType = showPasswordToggle
      ? showPassword
        ? 'text'
        : 'password'
      : type;

    useEffect(() => {
      if (error) {
        setHasError(true);
        const timer = setTimeout(() => setHasError(false), 500);
        return () => clearTimeout(timer);
      }
      return;
    }, [error]);

    const getHintIcon = () => {
      if (!hint) return null;
      switch (hint.type) {
        case 'success':
          return <Check className="w-4 h-4" />;
        case 'error':
          return <AlertCircle className="w-4 h-4" />;
        case 'warning':
          return <AlertTriangle className="w-4 h-4" />;
        default:
          return <Info className="w-4 h-4" />;
      }
    };

    const getHintColor = () => {
      if (!hint) return '';
      switch (hint.type) {
        case 'success':
          return 'text-emerald-500';
        case 'error':
          return 'text-red-500';
        case 'warning':
          return 'text-amber-500';
        default:
          return 'text-blue-500';
      }
    };

    return (
      <div className="w-full space-y-2">
        {label && (
          <motion.label
            className={cn("block text-sm font-bold transition-colors", isFocused ? "text-emerald-600" : "text-slate-600")}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {label}
          </motion.label>
        )}

        <div className="relative">
          {icon && (
            <motion.div
              className={cn(
                'absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200',
                isFocused ? 'text-primary' : 'text-text-muted'
              )}
              animate={{ scale: isFocused ? 1.1 : 1 }}
              transition={{ duration: 0.2 }}
            >
              {icon}
            </motion.div>
          )}

          <motion.div
            className="relative"
            animate={hasError ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <input
              ref={ref}
              type={inputType}
              className={cn(
                'w-full px-4 py-3.5 rounded-xl',
                'bg-white/80 backdrop-blur-sm border-2',
                'text-text placeholder:text-text-muted/60',
                'transition-all duration-300 ease-out',
                'focus:outline-none',
                isFocused && !error && 'border-primary shadow-[0_0_0_4px_rgba(5,150,105,0.15)]',
                !isFocused && !error && 'border-gray-200 hover:border-gray-300',
                error && 'border-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.15)]',
                icon && 'pl-12',
                showPasswordToggle && 'pr-12',
                className
              )}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              {...props}
            />

            {/* Animated border glow */}
            <motion.div
              className={cn(
                'absolute inset-0 rounded-xl pointer-events-none',
                'border-2 border-transparent'
              )}
              animate={{
                boxShadow: isFocused
                  ? error
                    ? '0 0 20px rgba(240, 122, 122, 0.3)'
                    : '0 0 24px rgba(16, 185, 129, 0.4), inset 0 0 8px rgba(16, 185, 129, 0.1)'
                  : 'none',
              }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>

          {showPasswordToggle && (
            <motion.button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text p-1"
              onClick={() => setShowPassword(!showPassword)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={showPassword ? 'hide' : 'show'}
                  initial={{ opacity: 0, rotateY: 90 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0, rotateY: -90 }}
                  transition={{ duration: 0.2 }}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.button>
          )}
        </div>

        {/* Password strength indicator */}
        <AnimatePresence>
          {strengthIndicator && (
            <motion.div
              className="space-y-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Password strength</span>
                <span style={{ color: strengthIndicator.color }}>
                  {strengthIndicator.label}
                </span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: strengthIndicator.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${strengthIndicator.score}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              className="flex items-center gap-1.5 text-sm text-red-500"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* AI Validation hint */}
        <AnimatePresence>
          {hint && !error && (
            <motion.div
              className={cn('flex items-center gap-1.5 text-sm', getHintColor())}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              {getHintIcon()}
              <span>{hint.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

AuthInput.displayName = 'AuthInput';
