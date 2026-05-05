export type ProductStatus = 'active' | 'inactive' | 'draft' | 'out_of_stock';

export interface ProductManagement {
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

export interface ProductFilter {
  categories: number[];
  search: string;
}

export interface BatchAction {
  type: 'delete';
}
