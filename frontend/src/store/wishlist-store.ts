import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  inStock: boolean;
  isAISuggested: boolean;
}

interface WishlistStore {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  toggleItem: (item: WishlistItem) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

// Default items for demo
const defaultItems: WishlistItem[] = [
  { id: '1', name: 'Whey Protein Isolate Cao Cấp', price: 999000, originalPrice: 1399000, image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&h=400&fit=crop', inStock: true, isAISuggested: true },
  { id: '2', name: 'Omega-3 Dầu Cá Viên Nang', price: 499000, image: 'https://images.unsplash.com/photo-1550572017-4272f0b90040?w=400&h=400&fit=crop', inStock: true, isAISuggested: false },
  { id: '3', name: 'Vitamin Tổng Hợp Hàng Ngày', price: 399000, originalPrice: 599000, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop', inStock: true, isAISuggested: true },
  { id: '4', name: 'Pre-Workout Tăng Năng Lượng', price: 699000, image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&h=400&fit=crop', inStock: false, isAISuggested: false },
];

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: defaultItems,

      addItem: (item) => {
        set((state) => {
          if (state.items.some((i) => i.id === item.id)) return state;
          return { items: [...state.items, item] };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      toggleItem: (item) => {
        const exists = get().items.some((i) => i.id === item.id);
        if (exists) {
          get().removeItem(item.id);
        } else {
          get().addItem(item);
        }
      },

      isInWishlist: (id) => {
        return get().items.some((item) => item.id === id);
      },

      clearWishlist: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'wishlist',
    }
  )
);
