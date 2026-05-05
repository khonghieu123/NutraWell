'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Warehouse,
  Megaphone,
  Settings,
  ChevronLeft,
  ChevronRight,
  Users,
  BarChart3,
  LogOut,
  Home,
  Command,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

const sidebarLinks = [
  {
    href: '/dashboard',
    label: 'Tổng Quan',
    icon: LayoutDashboard,
    description: 'Tổng quan & Phân tích',
  },
  {
    href: '/product-management',
    label: 'Sản Phẩm',
    icon: Package,
    description: 'Quản lý sản phẩm',
  },
  {
    href: '/order-management',
    label: 'Đơn Hàng',
    icon: ShoppingCart,
    description: 'Xử lý đơn hàng',
  },
  {
    href: '/inventory',
    label: 'Kho Hàng',
    icon: Warehouse,
    description: 'Quản lý tồn kho',
  },
  {
    href: '/marketing',
    label: 'Tiếp Thị',
    icon: Megaphone,
    description: 'Chiến dịch & Banner',
  },
  {
    href: '/customers',
    label: 'Khách Hàng',
    icon: Users,
    description: 'Quản lý khách hàng',
  },
  {
    href: '/analytics',
    label: 'Phân Tích',
    icon: BarChart3,
    description: 'Báo cáo & Chi tiết',
  },
  {
    href: '/settings',
    label: 'Cài Đặt',
    icon: Settings,
    description: 'Cài đặt hệ thống',
  },
];

interface AdminSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function AdminSidebar({ collapsed = false, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-full bg-slate-900 border-r border-white/10 flex flex-col transition-all duration-300 ease-in-out",
        collapsed ? "w-[80px]" : "w-[260px]"
      )}
    >
      {/* Logo Section */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 overflow-hidden">
        <Link href="/dashboard" className="flex items-center gap-3 whitespace-nowrap w-full">
          <div className="relative shrink-0">
            <div className="absolute inset-0 animate-pulse rounded-xl bg-emerald-500/20 blur-xl" />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25">
              <Command className="h-5 w-5 text-white" />
            </div>
          </div>
          <div
            className={cn(
              "transition-opacity duration-300 ease-in-out",
              collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
            )}
          >
            <h2 className="text-lg font-bold text-white">Admin</h2>
            <p className="text-xs text-emerald-400/80 font-medium">NutraWell</p>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;

          return (
            <div
              key={link.href}
              onMouseEnter={() => setIsHovered(link.href)}
              onMouseLeave={() => setIsHovered(null)}
              className="relative group"
            >
              <Link
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative overflow-hidden',
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white',
                  !collapsed && 'hover:translate-x-1 active:scale-95'
                )}
              >
                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-gradient-to-b from-emerald-400 to-teal-500" />
                )}

                <Icon className={cn('h-5 w-5 shrink-0', isActive && 'text-emerald-400')} />

                <div
                  className={cn(
                    "flex-1 min-w-0 whitespace-nowrap transition-opacity duration-300",
                    collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
                  )}
                >
                  <span className="font-medium text-sm block">{link.label}</span>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{link.description}</p>
                </div>
              </Link>

              {/* Tooltip for collapsed state */}
              {collapsed && isHovered === link.href && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                  <div className="bg-slate-800 border border-emerald-500/20 rounded-lg px-3 py-2 shadow-xl shadow-emerald-900/20">
                    <p className="text-sm font-medium text-white whitespace-nowrap">
                      {link.label}
                    </p>
                    <p className="text-xs text-slate-400">{link.description}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Admin User Info Banner */}
      <div
        className={cn(
          "px-4 py-3 border-t border-white/10 overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap",
          collapsed ? "opacity-0 h-0 p-0 border-transparent" : "opacity-100 h-auto"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/20">
            <UserCircle className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.fullName || user?.email || 'Admin'}
            </p>
            <p className="truncate text-xs text-emerald-400/80">
              {user?.role === 'ROLE_ADMIN' ? 'Quản Trị Viên' : 'Nhân Viên'}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="p-3 border-t border-white/10 space-y-1">
        {/* Back to Store */}
        <Link href="/">
          <div
            className={cn(
              "flex items-center gap-3 px-3 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all overflow-hidden whitespace-nowrap",
              !collapsed && "hover:translate-x-1 active:scale-95"
            )}
          >
            <Home className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                "font-medium text-sm transition-opacity duration-300",
                collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
              )}
            >
              Về Cửa Hàng
            </span>
          </div>
        </Link>

        {/* Logout */}
        <button className="w-full" onClick={handleLogout}>
          <div
            className={cn(
              "flex items-center gap-3 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all overflow-hidden whitespace-nowrap",
              !collapsed && "hover:translate-x-1 active:scale-95"
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                "font-medium text-sm transition-opacity duration-300",
                collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
              )}
            >
              Đăng Xuất
            </span>
          </div>
        </button>

        {/* Collapse Button */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-2 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all hover:border-emerald-500/30 border border-transparent active:scale-95"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5 text-emerald-500/70" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5 text-emerald-500/70" />
              <span className="text-sm font-medium">Thu Gọn</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
