'use client';

import { FilterAccordion } from './filter-accordion';
import { FilterCheckbox } from './filter-checkbox';
import { FilterChips } from './filter-chips';
import { useProductFilters } from '@/hooks/use-product-filters';
import type { FilterOptions } from '@/types/filter';

interface FilterSidebarProps {
  filterOptions: FilterOptions;
}

export function FilterSidebar({ filterOptions }: FilterSidebarProps) {
  const {
    selectedCategories,
    inStock,
    toggleCategory,
    toggleInStock,
    activeFilters,
    clearFilters,
    removeFilter,
  } = useProductFilters();

  // Resolve category names for active filter chips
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
    <aside className="hidden lg:block w-72 flex-shrink-0">
      <div className="sticky top-24 space-y-6">
        <div className="glass-lg rounded-container p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">Bộ Lọc</h2>

          {/* Active Filter Chips */}
          {resolvedFilters.length > 0 && (
            <div className="mb-6">
              <FilterChips
                filters={resolvedFilters}
                onRemove={(filter) => removeFilter(filter.type, filter.value)}
                onClearAll={clearFilters}
              />
            </div>
          )}

          {/* Filter Accordion */}
          <FilterAccordion sections={accordionSections} />
        </div>

        {/* Results Summary */}
        <div className="glass rounded-container p-4 text-sm text-muted-foreground">
          {resolvedFilters.length > 0 ? (
            <p>
              Đang lọc với <span className="font-semibold text-primary">{resolvedFilters.length}</span>{' '}
              bộ lọc
            </p>
          ) : (
            <p>Duyệt tất cả sản phẩm</p>
          )}
        </div>
      </div>
    </aside>
  );
}
