'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';

interface CardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  withGlow?: boolean;
}

export function Card({
  children,
  className,
  hoverable = true,
  withGlow = false,
  ...props
}: CardProps): React.JSX.Element {
  return (
    <motion.div
      className={cn(
        'bg-slate-900/50 backdrop-blur-sm rounded-card p-6 shadow-lg shadow-emerald-500/5 relative overflow-hidden',
        'border border-white/[0.08]',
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
              boxShadow: withGlow
                ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 24px rgba(5, 150, 105, 0.3)'
                : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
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

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps): React.JSX.Element {
  return <div className={cn('mb-4', className)}>{children}</div>;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function CardTitle({ children, className }: CardTitleProps): React.JSX.Element {
  return <h3 className={cn('text-2xl font-bold text-white', className)}>{children}</h3>;
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function CardDescription({ children, className }: CardDescriptionProps): React.JSX.Element {
  return <p className={cn('text-slate-400', className)}>{children}</p>;
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps): React.JSX.Element {
  return <div className={cn('', className)}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps): React.JSX.Element {
  return <div className={cn('mt-6 flex items-center gap-4', className)}>{children}</div>;
}
