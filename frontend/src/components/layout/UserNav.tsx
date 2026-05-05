import { getSession, logoutAction } from '@/actions/auth';
import Link from 'next/link';
import { LogOut, User, ShoppingBag, HeartPulse, Shield, ChevronDown } from 'lucide-react';

// ========================================================================================
// UserNav — Server Component for Header Authentication UI
// ========================================================================================
// This is a SERVER COMPONENT that reads the session from HTTP-Only cookies.
// It renders different UI based on authentication state:
//   - Logged in:  Avatar + Name + Dropdown (Orders, Health, Admin, Logout)
//   - Logged out: Login/Register buttons
//
// The Logout button uses a <form> with the logoutAction Server Action.
// ========================================================================================

export async function UserNav() {
  const session = await getSession();

  if (session?.user) {
    const { user } = session;
    const initial = user.fullName.charAt(0).toUpperCase();
    const isAdmin = user.role === 'ROLE_ADMIN';

    return (
      <div className="relative group" id="user-nav-dropdown">
        {/* Trigger */}
        <button
          className="flex items-center gap-2 rounded-lg text-gray-700 hover:text-emerald-700 transition-all active:scale-95 duration-200"
          aria-label="Menu tài khoản"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center text-sm font-bold shadow-sm ring-2 ring-white/60">
            {initial}
          </div>
          <div className="hidden lg:flex flex-col items-start leading-tight">
            <span className="text-xs text-gray-400 font-medium">Xin chào</span>
            <span className="text-sm font-semibold text-gray-800 line-clamp-1 max-w-[120px]">
              {user.fullName}
            </span>
          </div>
          <ChevronDown className="hidden lg:block w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-transform group-hover:rotate-180 duration-300" />
        </button>

        {/* Dropdown */}
        <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-gray-100/80 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 origin-top-right scale-95 group-hover:scale-100">
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900 truncate">{user.fullName}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>

          {/* Navigation Links */}
          <div className="py-1">
            <Link
              href="/orders"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Đơn Hàng Của Tôi
            </Link>
            <Link
              href="/health-profile"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              <HeartPulse className="w-4 h-4" />
              Hồ Sơ Sức Khỏe
            </Link>
            {isAdmin && (
              <Link
                href="/admin/dashboard"
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-emerald-600 font-semibold hover:bg-emerald-50 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Bảng Điều Khiển Admin
              </Link>
            )}
          </div>

          {/* Logout */}
          <div className="border-t border-gray-100 pt-1">
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3 transition-colors rounded-b-2xl"
              >
                <LogOut className="w-4 h-4" />
                Đăng Xuất
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ── Not Logged In ──
  return (
    <div className="flex items-center gap-2" id="user-nav-guest">
      <Link href="/auth/login">
        <div className="flex items-center gap-2 text-gray-600 hover:text-emerald-700 transition-all active:scale-95 duration-200">
          <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors">
            <User className="h-5 w-5" />
          </div>
          <div className="hidden lg:flex flex-col items-start leading-tight">
            <span className="text-xs text-gray-400 font-medium">Đăng Nhập</span>
            <span className="text-sm font-semibold text-gray-700">Tài khoản</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
