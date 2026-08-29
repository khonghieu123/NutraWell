'use client';

import { useProductFilters } from '@/hooks/use-product-filters';
import type { FilterOptions } from '@/types/filter';
import { Filter, X, ChevronDown, Check, DollarSign, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterSidebarProps {
  filterOptions: FilterOptions;
}

export function FilterSidebar({ filterOptions }: FilterSidebarProps) {
  const {
    selectedCategories,
    inStock,
    priceRange,
    toggleCategory,
    toggleInStock,
    setPriceRange,
    activeFilters,
    clearFilters,
    removeFilter,
  } = useProductFilters();

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    categories: true,
    price: true,
    status: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Resolve category names for active filter chips
  const resolvedFilters = activeFilters.map((f) => {
    if (f.type === 'category') {
      const cat = filterOptions.categories.find((c) => c.id === f.value);
      return { ...f, label: cat ? cat.name : `#${f.value}` };
    }
    return f;
  });

  const priceRanges = [
    { label: 'Tất cả giá', value: [0, 10000000] as [number, number] },
    { label: 'Dưới 100.000₫', value: [0, 100000] as [number, number] },
    { label: '100.000₫ - 300.000₫', value: [100000, 300000] as [number, number] },
    { label: '300.000₫ - 500.000₫', value: [300000, 500000] as [number, number] },
    { label: 'Trên 500.000₫', value: [500000, 10000000] as [number, number] },
  ];

  return (
    <aside className="hidden lg:block w-[280px] flex-shrink-0">
      <div className="sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto pr-2 pb-8 scrollbar-thin scrollbar-thumb-emerald-200 hover:scrollbar-thumb-emerald-300 space-y-5">
        
        {/* Header & Active Filters */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                <Filter className="w-4 h-4 text-emerald-600" />
              </div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide">Bộ Lọc</h2>
            </div>
            {resolvedFilters.length > 0 && (
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors bg-rose-50 px-2.5 py-1 rounded-md"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          {/* Chips */}
          <AnimatePresence>
            {resolvedFilters.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-2 pt-2 border-t border-slate-100"
              >
                {resolvedFilters.map((filter, idx) => (
                  <motion.div
                    key={`${filter.type}-${filter.value}-${idx}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-xs font-medium text-emerald-700"
                  >
                    <span>{filter.label}</span>
                    <button
                      onClick={() => removeFilter(filter.type, filter.value)}
                      className="p-0.5 hover:bg-emerald-200/50 rounded-full transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Categories Section */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
          <button 
            onClick={() => toggleSection('categories')}
            className="w-full px-5 py-4 flex items-center justify-between bg-slate-50/50 hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-slate-400" />
              <span className="font-bold text-sm text-slate-800">Danh Mục Sản Phẩm</span>
            </div>
            <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform duration-300", expandedSections.categories && "rotate-180")} />
          </button>
          
          <AnimatePresence>
            {expandedSections.categories && (
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-5 space-y-3">
                  {filterOptions.categories.map((category) => {
                    const isChecked = selectedCategories.includes(category.id);
                    return (
                      <label 
                        key={category.id} 
                        className="flex items-center justify-between cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={isChecked}
                          onChange={() => toggleCategory(category.id)}
                        />
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200",
                            isChecked 
                              ? "bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-500/20" 
                              : "border-slate-300 bg-white group-hover:border-emerald-400"
                          )}>
                            <Check className={cn("w-3.5 h-3.5 text-white transition-opacity", isChecked ? "opacity-100" : "opacity-0")} />
                          </div>
                          <span className={cn(
                            "text-sm font-medium transition-colors duration-200",
                            isChecked ? "text-emerald-700" : "text-slate-600 group-hover:text-slate-900"
                          )}>
                            {category.name}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                          {category.count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Price Section */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
          <button 
            onClick={() => toggleSection('price')}
            className="w-full px-5 py-4 flex items-center justify-between bg-slate-50/50 hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-slate-400" />
              <span className="font-bold text-sm text-slate-800">Khoảng Giá</span>
            </div>
            <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform duration-300", expandedSections.price && "rotate-180")} />
          </button>
          
          <AnimatePresence>
            {expandedSections.price && (
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-5 space-y-2">
                  {priceRanges.map((range, idx) => {
                    const isActive = priceRange[0] === range.value[0] && priceRange[1] === range.value[1];
                    return (
                      <button
                        key={idx}
                        onClick={() => setPriceRange(range.value)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                          isActive 
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-700 shadow-sm" 
                            : "bg-transparent border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        )}
                      >
                        <div className={cn(
                          "w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                          isActive ? "border-emerald-500" : "border-slate-300"
                        )}>
                          {isActive && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                        </div>
                        <span className="text-sm font-medium">{range.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status Section */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5">
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="font-bold text-sm text-slate-800">Chỉ hiện sản phẩm còn hàng</span>
            <div className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={inStock}
                onChange={toggleInStock}
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </div>
          </label>
        </div>

      </div>
    </aside>
  );
}
