'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { accordionVariants, chevronVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface ProductAccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
  defaultExpanded?: boolean;
}

interface ProductAccordionProps {
  sections: ProductAccordionSection[];
  className?: string;
}

export function ProductAccordion({ sections, className }: ProductAccordionProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const defaultExpanded = new Set<string>();
    sections.forEach((section) => {
      if (section.defaultExpanded) {
        defaultExpanded.add(section.id);
      }
    });
    return defaultExpanded;
  });

  const toggleSection = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className={cn('space-y-2', className)}>
      {sections.map((section) => {
        const isExpanded = expandedIds.has(section.id);

        return (
          <div
            key={section.id}
            className="glass rounded-button overflow-hidden"
          >
            {/* Header */}
            <button
              type="button"
              className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
              onClick={() => toggleSection(section.id)}
              aria-expanded={isExpanded}
            >
              <span className="font-semibold text-foreground">{section.title}</span>
              <motion.div
                variants={chevronVariants}
                initial={false}
                animate={isExpanded ? 'expanded' : 'collapsed'}
              >
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              </motion.div>
            </button>

            {/* Content */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  variants={accordionVariants}
                  initial="collapsed"
                  animate="expanded"
                  exit="collapsed"
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 text-muted-foreground">
                    {section.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
