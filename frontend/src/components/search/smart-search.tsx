'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X, Sparkles } from 'lucide-react';
import {
  searchBackdropVariants,
  searchResultsPanelVariants,
  searchResultsStaggerContainer,
  searchResultItemVariants,
  searchResultItemHover,
  searchAccentBarVariants,
  sparkleRotateVariants,
  clearButtonVariants,
  fadeIn,
} from '@/lib/motion';
import type { SearchResult, SearchResultSection } from '@/types/search';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface SmartSearchProps {
  onSearch?: (query: string) => Promise<SearchResultSection[]>;
  placeholder?: string;
  className?: string;
}

// Default mock search function
const defaultSearch = async (query: string): Promise<SearchResultSection[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  if (!query.trim()) return [];
  return [{
    id: 'products',
    title: 'Sản phẩm',
    isAISection: false,
    results: [
      { id: '1', title: 'Whey Protein Isolate Cao Cấp', description: 'Whey protein phân lập chất lượng cao', url: '/products/1', category: 'Protein' },
      { id: '2', title: 'Omega-3 Dầu Cá Viên Nang', description: 'Axit béo omega-3 tinh khiết', url: '/products/2', category: 'Vitamin' },
    ].filter(r => r.title.toLowerCase().includes(query.toLowerCase()))
  }];
};

export function SmartSearch({
  onSearch,
  placeholder = 'Tìm kiếm sản phẩm, thương hiệu, danh mục...',
  className,
}: SmartSearchProps) {
  const searchFn = onSearch || defaultSearch;
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sections, setSections] = useState<SearchResultSection[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [clearRotate, setClearRotate] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Focus input when overlay opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Debounced search
  const debouncedSearch = useCallback(
    (searchQuery: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (!searchQuery.trim()) {
        setSections([]);
        setHasSearched(false);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      debounceRef.current = setTimeout(async () => {
        try {
          const results = await searchFn(searchQuery);
          setSections(results);
          setHasSearched(true);
        } catch {
          setSections([]);
        } finally {
          setIsLoading(false);
        }
      }, 300);
    },
    [searchFn]
  );

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };

  // Handle clear button
  const handleClear = () => {
    setClearRotate(true);
    setTimeout(() => {
      setQuery('');
      setSections([]);
      setHasSearched(false);
      setClearRotate(false);
      inputRef.current?.focus();
    }, 150);
  };

  // Handle close
  const handleClose = () => {
    setIsOpen(false);
    setQuery('');
    setSections([]);
    setHasSearched(false);
  };

  // Handle result click
  const handleResultClick = () => {
    handleClose();
  };

  // Highlight matched text
  const highlightText = (text: string, searchQuery: string) => {
    if (!searchQuery) return text;

    const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchQuery.toLowerCase()) {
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
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-button glass transition-all duration-200',
          'hover:bg-primary/5 hover:border-primary/30 focus:outline-none focus-ring',
          className
        )}
      >
        <Search className="w-5 h-5 text-muted-foreground" />
        <span className="text-muted-foreground hidden sm:inline">{placeholder}</span>
      </button>

      {/* Fullscreen Overlay Dialog */}
      <Dialog.Root open={isOpen} onOpenChange={handleClose}>
        <Dialog.Portal>
          <AnimatePresence>
            {isOpen && (
              <>
                {/* Backdrop with blur and darken */}
                <Dialog.Overlay asChild forceMount>
                  <motion.div
                    className="fixed inset-0 bg-black/60 z-50"
                    variants={searchBackdropVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{
                      backdropFilter: 'blur(12px)',
                      WebkitBackdropFilter: 'blur(12px)',
                    }}
                    onClick={handleClose}
                  />
                </Dialog.Overlay>

                {/* Content */}
                <Dialog.Content asChild forceMount>
                  <motion.div
                    className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="pointer-events-auto w-full max-w-3xl">
                      {/* Search Input Container */}
                      <motion.div
                        className="glass-lg rounded-container p-2 shadow-large"
                        initial={{ scale: 0.95, y: -20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: -20 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                      >
                        <div className="relative flex items-center">
                          {/* Search Icon or Loading Spinner */}
                          <div className="absolute left-4 flex items-center justify-center">
                            <AnimatePresence mode="wait">
                              {isLoading ? (
                                <motion.div
                                  key="spinner"
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  transition={{ duration: 0.15 }}
                                  className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"
                                />
                              ) : (
                                <motion.div
                                  key="icon"
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  transition={{ duration: 0.15 }}
                                >
                                  <Search className="w-5 h-5 text-muted-foreground" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Input */}
                          <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={handleInputChange}
                            placeholder={placeholder}
                            className="w-full py-4 pl-12 pr-12 bg-transparent text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
                          />

                          {/* Clear Button */}
                          <AnimatePresence>
                            {query && (
                              <motion.button
                                variants={clearButtonVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                onClick={handleClear}
                                className="absolute right-4 p-1.5 rounded-full hover:bg-muted/50 transition-colors"
                              >
                                <motion.div
                                  animate={{ rotate: clearRotate ? 180 : 0 }}
                                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                                >
                                  <X className="w-5 h-5 text-muted-foreground" />
                                </motion.div>
                              </motion.button>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>

                      {/* Results Panel */}
                      <AnimatePresence>
                        {(sections.length > 0 || (hasSearched && !isLoading)) && (
                          <motion.div
                            className="glass-lg rounded-container p-6 mt-4 max-h-[60vh] overflow-y-auto"
                            variants={searchResultsPanelVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                          >
                            {sections.length > 0 ? (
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
                                        <SearchResultItemInline
                                          key={result.id}
                                          result={result}
                                          query={query}
                                          highlightText={highlightText}
                                          onClick={handleResultClick}
                                        />
                                      ))}
                                    </motion.div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              /* Empty State */
                              <motion.div
                                className="flex flex-col items-center justify-center py-12"
                                variants={fadeIn}
                                initial="initial"
                                animate="animate"
                              >
                                <Search className="w-12 h-12 text-muted-foreground/30 mb-4" />
                                <p className="text-muted-foreground text-lg">Không tìm thấy kết quả</p>
                                <p className="text-muted-foreground/70 text-sm mt-1">
                                  Thử điều chỉnh từ khóa tìm kiếm của bạn
                                </p>
                              </motion.div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </Dialog.Content>
              </>
            )}
          </AnimatePresence>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

// Inline search result item component
interface SearchResultItemInlineProps {
  result: SearchResult;
  query: string;
  highlightText: (text: string, query: string) => React.ReactNode;
  onClick?: () => void;
}

function SearchResultItemInline({
  result,
  query,
  highlightText,
  onClick,
}: SearchResultItemInlineProps) {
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
