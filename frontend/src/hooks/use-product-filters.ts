'use client';

import { useProductFilterStore } from '@/store/product-filter-store';
import type { ActiveFilter } from '@/types/filter';
import { useMemo } from 'react';

export function useProductFilters() {
  const {
    selectedCategories,
    priceRange,
    inStock,
    sortBy,
    currentPage,
    itemsPerPage,
    toggleCategory,
    setPriceRange,
    toggleInStock,
    setSortBy,
    setPage,
    setItemsPerPage,
    clearFilters,
    removeFilter,
  } = useProductFilterStore();

  // Generate active filters array for chips display
  const activeFilters = useMemo<ActiveFilter[]>(() => {
    const filters: ActiveFilter[] = [];

    // Category filters will be resolved to names outside this hook
    selectedCategories.forEach((categoryId) => {
      filters.push({
        type: 'category',
        value: categoryId,
        label: `Category #${categoryId}`,
      });
    });

    // In stock filter
    if (inStock) {
      filters.push({
        type: 'inStock',
        value: true,
        label: 'Còn hàng',
      });
    }

    // Price range filter (if not default)
    if (priceRange[0] !== 0 || priceRange[1] !== 10000000) {
      filters.push({
        type: 'priceRange',
        value: priceRange,
        label: `${priceRange[0].toLocaleString('vi-VN')}₫ - ${priceRange[1].toLocaleString('vi-VN')}₫`,
      });
    }

    return filters;
  }, [selectedCategories, inStock, priceRange]);

  // Check if any filters are active
  const hasActiveFilters = activeFilters.length > 0;
  const filterCount = activeFilters.length;

  return {
    selectedCategories,
    priceRange,
    inStock,
    sortBy,
    currentPage,
    itemsPerPage,
    toggleCategory,
    setPriceRange,
    toggleInStock,
    setSortBy,
    setPage,
    setItemsPerPage,
    clearFilters,
    removeFilter,
    activeFilters,
    hasActiveFilters,
    filterCount,
  };
}
