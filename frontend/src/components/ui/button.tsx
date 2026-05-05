'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/lib/motion';
import { cva, type VariantProps } from 'class-variance-authority';

const buttonStyles = cva(
  'relative inline-flex items-center justify-center font-medium rounded-button transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-white hover:bg-primary-hover',
        secondary: 'glass text-text hover:shadow-medium',
        outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
        ghost: 'text-text hover:bg-slate-100',
      },
      size: {
        sm: 'px-4 py-2 text-sm',
        md: 'px-6 py-3 text-base',
        lg: 'px-8 py-4 text-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'variants'>,
    VariantProps<typeof buttonStyles> {
  children: React.ReactNode;
  isLoading?: boolean;
}

interface RippleType {
  x: number;
  y: number;
  size: number;
  id: number;
}

export function Button({
  children,
  className,
  variant,
  size,
  isLoading = false,
  disabled,
  onClick,
  ...props
}: ButtonProps): React.JSX.Element {
  const [ripples, setRipples] = useState<RippleType[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const createRipple = (event: React.MouseEvent<HTMLButtonElement>): void => {
    if (!buttonRef.current) return;

    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple: RippleType = {
      x,
      y,
      size,
      id: Date.now(),
    };

    setRipples((prev) => [...prev, newRipple]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== newRipple.id));
    }, 600);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    if (!disabled && !isLoading) {
      createRipple(event);
      onClick?.(event);
    }
  };

  return (
    <motion.button
      ref={buttonRef}
      className={cn(buttonStyles({ variant, size }), className)}
      variants={buttonVariants}
      initial="initial"
      whileHover={!disabled && !isLoading ? 'hover' : undefined}
      whileTap={!disabled && !isLoading ? 'tap' : undefined}
      disabled={disabled || isLoading}
      onClick={handleClick}
      {...props}
    >
      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ))}

      {/* Loading spinner */}
      {isLoading && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center bg-inherit"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{
              duration: 1,
              ease: 'linear',
              repeat: Infinity,
            }}
          />
        </motion.div>
      )}

      <span className={cn(isLoading && 'invisible')}>{children}</span>
    </motion.button>
  );
}
