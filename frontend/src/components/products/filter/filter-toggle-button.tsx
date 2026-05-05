'use client';

import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { useProductFilters } from '@/hooks/use-product-filters';

export function FilterToggleButton() {
  const { toggleFilterDrawer } = useUIStore();
  const { filterCount } = useProductFilters();

  return (
    <Button
      onClick={toggleFilterDrawer}
      variant="secondary"
      className="lg:hidden relative"
    >
      <SlidersHorizontal className="w-4 h-4 mr-2" />
      Filters
      {filterCount > 0 && (
        <span className="ml-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full font-semibold">
          {filterCount}
        </span>
      )}
    </Button>
  );
}
