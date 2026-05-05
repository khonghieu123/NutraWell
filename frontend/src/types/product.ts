// Product type matching the backend ProductDTO
export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  usageInstruction: string | null;
  price: number;
  originalPrice: number | null;
  thumbnailUrl: string | null;
  categoryId: number | null;
  categoryName: string;
  stock: number;
  aiScore: number;
  createdAt: string;
}

// Category type matching the backend CategoryDTO
export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  productCount: number;
}

// Price range
export interface PriceRange {
  min: number;
  max: number;
}

// Paginated response structure from backend
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// Search params for the search endpoint
export interface ProductSearchParams {
  keyword?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}
