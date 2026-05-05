import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PromoCode, CartSummary } from '@/types/cart';

interface CartStore {
  items: CartItem[];
  promoCode: PromoCode | null;
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromoCode: () => void;
  clearCart: () => void;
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

      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id);
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: i.quantity + (item.quantity || 1) }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { ...item, quantity: item.quantity || 1 }],
          };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        }));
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

      clearCart: () => {
        set({ items: [], promoCode: null });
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
