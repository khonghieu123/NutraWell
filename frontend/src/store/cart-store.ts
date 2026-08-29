import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PromoCode, CartSummary } from '@/types/cart';
import { fetchCartApi, addToCartApi, updateCartItemQuantityApi, clearCartApi } from '@/lib/cart-api';

interface CartStore {
  items: CartItem[];
  promoCode: PromoCode | null;
  isLoading: boolean;
  error: string | null;
  
  // Hành động đồng bộ với backend
  fetchCart: () => Promise<void>;
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromoCode: () => void;
  clearCart: () => Promise<void>;
  getCartSummary: () => CartSummary;
}

// Mock promo codes for demo
const VALID_PROMO_CODES: Record<string, PromoCode> = {
  'SAVE10': { code: 'SAVE10', discount: 10, type: 'percentage' },
  'SAVE20': { code: 'SAVE20', discount: 20, type: 'percentage' },
  'FLAT50': { code: 'FLAT50', discount: 50, type: 'fixed' },
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      promoCode: null,
      isLoading: false,
      error: null,

      fetchCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const cartDto = await fetchCartApi();
          const items: CartItem[] = cartDto.items.map(dto => ({
            id: String(dto.productId),
            productId: String(dto.productId),
            name: dto.productName,
            price: dto.price,
            image: dto.productImage,
            quantity: dto.quantity
          }));
          set({ items, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      addItem: async (item) => {
        set({ isLoading: true, error: null });
        try {
          const quantity = item.quantity || 1;
          const cartDto = await addToCartApi(Number(item.productId), quantity);
          
          const items: CartItem[] = cartDto.items.map(dto => ({
            id: String(dto.productId),
            productId: String(dto.productId),
            name: dto.productName,
            price: dto.price,
            image: dto.productImage,
            quantity: dto.quantity
          }));
          
          set({ items, isLoading: false });
        } catch (error) {
          // Fallback if API fails, update local state
          set((state) => {
            const existingItem = state.items.find((i) => i.id === item.id);
            if (existingItem) {
              return {
                items: state.items.map((i) =>
                  i.id === item.id
                    ? { ...i, quantity: i.quantity + (item.quantity || 1) }
                    : i
                ),
                isLoading: false,
                error: (error as Error).message
              };
            }
            return {
              items: [...state.items, { ...item, quantity: item.quantity || 1 }],
              isLoading: false,
              error: (error as Error).message
            };
          });
        }
      },

      removeItem: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const cartDto = await updateCartItemQuantityApi(Number(id), 0);
          const items: CartItem[] = cartDto.items.map(dto => ({
            id: String(dto.productId),
            productId: String(dto.productId),
            name: dto.productName,
            price: dto.price,
            image: dto.productImage,
            quantity: dto.quantity
          }));
          set({ items, isLoading: false });
        } catch (error) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== id),
            isLoading: false,
            error: (error as Error).message
          }));
        }
      },

      updateQuantity: async (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({ isLoading: true, error: null });
        try {
          const cartDto = await updateCartItemQuantityApi(Number(id), quantity);
          const items: CartItem[] = cartDto.items.map(dto => ({
            id: String(dto.productId),
            productId: String(dto.productId),
            name: dto.productName,
            price: dto.price,
            image: dto.productImage,
            quantity: dto.quantity
          }));
          set({ items, isLoading: false });
        } catch (error) {
          set((state) => ({
            items: state.items.map((item) =>
              item.id === id ? { ...item, quantity } : item
            ),
            isLoading: false,
            error: (error as Error).message
          }));
        }
      },

      applyPromoCode: async (code) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));

        const promoCode = VALID_PROMO_CODES[code.toUpperCase()];
        if (promoCode) {
          set({ promoCode });
          return true;
        }
        return false;
      },

      removePromoCode: () => {
        set({ promoCode: null });
      },

      clearCart: async () => {
        try {
          await clearCartApi();
          set({ items: [], promoCode: null });
        } catch (error) {
          set({ items: [], promoCode: null, error: (error as Error).message });
        }
      },

      getCartSummary: () => {
        const state = get();
        const subtotal = state.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );

        let discount = 0;
        if (state.promoCode) {
          if (state.promoCode.type === 'percentage') {
            discount = (subtotal * state.promoCode.discount) / 100;
          } else {
            discount = state.promoCode.discount;
          }
        }

        const total = Math.max(0, subtotal - discount);

        return { subtotal, discount, total };
      },
    }),
    {
      name: 'shopping-cart',
    }
  )
);
