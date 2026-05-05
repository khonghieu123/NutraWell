'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { fadeIn, tableRowStaggerContainer, tableRowVariants, sparkleRotateVariants } from '@/lib/motion';
import { useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/utils';

interface AIInfoRow {
  label: string;
  value: string;
  highlight?: boolean;
}

interface AIInfoTableProps {
  title?: string;
  rows: AIInfoRow[];
  className?: string;
}

export function AIInfoTable({
  title = 'AI Recommendations',
  rows,
  className,
}: AIInfoTableProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { triggerOnce: true, threshold: 0.2 });

  return (
    <motion.div
      ref={ref}
      className={cn('glass rounded-container p-6', className)}
      variants={fadeIn}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
    >
      {/* Header with AI badge */}
      <div className="flex items-center gap-2 mb-4">
        <motion.div
          variants={sparkleRotateVariants}
          animate={isInView ? 'animate' : 'initial'}
          className="text-primary"
        >
          <Sparkles className="w-5 h-5" />
        </motion.div>
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded-full">
          AI
        </span>
      </div>

      {/* Table with staggered rows */}
      <motion.div
        className="border border-border rounded-button overflow-hidden"
        variants={tableRowStaggerContainer}
        initial="initial"
        animate={isInView ? 'animate' : 'initial'}
      >
        {rows.map((row, index) => (
          <motion.div
            key={index}
            className={cn(
              'flex items-center justify-between p-4',
              index !== rows.length - 1 && 'border-b border-border',
              row.highlight && 'bg-primary/5'
            )}
            variants={tableRowVariants}
          >
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span
              className={cn(
                'text-sm font-medium',
                row.highlight ? 'text-primary' : 'text-foreground'
              )}
            >
              {row.value}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
