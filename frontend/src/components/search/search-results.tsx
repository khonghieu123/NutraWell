'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  searchResultsPanelVariants,
  searchResultsStaggerContainer,
  sparkleRotateVariants,
} from '@/lib/motion';
import type { SearchResultSection } from '@/types/search';
import { SearchResultItem } from './search-result-item';
import { Sparkles } from 'lucide-react';

interface SearchResultsProps {
  sections: SearchResultSection[];
  query: string;
  onResultClick?: () => void;
}

export function SearchResults({ sections, query, onResultClick }: SearchResultsProps) {
  if (sections.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="glass-lg rounded-container p-6 mt-4 max-h-[70vh] overflow-y-auto"
        variants={searchResultsPanelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="space-y-6">
          {sections.map((section) => (
            <div key={section.id}>
              {/* Section Header */}
              <div className="flex items-center gap-2 mb-3">
                {section.isAISection && (
                  <motion.div
                    variants={sparkleRotateVariants}
                    animate="animate"
                    className="text-primary"
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                )}
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">
                  {section.title}
                </h3>
                <span className="text-xs text-muted-foreground">
                  ({section.results.length})
                </span>
              </div>

              {/* Results with stagger animation */}
              <motion.div
                variants={searchResultsStaggerContainer}
                initial="initial"
                animate="animate"
                className={
                  section.isAISection
                    ? 'space-y-2 p-3 rounded-button border-2 border-primary/30 bg-primary/5 glow-sm'
                    : 'space-y-2'
                }
              >
                {section.results.map((result) => (
                  <SearchResultItem
                    key={result.id}
                    result={result}
                    query={query}
                    onClick={onResultClick}
                  />
                ))}
              </motion.div>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
