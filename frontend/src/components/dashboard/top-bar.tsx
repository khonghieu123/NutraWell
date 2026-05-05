'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Search,
  Command,
  Plus,
  Zap,
  Send,
  Menu,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  onOpenNotifications: () => void;
  unreadCount: number;
  onMenuToggle?: () => void;
}

export function TopBar({ onOpenNotifications, unreadCount, onMenuToggle }: TopBarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-gradient-to-r from-slate-900/95 via-slate-900/98 to-slate-900/95 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left: Logo & Menu */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse rounded-xl bg-cyan-500/20 blur-xl" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
                <Command className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="hidden md:block">
              <h1 className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-lg font-bold text-transparent">
                Trung Tâm Điều Khiển
              </h1>
              <p className="text-xs text-slate-500">Bảng Điều Khiển Tích Hợp AI</p>
            </div>
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden flex-1 justify-center px-4 md:flex lg:px-8">
          <motion.div
            className="relative w-full max-w-md"
            animate={{ width: searchOpen ? '100%' : '320px' }}
          >
            <div className="group relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setSearchOpen(false)}
                placeholder="Tìm đơn hàng, sản phẩm, khách hàng..."
                className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-20 text-sm text-white placeholder-slate-500 outline-none ring-cyan-500/50 transition-all focus:border-cyan-500/50 focus:bg-white/10 focus:ring-2"
              />
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
                <kbd className="hidden rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-xs text-slate-500 sm:inline">
                  ⌘K
                </kbd>
              </div>
            </div>

            {/* Search Suggestions */}
            <AnimatePresence>
              {searchOpen && searchQuery && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full mt-2 w-full rounded-xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl"
                >
                  <p className="px-3 py-2 text-xs text-slate-500">
                    Tìm kiếm thông minh AI sắp ra mắt...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Right: Quick Thao Tác & Notifications */}
        <div className="flex items-center gap-2">
          {/* Quick Action Buttons */}
          <div className="hidden items-center gap-1 lg:flex">
            <QuickActionButton icon={Plus} label="Thêm Sản Phẩm" />
            <QuickActionButton icon={Zap} label="Flash Sale" variant="warning" />
            <QuickActionButton icon={Send} label="Chiến Dịch" variant="success" />
          </div>

          {/* Mobile Search */}
          <button className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white md:hidden">
            <Search className="h-5 w-5" />
          </button>

          {/* Notifications */}
          <motion.button
            onClick={onOpenNotifications}
            className="relative rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            whileTap={{ scale: 0.95 }}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-xs font-bold text-white shadow-lg shadow-rose-500/50"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
                <span className="absolute inset-0 animate-ping rounded-full bg-rose-500 opacity-75" />
              </motion.span>
            )}
          </motion.button>

          {/* Profile */}
          <button className="ml-2 flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-white/5">
            <div className="relative h-8 w-8 overflow-hidden rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
                A
              </span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}

interface QuickActionButtonProps {
  icon: React.ElementType;
  label: string;
  variant?: 'default' | 'warning' | 'success';
}

function QuickActionButton({ icon: Icon, label, variant = 'default' }: QuickActionButtonProps) {
  const variantStyles = {
    default: 'hover:border-cyan-500/50 hover:shadow-cyan-500/20',
    warning: 'hover:border-amber-500/50 hover:shadow-amber-500/20',
    success: 'hover:border-emerald-500/50 hover:shadow-emerald-500/20',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 shadow-lg transition-all hover:bg-white/10 hover:text-white',
        variantStyles[variant]
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden xl:inline">{label}</span>
    </motion.button>
  );
}
