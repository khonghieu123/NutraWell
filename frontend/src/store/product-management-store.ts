import { create } from 'zustand';
import { ProductManagement, ProductFilter } from '@/types/product-management';
import { fetchAllProducts, createProduct as apiCreateProduct, updateProduct as apiUpdateProduct, deleteProduct as apiDeleteProduct } from '@/lib/product-api';

interface ProductManagementState {
  products: ProductManagement[];
  selectedProducts: number[];
  expandedProduct: number | null;
  editingProduct: number | null;
  isLoading: boolean;
  filters: ProductFilter;

  // Pagination
  currentPage: number;
  itemsPerPage: number;

  // Actions
  setProducts: (products: ProductManagement[]) => void;
  fetchProducts: () => Promise<void>;
  toggleSelectProduct: (id: number) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  setExpandedProduct: (id: number | null) => void;
  setEditingProduct: (id: number | null) => void;
  setLoading: (loading: boolean) => void;
  setPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;

  // Filter actions
  setFilter: <K extends keyof ProductFilter>(key: K, value: ProductFilter[K]) => void;
  toggleCategoryFilter: (categoryId: number) => void;
  clearFilters: () => void;

  // Product actions
  createProduct: (product: Record<string, unknown>) => Promise<void>;
  updateProduct: (id: number, updates: Record<string, unknown>) => Promise<void>;
  deleteProducts: (ids: number[]) => Promise<void>;
}

const defaultFilters: ProductFilter = {
  categories: [],
  search: '',
};

export const useProductManagementStore = create<ProductManagementState>((set, get) => ({
  products: [],
  selectedProducts: [],
  expandedProduct: null,
  editingProduct: null,
  isLoading: false,
  filters: defaultFilters,
  currentPage: 1,
  itemsPerPage: 10,

  setProducts: (products) => set({ products }),

  fetchProducts: async () => {
    set({ isLoading: true });
    try {
      const data = await fetchAllProducts();
      // Map API data to ProductManagement type
      const mapped: ProductManagement[] = data.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        usageInstruction: p.usageInstruction,
        price: p.price,
        originalPrice: p.originalPrice,
        thumbnailUrl: p.thumbnailUrl,
        categoryId: p.categoryId,
        categoryName: p.categoryName,
        stock: p.stock,
        aiScore: p.aiScore,
        createdAt: p.createdAt,
      }));
      set({ products: mapped, isLoading: false });
    } catch (error) {
      console.error('Error fetching products:', error);
      set({ isLoading: false });
    }
  },

  toggleSelectProduct: (id) => set((state) => ({
    selectedProducts: state.selectedProducts.includes(id)
      ? state.selectedProducts.filter((p) => p !== id)
      : [...state.selectedProducts, id],
  })),

  toggleSelectAll: () => set((state) => ({
    selectedProducts: state.selectedProducts.length === state.products.length
      ? []
      : state.products.map((p) => p.id),
  })),

  clearSelection: () => set({ selectedProducts: [] }),

  setExpandedProduct: (id) => set({ expandedProduct: id }),

  setEditingProduct: (id) => set({ editingProduct: id }),

  setLoading: (loading) => set({ isLoading: loading }),

  setPage: (page) => set({ currentPage: page }),

  setItemsPerPage: (count) => set({ itemsPerPage: count, currentPage: 1 }),

  setFilter: (key, value) => set((state) => ({
    filters: { ...state.filters, [key]: value },
    currentPage: 1,
  })),

  toggleCategoryFilter: (categoryId) => set((state) => ({
    filters: {
      ...state.filters,
      categories: state.filters.categories.includes(categoryId)
        ? state.filters.categories.filter((c) => c !== categoryId)
        : [...state.filters.categories, categoryId],
    },
    currentPage: 1,
  })),

  clearFilters: () => set({ filters: defaultFilters, currentPage: 1 }),

  createProduct: async (productData) => {
    try {
      const payload = {
        name: productData.name,
        slug: (productData.name as string)?.toLowerCase().replace(/\s+/g, '-'),
        categoryId: productData.categoryId,
        price: productData.price,
        originalPrice: productData.originalPrice,
        description: productData.description,
        thumbnailUrl: productData.thumbnailUrl,
        usageInstruction: productData.usageInstruction,
      };

      await apiCreateProduct(payload);
      get().fetchProducts();
    } catch (error) {
      console.error('Error creating product:', error);
    }
  },

  updateProduct: async (id, updates) => {
    try {
      const payload = {
        name: updates.name,
        categoryId: updates.categoryId,
        price: updates.price,
        originalPrice: updates.originalPrice,
        description: updates.description,
        thumbnailUrl: updates.thumbnailUrl,
        usageInstruction: updates.usageInstruction,
      };

      await apiUpdateProduct(id, payload);
      get().fetchProducts();
    } catch (error) {
      console.error('Error updating product:', error);
    }
  },

  deleteProducts: async (ids) => {
    try {
      await Promise.all(ids.map(id => apiDeleteProduct(id)));
      set((state) => ({
        products: state.products.filter((p) => !ids.includes(p.id)),
        selectedProducts: state.selectedProducts.filter((id) => !ids.includes(id)),
      }));
    } catch (error) {
      console.error('Error deleting products:', error);
    }
  },
}));

export function useFilteredProducts() {
  const { products, filters, currentPage, itemsPerPage } = useProductManagementStore();

  const filtered = products.filter((product) => {
    if (filters.search && !product.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.categories.length > 0 && product.categoryId != null && !filters.categories.includes(product.categoryId)) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  return {
    filtered,
    paginated,
    totalPages,
    totalItems: filtered.length,
    startIndex: startIndex + 1,
    endIndex: Math.min(startIndex + itemsPerPage, filtered.length),
  };
}
