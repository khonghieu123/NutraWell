'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';

interface GlassContainerProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  withNoise?: boolean;
  withGradient?: boolean;
}

export function GlassContainer({
  children,
  className,
  size = 'md',
  withNoise = true,
  withGradient = false,
  ...props
}: GlassContainerProps): React.JSX.Element {
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <motion.div
      className={cn(
        'glass rounded-container shadow-glass relative overflow-hidden',
        sizeClasses[size],
        withNoise && 'noise-texture',
        withGradient && 'gradient-overlay',
        className
      )}
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      exit="exit"
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  withNoise?: boolean;
}

export function GlassCard({
  children,
  className,
  hoverable = true,
  withNoise = true,
  ...props
}: GlassCardProps): React.JSX.Element {
  return (
    <motion.div
      className={cn(
        'glass rounded-card shadow-glass relative overflow-hidden p-6',
        withNoise && 'noise-texture',
        className
      )}
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover={
        hoverable
          ? {
              y: -4,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              transition: { duration: 0.2, ease: 'easeOut' },
            }
          : undefined
      }
      {...props}
    >
      {children}
    </motion.div>
  );
}
