export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  // Step 1: Account
  email: string;
  password: string;
  confirmPassword: string;
  // Step 2: Personal Info
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  // Step 3: Health Info (optional)
  bloodType?: string;
  allergies?: string;
  conditions?: string;
  medications?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ValidationHint {
  type: 'info' | 'warning' | 'success' | 'error';
  message: string;
  field?: string;
}

export interface AIHealthSuggestion {
  field: string;
  suggestions: string[];
  description: string;
}
