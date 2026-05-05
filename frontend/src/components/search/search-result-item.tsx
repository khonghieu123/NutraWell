'use client';

import { motion } from 'framer-motion';
import {
  searchResultItemVariants,
  searchResultItemHover,
  searchAccentBarVariants,
} from '@/lib/motion';
import type { SearchResult } from '@/types/search';
import Link from 'next/link';

interface SearchResultItemProps {
  result: SearchResult;
  query: string;
  onClick?: () => void;
}

export function SearchResultItem({ result, query, onClick }: SearchResultItemProps) {
  // Highlight matched text in title
  const highlightText = (text: string, query: string) => {
    if (!query) return text;

    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => {
      if (part.toLowerCase() === query.toLowerCase()) {
        return (
          <span key={index} className="font-bold text-primary">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <motion.div variants={searchResultItemVariants} className="relative">
      <Link href={result.url} onClick={onClick}>
        <motion.div
          className="relative rounded-button p-4 cursor-pointer overflow-hidden"
          initial="initial"
          whileHover="hover"
          variants={searchResultItemHover}
        >
          {/* Left accent bar - animates in on hover */}
          <motion.div
            className="absolute left-0 top-0 bottom-0 w-1 bg-primary origin-top"
            variants={searchAccentBarVariants}
          />

          {/* Content */}
          <div className="relative pl-3">
            {/* Title with highlighted matched text */}
            <h3 className="text-base font-semibold text-foreground mb-1">
              {highlightText(result.title, query)}
            </h3>

            {/* Description */}
            <p className="text-sm text-muted-foreground line-clamp-2">
              {result.description}
            </p>

            {/* Category badge */}
            {result.category && (
              <div className="mt-2">
                <span className="inline-block px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                  {result.category}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
