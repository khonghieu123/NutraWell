// app/admin/search/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  Search, ArrowLeft, Package, UsersRound, ShoppingCart,
  Loader2, FileSearch,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// ========================================================================================
// Trang Kết Quả Tìm Kiếm Toàn Cục — NutraWell Admin
// ========================================================================================
// Hiển thị kết quả tìm kiếm từ GlobalSearch (Header) theo từ khóa (?q=...)
// Giao diện "Modern Scientific Glass" — nền tối, kính mờ
// Toàn bộ text hiển thị tiếng Việt
// ========================================================================================

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ── Breadcrumb & Tiêu đề ── */}
      <div>
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-emerald-400 transition-colors mb-3 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Quay lại Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Search className="h-6 w-6 text-emerald-400" />
          </div>
          Kết quả tìm kiếm
        </h1>
        {query && (
          <p className="text-sm text-slate-400 mt-2">
            Hiển thị kết quả cho: <span className="text-emerald-400 font-semibold">&quot;{query}&quot;</span>
          </p>
        )}
      </div>

      {/* ── Không có từ khóa ── */}
      {!query && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-4">
            <FileSearch className="h-12 w-12 text-slate-600" />
          </div>
          <p className="text-lg font-semibold text-slate-400">Không có từ khóa tìm kiếm</p>
          <p className="text-sm text-slate-500 mt-1">
            Sử dụng <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-[11px] font-mono text-slate-400">Ctrl K</kbd> để bắt đầu tìm kiếm
          </p>
        </div>
      )}

      {/* ── Kết quả tìm kiếm — Quick Links ── */}
      {query && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Kho hàng',
              description: `Tìm lô hàng có liên quan đến "${query}"`,
              icon: Package,
              href: `/admin/inventory?query=${encodeURIComponent(query)}`,
              color: 'emerald',
            },
            {
              label: 'Tài khoản',
              description: `Tìm người dùng có liên quan đến "${query}"`,
              icon: UsersRound,
              href: `/admin/users?query=${encodeURIComponent(query)}`,
              color: 'violet',
            },
            {
              label: 'Đơn hàng',
              description: `Tìm đơn hàng có liên quan đến "${query}"`,
              icon: ShoppingCart,
              href: `/admin/orders?query=${encodeURIComponent(query)}`,
              color: 'cyan',
            },
          ].map((item) => {
            const colorMap: Record<string, { bg: string; text: string; border: string; hoverBorder: string }> = {
              emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', hoverBorder: 'hover:border-emerald-500/40' },
              violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20', hoverBorder: 'hover:border-violet-500/40' },
              cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', hoverBorder: 'hover:border-cyan-500/40' },
            };
            const c = colorMap[item.color];

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'group relative flex flex-col gap-4 p-6 rounded-2xl border bg-slate-900/60 backdrop-blur-sm',
                  'transition-all duration-300 hover:bg-slate-900/80 hover:shadow-xl',
                  'hover:translate-y-[-2px] active:scale-[0.98]',
                  c.border,
                  c.hoverBorder
                )}
              >
                {/* Glow hiệu ứng hover */}
                <div
                  className={cn(
                    'absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl',
                    'opacity-0 group-hover:opacity-100 transition-opacity duration-500',
                    c.bg
                  )}
                />

                <div className="relative flex items-center gap-3">
                  <div className={cn('p-2.5 rounded-xl border', c.bg, c.border)}>
                    <item.icon className={cn('h-5 w-5', c.text)} />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.label}</h3>
                </div>

                <p className="relative text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>

                <div className={cn('relative text-xs font-semibold flex items-center gap-1.5', c.text)}>
                  Xem kết quả →
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-6 w-6 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
