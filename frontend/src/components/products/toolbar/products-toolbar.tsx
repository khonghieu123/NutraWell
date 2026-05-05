'use client';

import { SortDropdown } from './sort-dropdown';
import { ResultsCount } from './results-count';
import { Pagination } from './pagination';
import { FilterToggleButton } from '../filter/filter-toggle-button';

interface ProductsToolbarProps {
  totalProducts: number;
  currentStart: number;
  currentEnd: number;
  totalPages: number;
}

export function ProductsToolbar({
  totalProducts,
  currentStart,
  currentEnd,
  totalPages,
}: ProductsToolbarProps) {
  return (
    <div className="space-y-4">
      {/* Top Row: Filter Button (mobile) + Sort + Results Count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: Filter Button (mobile/tablet) + Results Count */}
        <div className="flex items-center gap-4 flex-wrap">
          <FilterToggleButton />
          <ResultsCount
            start={currentStart}
            end={currentEnd}
            total={totalProducts}
          />
        </div>

        {/* Right: Sort Dropdown */}
        <SortDropdown />
      </div>

      {/* Bottom Row: Pagination (centered on desktop) */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
