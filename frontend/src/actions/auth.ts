'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { loginSchema, registerSchema } from '@/lib/validations/auth';

// ========================================================================================
// Server Actions — NutraWell Authentication
// ========================================================================================
// These run EXCLUSIVELY on the server. They:
//   1. Validate input with Zod
//   2. Call the Spring Boot backend
//   3. Set HTTP-Only cookies (inaccessible to JS — XSS-safe)
//   4. Perform RBAC-based smart routing via redirect()
//
// IMPORTANT: redirect() in Next.js throws a NEXT_REDIRECT error internally.
// It must be called OUTSIDE of try/catch blocks.
// ========================================================================================

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';
const COOKIE_NAME = 'nutrawell-session';
// const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days — currently using session cookies

// ── Types ──

export interface AuthActionState {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

interface BackendAuthResponse {
  token: string;
  type: string;
  user: {
    id: number;
    email: string;
    fullName: string;
    phone?: string;
    role: string;
    avatarUrl?: string;
  };
}

interface BackendErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}

// ── Session Helpers ──

interface SessionPayload {
  token: string;
  user: {
    id: number;
    email: string;
    fullName: string;
    role: string;
  };
}

async function setSession(data: BackendAuthResponse): Promise<void> {
  const cookieStore = await cookies();
  const session: SessionPayload = {
    token: data.token,
    user: {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.fullName,
      role: data.user.role,
    },
  };

  cookieStore.set(COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // maxAge removed to make it a session cookie
  });

  // Also set a non-httpOnly cookie for middleware route protection
  cookieStore.set('auth-token', data.token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // maxAge removed to make it a session cookie
  });
}

/**
 * Reads the current user session from the HTTP-Only cookie.
 * Safe to call from Server Components, Server Actions, and Route Handlers.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    return JSON.parse(sessionCookie.value) as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Determines the redirect path based on user role (RBAC Smart Routing).
 */
function getRedirectPath(role: string): string {
  switch (role) {
    case 'ROLE_ADMIN':
      return '/admin/dashboard';
    case 'ROLE_USER':
    default:
      return '/';
  }
}

// ========================================================================================
// LOGIN Server Action
// ========================================================================================

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  // 1. Extract and validate
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };
  const returnUrl = formData.get('returnUrl') as string;

  const validationResult = loginSchema.safeParse(rawData);

  if (!validationResult.success) {
    return {
      success: false,
      fieldErrors: validationResult.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // 2. Call Spring Boot backend
  let responseData: BackendAuthResponse;

  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validationResult.data),
      cache: 'no-store',
    });

    if (!response.ok) {
      const isJson = response.headers.get('content-type')?.includes('application/json');

      if (isJson) {
        const errorData = (await response.json()) as BackendErrorResponse;
        return {
          success: false,
          error: errorData.message || 'Email hoặc mật khẩu không đúng',
        };
      }

      return {
        success: false,
        error: 'Lỗi máy chủ: Không thể kết nối đến hệ thống.',
      };
    }

    responseData = (await response.json()) as BackendAuthResponse;
  } catch {
    return {
      success: false,
      error: 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.',
    };
  }

  // 3. Set session cookie
  await setSession(responseData);

  // 4. RBAC Smart Routing — redirect() throws internally, must be outside try/catch
  let redirectPath = getRedirectPath(responseData.user.role);
  if (returnUrl && returnUrl.startsWith('/')) {
    redirectPath = returnUrl;
  }
  redirect(redirectPath);
}

// ========================================================================================
// REGISTER Server Action
// ========================================================================================

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  // 1. Extract and validate
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    fullName: formData.get('fullName') as string,
    phone: (formData.get('phone') as string) || undefined,
  };

  const validationResult = registerSchema.safeParse(rawData);

  if (!validationResult.success) {
    return {
      success: false,
      fieldErrors: validationResult.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // 2. Call Spring Boot backend
  let responseData: BackendAuthResponse;

  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validationResult.data),
      cache: 'no-store',
    });

    if (!response.ok) {
      const isJson = response.headers.get('content-type')?.includes('application/json');

      if (isJson) {
        const errorData = (await response.json()) as BackendErrorResponse;
        return {
          success: false,
          error: errorData.message || 'Đăng ký thất bại',
        };
      }

      return {
        success: false,
        error: 'Lỗi máy chủ: Không thể kết nối đến hệ thống.',
      };
    }

    responseData = (await response.json()) as BackendAuthResponse;
  } catch {
    return {
      success: false,
      error: 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.',
    };
  }

  // 3. Set session cookie
  await setSession(responseData);

  // 4. New users always go to homepage
  redirect('/');
}

// ========================================================================================
// LOGOUT Server Action
// ========================================================================================

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  cookieStore.set('auth-token', '', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  redirect('/auth/login');
}
