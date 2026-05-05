export interface FilterOptions {
  categories: CategoryOption[];
  priceRange: {
    min: number;
    max: number;
  };
}

export interface CategoryOption {
  id: number;
  name: string;
  count: number;
}

export type SortOption =
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'newest'
  | 'popular';

export interface ActiveFilter {
  type: 'category' | 'inStock' | 'priceRange';
  value: any;
  label: string;
}
