'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { accordionVariants, chevronVariants } from '@/lib/motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface FilterAccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
  defaultExpanded?: boolean;
}

interface FilterAccordionProps {
  sections: FilterAccordionSection[];
  className?: string;
}

export function FilterAccordion({ sections, className }: FilterAccordionProps) {
  const [expanded, setExpanded] = useState<string[]>(
    sections.filter((s) => s.defaultExpanded).map((s) => s.id)
  );

  const toggleSection = (id: string) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  return (
    <div className={cn('space-y-2', className)}>
      {sections.map((section) => {
        const isExpanded = expanded.includes(section.id);

        return (
          <div key={section.id} className="border-b border-border pb-2">
            {/* Accordion Header */}
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between py-3 text-left group"
            >
              <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                {section.title}
              </span>
              <motion.div
                variants={chevronVariants}
                animate={isExpanded ? 'expanded' : 'collapsed'}
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </motion.div>
            </button>

            {/* Accordion Content */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  variants={accordionVariants}
                  initial="collapsed"
                  animate="expanded"
                  exit="collapsed"
                  className="overflow-hidden"
                >
                  <div className="pb-2">{section.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
