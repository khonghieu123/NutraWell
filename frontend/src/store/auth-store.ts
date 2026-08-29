import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  loginApi,
  registerApi,
  getMeApi,
  updateProfileApi,
  changePasswordApi,
  type UserData,
  type UpdateProfilePayload,
  type ChangePasswordPayload,
} from '@/lib/auth-api';

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN' | string;
}

function mapUserData(data: UserData): User {
  return {
    id: data.id,
    email: data.email,
    fullName: data.fullName,
    phone: data.phone || undefined,
    avatar: data.avatarUrl || undefined,
    role: data.role,
  };
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { email: string; password: string; fullName: string; phone: string }) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
  fetchMe: () => Promise<void>;
  updateProfile: (data: UpdateProfilePayload) => Promise<boolean>;
  changePassword: (data: ChangePasswordPayload) => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, _get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await loginApi({ email, password });

          // Save JWT token
          localStorage.setItem('auth-token', response.token);

          const user = mapUserData(response.user);
          set({ user, isAuthenticated: true, isLoading: false, error: null });

          // Set cookie for middleware
          if (typeof document !== 'undefined') {
            document.cookie = `auth-token=${response.token}; path=/`; // Session cookie
          }

          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Đăng nhập thất bại';
          set({ isLoading: false, error: message });
          return false;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await registerApi({
            email: data.email,
            password: data.password,
            fullName: data.fullName,
            phone: data.phone || undefined,
          });

          // Save JWT token
          localStorage.setItem('auth-token', response.token);

          const user = mapUserData(response.user);
          set({ user, isAuthenticated: true, isLoading: false, error: null });

          if (typeof document !== 'undefined') {
            document.cookie = `auth-token=${response.token}; path=/`; // Session cookie
          }

          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Đăng ký thất bại';
          set({ isLoading: false, error: message });
          return false;
        }
      },

      logout: () => {
        localStorage.removeItem('auth-token');
        set({ user: null, isAuthenticated: false, error: null });

        if (typeof document !== 'undefined') {
          document.cookie = 'auth-token=; path=/; max-age=0';
        }
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },

      fetchMe: async () => {
        const token = localStorage.getItem('auth-token');
        if (!token) {
          set({ user: null, isAuthenticated: false });
          return;
        }

        try {
          const userData = await getMeApi();
          set({ user: mapUserData(userData), isAuthenticated: true });
        } catch {
          // Token expired or invalid
          localStorage.removeItem('auth-token');
          set({ user: null, isAuthenticated: false });
          if (typeof document !== 'undefined') {
            document.cookie = 'auth-token=; path=/; max-age=0';
          }
        }
      },

      updateProfile: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const userData = await updateProfileApi(data);
          set({ user: mapUserData(userData), isLoading: false, error: null });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Cập nhật thất bại';
          set({ isLoading: false, error: message });
          return false;
        }
      },

      changePassword: async (data) => {
        set({ isLoading: true, error: null });
        try {
          await changePasswordApi(data);
          set({ isLoading: false, error: null });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Đổi mật khẩu thất bại';
          set({ isLoading: false, error: message });
          return false;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => sessionStorage), // S- d_ng sessionStorage ` trAnh t `Tng `ng nh-p li
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
