// app/admin/layout.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import {
  LayoutDashboard,
  Warehouse,
  Megaphone,
  ShoppingCart,
  UsersRound,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Home,
  Command,
  UserCircle,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import GlobalSearch from '@/components/layout/GlobalSearch';

const sidebarLinks = [
  {
    href: '/admin/dashboard',
    label: 'Tổng quan',
    icon: LayoutDashboard,
    description: 'Thống kê & Phân tích',
  },
  {
    href: '/admin/inventory',
    label: 'Kho hàng',
    icon: Warehouse,
    description: 'Quản lý lô & Hạn sử dụng',
  },
  {
    href: '/admin/products',
    label: 'Sản phẩm',
    icon: ShoppingCart,
    description: 'Quản lý sản phẩm',
  },
  {
    href: '/admin/marketing',
    label: 'Marketing',
    icon: Megaphone,
    description: 'Quản lý chiến dịch',
  },
  {
    href: '/admin/orders',
    label: 'Đơn hàng',
    icon: ShoppingCart,
    description: 'Quản lý đơn hàng',
  },
  {
    href: '/admin/users',
    label: 'Tài khoản',
    icon: UsersRound,
    description: 'Quản lý người dùng',
  },
];

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, fetchMe } = useAuthStore();
  
  useEffect(() => {
    setMounted(true);
    if (!user) {
      // Nếu user bị null do lỗi hydrate hoặc mất localStorage, thử gọi lại API lấy thông tin từ token/cookie
      fetchMe().catch(console.error);
    }
  }, [user, fetchMe]);

  // Bảo mật Frontend: Đá văng người dùng thường (không phải ADMIN) về trang chủ
  useEffect(() => {
    if (mounted && user && pathname !== '/admin/login') {
      if (user.role !== 'ROLE_ADMIN') {
        router.push('/');
      }
    }
  }, [mounted, user, pathname, router]);

  const userName = (mounted && user) ? user.fullName : 'Khách';
  const roleName = (mounted && user) ? (user.role === 'ROLE_ADMIN' ? 'Super Administrator' : 'Người dùng') : 'Người dùng';
  const avatarText = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';

  // Don't render admin shell on login page
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* ── Animated Background Orbs ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-emerald-500/[0.07] blur-[140px] animate-pulse" />
        <div className="absolute -right-1/4 top-1/3 h-[500px] w-[500px] rounded-full bg-teal-500/[0.06] blur-[120px] animate-pulse [animation-delay:2s]" />
        <div className="absolute -bottom-1/4 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.05] blur-[130px] animate-pulse [animation-delay:4s]" />
        {/* Dot Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(16, 185, 129, 0.2) 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* ── Sidebar ── */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-full flex flex-col transition-all duration-300 ease-in-out',
          'bg-slate-900/80 backdrop-blur-2xl border-r border-white/[0.08]',
          collapsed ? 'w-[80px]' : 'w-[272px]'
        )}
      >
        {/* Logo */}
        <div className="h-[72px] flex items-center justify-between px-5 border-b border-white/[0.08] overflow-hidden">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 whitespace-nowrap w-full"
          >
            <div className="relative shrink-0">
              <div className="absolute inset-0 animate-pulse rounded-xl bg-emerald-500/25 blur-xl" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30">
                <Command className="h-5 w-5 text-white" />
              </div>
            </div>
            <div
              className={cn(
                'transition-all duration-300 overflow-hidden',
                collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'
              )}
            >
              <h2 className="text-lg font-bold text-white tracking-tight">
                NutraWell
              </h2>
              <p className="text-[10px] text-emerald-400/80 font-semibold uppercase tracking-widest">
                Bảng Quản Trị
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-5 px-3 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              pathname.startsWith(`${link.href}/`);
            const Icon = link.icon;
            return (
              <div
                key={link.href}
                onMouseEnter={() => setHoveredLink(link.href)}
                onMouseLeave={() => setHoveredLink(null)}
                className="relative group"
              >
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative overflow-hidden',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white border border-transparent',
                    !collapsed && 'hover:translate-x-0.5 active:scale-[0.98]'
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r-full bg-gradient-to-b from-emerald-400 to-teal-500" />
                  )}
                  <Icon
                    className={cn(
                      'h-5 w-5 shrink-0 transition-colors',
                      isActive && 'text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                    )}
                  />
                  <div
                    className={cn(
                      'flex-1 min-w-0 whitespace-nowrap transition-all duration-300',
                      collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'
                    )}
                  >
                    <span className="font-medium text-sm block">
                      {link.label}
                    </span>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">
                      {link.description}
                    </p>
                  </div>
                </Link>

                {/* Tooltip on collapse */}
                {collapsed && hoveredLink === link.href && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="bg-slate-800/95 backdrop-blur-xl border border-emerald-500/20 rounded-xl px-4 py-2.5 shadow-2xl shadow-emerald-900/20">
                      <p className="text-sm font-semibold text-white whitespace-nowrap">
                        {link.label}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {link.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Info */}
        <div
          className={cn(
            'px-4 py-3 border-t border-white/[0.08] overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap',
            collapsed
              ? 'opacity-0 h-0 p-0 border-transparent'
              : 'opacity-100 h-auto'
          )}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-md shadow-emerald-500/20 ring-2 ring-emerald-500/20">
              <UserCircle className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {userName}
              </p>
              <p className="truncate text-[11px] text-emerald-400/70 font-medium">
                {roleName}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/[0.08] space-y-1">
          <Link href="/">
            <div
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.04] hover:text-white transition-all overflow-hidden whitespace-nowrap',
                !collapsed && 'hover:translate-x-0.5 active:scale-[0.98]'
              )}
            >
              <Home className="h-5 w-5 shrink-0" />
              <span
                className={cn(
                  'font-medium text-sm transition-all duration-300',
                  collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'
                )}
              >
                Về cửa hàng
              </span>
            </div>
          </Link>
          <button onClick={() => { logout(); window.location.href = '/admin/login'; }} className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all overflow-hidden whitespace-nowrap',
                !collapsed && 'active:scale-[0.98]'
              )}>
                <LogOut className="h-5 w-5 shrink-0" />
                <span className={cn('text-sm font-medium transition-opacity duration-300', collapsed && 'opacity-0')}>
                  Đăng xuất
                </span>
              </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-1 rounded-xl text-slate-500 hover:bg-white/[0.04] hover:text-white transition-all border border-white/[0.06] hover:border-emerald-500/20 active:scale-[0.98]"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-emerald-500/70" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 text-emerald-500/70" />
                <span className="text-xs font-medium">Thu gọn</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ── Top Bar ── */}
      <div
        className={cn(
          'fixed top-0 right-0 z-30 h-[72px] flex items-center justify-between px-8 transition-all duration-300 ease-in-out',
          'bg-slate-900/40 backdrop-blur-2xl border-b border-white/[0.06]',
          collapsed ? 'left-[80px]' : 'left-[272px]'
        )}
      >
        {/* Tìm kiếm toàn cục */}
        <GlobalSearch />

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.08]">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900 animate-pulse" />
          </button>
          <div className="w-px h-8 bg-white/[0.08]" />
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="text-xs font-bold text-white">{avatarText}</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white leading-none">
                {userName}
              </p>
              <p className="text-[11px] text-emerald-400 mt-0.5">Đang hoạt động</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <main
        className={cn(
          'relative z-10 pt-[72px] min-h-screen transition-all duration-300 ease-in-out',
          collapsed ? 'ml-[80px]' : 'ml-[272px]'
        )}
      >
        {children}
      </main>
    </div>
  );
}
