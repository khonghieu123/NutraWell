'use client';

import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { slideUpVariants, backdropVariants } from '@/lib/motion';
import { useUIStore } from '@/store/ui-store';
import { FilterAccordion } from './filter-accordion';
import { FilterCheckbox } from './filter-checkbox';
import { FilterChips } from './filter-chips';
import { useProductFilters } from '@/hooks/use-product-filters';
import type { FilterOptions } from '@/types/filter';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface FilterDrawerProps {
  filterOptions: FilterOptions;
}

export function FilterDrawer({ filterOptions }: FilterDrawerProps) {
  const { isFilterDrawerOpen, setFilterDrawerOpen } = useUIStore();
  const {
    selectedCategories,
    inStock,
    toggleCategory,
    toggleInStock,
    activeFilters,
    clearFilters,
    removeFilter,
  } = useProductFilters();

  // Resolve category names for chips
  const resolvedFilters = activeFilters.map((f) => {
    if (f.type === 'category') {
      const cat = filterOptions.categories.find((c) => c.id === f.value);
      return { ...f, label: cat ? cat.name : `#${f.value}` };
    }
    return f;
  });

  const accordionSections = [
    {
      id: 'categories',
      title: 'Danh Mục',
      defaultExpanded: true,
      content: (
        <div className="space-y-1">
          {filterOptions.categories.map((category) => (
            <FilterCheckbox
              key={category.id}
              label={category.name}
              checked={selectedCategories.includes(category.id)}
              onChange={() => toggleCategory(category.id)}
              count={category.count}
            />
          ))}
        </div>
      ),
    },
    {
      id: 'availability',
      title: 'Tình trạng',
      defaultExpanded: false,
      content: (
        <div className="space-y-1">
          <FilterCheckbox
            label="Còn hàng"
            checked={inStock}
            onChange={toggleInStock}
          />
        </div>
      ),
    },
  ];

  return (
    <Dialog.Root open={isFilterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
      <Dialog.Portal>
        <AnimatePresence>
          {isFilterDrawerOpen && (
            <>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 bg-black/50 z-40"
                  variants={backdropVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild forceMount>
                <motion.div
                  className="fixed inset-x-0 bottom-0 z-50 bg-background rounded-t-container max-h-[90vh] flex flex-col"
                  variants={slideUpVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <div className="flex items-center justify-between p-6 border-b border-border">
                    <Dialog.Title className="text-xl font-bold">
                      Bộ Lọc
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        className="p-2 hover:bg-muted rounded-button transition-colors"
                        aria-label="Close"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {resolvedFilters.length > 0 && (
                      <FilterChips
                        filters={resolvedFilters}
                        onRemove={(filter) => removeFilter(filter.type, filter.value)}
                        onClearAll={clearFilters}
                      />
                    )}
                    <FilterAccordion sections={accordionSections} />
                  </div>

                  <div className="p-6 border-t border-border bg-background">
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={() => setFilterDrawerOpen(false)}
                    >
                      Áp Dụng Bộ Lọc
                      {resolvedFilters.length > 0 && ` (${resolvedFilters.length})`}
                    </Button>
                  </div>
                </motion.div>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
