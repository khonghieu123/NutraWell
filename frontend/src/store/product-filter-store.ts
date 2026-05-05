import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { SortOption } from '@/types/filter';

interface ProductFilterState {
  // Filters
  selectedCategories: number[];
  priceRange: [number, number];
  inStock: boolean;

  // Sorting
  sortBy: SortOption;

  // Pagination
  currentPage: number;
  itemsPerPage: number;

  // Actions
  toggleCategory: (categoryId: number) => void;
  setPriceRange: (range: [number, number]) => void;
  toggleInStock: () => void;
  setSortBy: (sort: SortOption) => void;
  setPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;
  clearFilters: () => void;
  removeFilter: (filterType: 'category' | 'inStock' | 'priceRange', value?: any) => void;
}

const initialPriceRange: [number, number] = [0, 10000000];

export const useProductFilterStore = create<ProductFilterState>()(
  devtools(
    (set) => ({
      // Initial state
      selectedCategories: [],
      priceRange: initialPriceRange,
      inStock: false,
      sortBy: 'newest',
      currentPage: 1,
      itemsPerPage: 20,

      // Toggle category
      toggleCategory: (categoryId) =>
        set(
          (state) => ({
            selectedCategories: state.selectedCategories.includes(categoryId)
              ? state.selectedCategories.filter((c) => c !== categoryId)
              : [...state.selectedCategories, categoryId],
            currentPage: 1,
          }),
          false,
          'toggleCategory'
        ),

      // Set price range
      setPriceRange: (range) =>
        set(
          {
            priceRange: range,
            currentPage: 1,
          },
          false,
          'setPriceRange'
        ),

      // Toggle in stock filter
      toggleInStock: () =>
        set(
          (state) => ({
            inStock: !state.inStock,
            currentPage: 1,
          }),
          false,
          'toggleInStock'
        ),

      // Set sort option
      setSortBy: (sort) =>
        set(
          {
            sortBy: sort,
            currentPage: 1,
          },
          false,
          'setSortBy'
        ),

      // Set current page
      setPage: (page) => set({ currentPage: page }, false, 'setPage'),

      // Set items per page
      setItemsPerPage: (count) => set({ itemsPerPage: count, currentPage: 1 }, false, 'setItemsPerPage'),

      // Clear all filters
      clearFilters: () =>
        set(
          {
            selectedCategories: [],
            priceRange: initialPriceRange,
            inStock: false,
            currentPage: 1,
          },
          false,
          'clearFilters'
        ),

      // Remove specific filter
      removeFilter: (filterType, value) =>
        set(
          (state) => {
            switch (filterType) {
              case 'category':
                return {
                  selectedCategories: state.selectedCategories.filter((c) => c !== value),
                  currentPage: 1,
                };
              case 'inStock':
                return {
                  inStock: false,
                  currentPage: 1,
                };
              case 'priceRange':
                return {
                  priceRange: initialPriceRange,
                  currentPage: 1,
                };
              default:
                return state;
            }
          },
          false,
          'removeFilter'
        ),
    }),
    { name: 'ProductFilterStore' }
  )
);
