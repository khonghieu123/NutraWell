'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedBorderProps {
  children: React.ReactNode;
  className?: string;
}

export function AnimatedBorder({ children, className }: AnimatedBorderProps): React.JSX.Element {
  return (
    <div className={cn('relative', className)}>
      {/* Animated gradient border */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-75"
        style={{
          background:
            'linear-gradient(90deg, #059669, #14b8a6, #06b6d4, #14b8a6, #059669)',
          backgroundSize: '200% 100%',
        }}
        animate={{
          backgroundPosition: ['0% 0%', '200% 0%'],
        }}
        transition={{
          duration: 4,
          ease: 'linear',
          repeat: Infinity,
        }}
      />

      {/* Content container */}
      <div className="relative m-[2px] rounded-2xl bg-background">
        {children}
      </div>
    </div>
  );
}
