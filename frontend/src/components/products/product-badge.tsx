'use client';

import { motion } from 'framer-motion';
import { badgePulseVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface ProductBadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'ai' | 'discount' | 'new' | 'sale';
}

export function ProductBadge({ children, className, variant = 'ai' }: ProductBadgeProps) {
  const variantStyles = {
    ai: 'bg-primary text-white',
    discount: 'bg-red-500 text-white',
    new: 'bg-blue-500 text-white',
    sale: 'bg-orange-500 text-white',
  };

  return (
    <motion.div
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg',
        variantStyles[variant],
        className
      )}
      variants={variant === 'ai' ? badgePulseVariants : undefined}
      animate={variant === 'ai' ? 'animate' : undefined}
    >
      {variant === 'ai' && <Sparkles className="w-3 h-3" />}
      {children}
    </motion.div>
  );
}
