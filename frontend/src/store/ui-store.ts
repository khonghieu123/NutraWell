import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface UIState {
  // Modal state
  isModalOpen: boolean;
  modalContent: React.ReactNode | null;
  openModal: (content: React.ReactNode) => void;
  closeModal: () => void;

  // Loading state
  isLoading: boolean;
  setLoading: (loading: boolean) => void;

  // Toast/notification state
  toasts: Array<{
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
  }>;
  addToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;

  // Sidebar state
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Filter drawer state (mobile)
  isFilterDrawerOpen: boolean;
  toggleFilterDrawer: () => void;
  setFilterDrawerOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    (set) => ({
      // Modal
      isModalOpen: false,
      modalContent: null,
      openModal: (content) =>
        set({ isModalOpen: true, modalContent: content }, false, 'openModal'),
      closeModal: () =>
        set({ isModalOpen: false, modalContent: null }, false, 'closeModal'),

      // Loading
      isLoading: false,
      setLoading: (loading) => set({ isLoading: loading }, false, 'setLoading'),

      // Toasts
      toasts: [],
      addToast: (message, type) =>
        set(
          (state) => ({
            toasts: [
              ...state.toasts,
              { id: Math.random().toString(36).substring(7), message, type },
            ],
          }),
          false,
          'addToast'
        ),
      removeToast: (id) =>
        set(
          (state) => ({
            toasts: state.toasts.filter((toast) => toast.id !== id),
          }),
          false,
          'removeToast'
        ),

      // Sidebar
      isSidebarOpen: false,
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen }), false, 'toggleSidebar'),
      setSidebarOpen: (open) => set({ isSidebarOpen: open }, false, 'setSidebarOpen'),

      // Filter drawer
      isFilterDrawerOpen: false,
      toggleFilterDrawer: () =>
        set(
          (state) => ({ isFilterDrawerOpen: !state.isFilterDrawerOpen }),
          false,
          'toggleFilterDrawer'
        ),
      setFilterDrawerOpen: (open) =>
        set({ isFilterDrawerOpen: open }, false, 'setFilterDrawerOpen'),
    }),
    { name: 'UIStore' }
  )
);
