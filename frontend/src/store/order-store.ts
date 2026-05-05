import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderTimeline {
  status: 'ordered' | 'processing' | 'shipped' | 'delivered';
  date: string;
  description: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  total: number;
  status: 'ordered' | 'processing' | 'shipped' | 'delivered';
  items: OrderItem[];
  timeline: OrderTimeline[];
  shippingAddress: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethod: string;
}

interface OrderStore {
  orders: Order[];
  addOrder: (orderData: {
    items: OrderItem[];
    total: number;
    shippingAddress: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: string;
  }) => Order;
  getOrders: () => Order[];
  getOrderById: (id: string) => Order | undefined;
  clearOrders: () => void;
}

function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `DH-${year}${month}-${random}`;
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatDateTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDate(date)} ${hours}:${minutes}`;
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (orderData) => {
        const now = new Date();
        const newOrder: Order = {
          id: `order-${Date.now()}`,
          orderNumber: generateOrderNumber(),
          date: formatDateTime(now),
          total: orderData.total,
          status: 'ordered',
          items: orderData.items,
          shippingAddress: orderData.shippingAddress,
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
          customerEmail: orderData.customerEmail,
          paymentMethod: orderData.paymentMethod,
          timeline: [
            {
              status: 'ordered',
              date: formatDateTime(now),
              description: 'Đơn hàng đã được đặt thành công',
            },
          ],
        };

        set((state) => ({
          orders: [newOrder, ...state.orders],
        }));

        // Simulate order processing after 3 seconds
        setTimeout(() => {
          set((state) => ({
            orders: state.orders.map((o) =>
              o.id === newOrder.id
                ? {
                    ...o,
                    status: 'processing' as const,
                    timeline: [
                      ...o.timeline,
                      {
                        status: 'processing' as const,
                        date: formatDateTime(new Date()),
                        description: 'Đơn hàng đã được xác nhận và đang xử lý',
                      },
                    ],
                  }
                : o
            ),
          }));
        }, 3000);

        return newOrder;
      },

      getOrders: () => get().orders,

      getOrderById: (id) => get().orders.find((o) => o.id === id),

      clearOrders: () => set({ orders: [] }),
    }),
    {
      name: 'order-history',
    }
  )
);
