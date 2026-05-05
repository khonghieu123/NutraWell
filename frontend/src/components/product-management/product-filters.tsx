'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProductManagementStore } from '@/store/product-management-store';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '@/lib/product-api';

interface FilterChipProps {
  label: string;
  onRemove: () => void;
  color?: string;
}

function FilterChip({ label, onRemove, color = 'bg-cyan-500/20 text-cyan-400' }: FilterChipProps) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
        color
      )}
    >
      {label}
      <button
        onClick={onRemove}
        className="p-0.5 rounded-full hover:bg-black/10 transition-colors"
      >
        <X className="w-3 h-3" />
      </button>
    </motion.span>
  );
}

export function ProductFilters() {
  const {
    filters,
    setFilter,
    toggleCategoryFilter,
    clearFilters,
  } = useProductManagementStore();

  const [isOpen, setIsOpen] = React.useState(false);

  // Fetch categories from API
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const hasActiveFilters = filters.categories.length > 0;
  const activeFilterCount = filters.categories.length;

  return (
    <div className="space-y-3">
      {/* Search and Filter Toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
          {filters.search && (
            <button
              onClick={() => setFilter('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-white/5"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors',
            isOpen || hasActiveFilters
              ? 'border-primary bg-primary/5 text-cyan-400'
              : 'border-white/10 text-slate-300 hover:border-slate-300'
          )}
        >
          <Filter className="w-4 h-4" />
          Bộ lọc
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 text-xs bg-primary text-white rounded-full">
              {activeFilterCount}
            </span>
          )}
        </motion.button>

        {hasActiveFilters && (
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={clearFilters}
            className="text-sm text-slate-400 hover:text-slate-300 underline"
          >
            Xóa tất cả
          </motion.button>
        )}
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-slate-800/50 rounded-lg border border-white/10 space-y-4">
              {/* Categories from API */}
              <div>
                <h4 className="text-sm font-medium text-slate-300 mb-2">Danh mục</h4>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <motion.button
                      key={category.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleCategoryFilter(category.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                        filters.categories.includes(category.id)
                          ? 'bg-primary text-white'
                          : 'bg-slate-900/50 border border-white/10 text-slate-300 hover:border-primary hover:text-cyan-400'
                      )}
                    >
                      {category.name} ({category.productCount})
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hoạt Động Filter Chips */}
      <AnimatePresence mode="popLayout">
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-wrap gap-2"
          >
            {filters.categories.map((categoryId) => {
              const cat = categories.find((c) => c.id === categoryId);
              return (
                <FilterChip
                  key={`cat-${categoryId}`}
                  label={cat?.name ?? `#${categoryId}`}
                  onRemove={() => toggleCategoryFilter(categoryId)}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
