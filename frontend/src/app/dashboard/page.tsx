'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Warehouse,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  ArrowRight,

} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { StatCard, TableSkeleton } from '@/components/admin';
import { fetchAdminStats, fetchCriticalLots, type ProductLot } from '@/lib/admin-api';
import type { AdminDashboardStats } from '@/types/admin.types';

// ==================== Error Boundary Card ====================
// Localized error boundary — if a section fails, others still render

function ErrorBoundaryCard({
  error,
  onRetry,
  title,
}: {
  error: string;
  onRetry: () => void;
  title: string;
}) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/5 backdrop-blur-sm p-6 text-center">
      <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
      <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
      <p className="text-xs text-slate-400 mb-3">{error}</p>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25 transition-colors text-xs font-medium"
      >
        <RefreshCw className="h-3 w-3" /> Thử lại
      </button>
    </div>
  );
}

// ==================== Skeleton Cards ====================

function StatCardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div
      className="h-28 rounded-xl bg-slate-900/60 border border-white/10 animate-pulse"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}

// ==================== Independent Data Section: Stats ====================

function StatsSection() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thống kê');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (isLoading) {
    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={`p-${i}`} delay={i * 100} />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <StatCardSkeleton key={`s-${i}`} delay={400 + i * 100} />
          ))}
        </div>
      </>
    );
  }

  if (error) {
    return (
      <ErrorBoundaryCard
        error={error}
        onRetry={loadStats}
        title="Lỗi tải thống kê"
      />
    );
  }

  if (!stats) return null;

  return (
    <>
      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng sản phẩm"
          value={stats.totalProducts}
          icon={Package}
          accent="emerald"
        />
        <StatCard
          title="Người dùng"
          value={stats.totalUsers}
          icon={Users}
          accent="cyan"
        />
        <StatCard
          title="Tổng lô hàng"
          value={stats.totalLots}
          icon={Warehouse}
          accent="teal"
        />
        <StatCard
          title="Lô sắp hết hạn"
          value={stats.criticalExpiryLots}
          icon={AlertTriangle}
          accent={stats.criticalExpiryLots > 0 ? 'red' : 'emerald'}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Đơn hàng"
          value={stats.totalOrders}
          icon={ShoppingCart}
          accent="amber"
        />
        <StatCard
          title="Tồn kho thấp"
          value={stats.lowStockLots}
          icon={Package}
          accent={stats.lowStockLots > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          title="Rủi ro cao (<90 ngày)"
          value={stats.highRiskLots}
          icon={TrendingUp}
          accent={stats.highRiskLots > 0 ? 'red' : 'teal'}
        />
      </div>
    </>
  );
}

// ==================== Independent Data Section: Critical Lots ====================

function CriticalLotsSection() {
  const [lots, setLots] = useState<ProductLot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchCriticalLots();
      setLots(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lô hàng');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLots();
  }, [loadLots]);

  if (isLoading) {
    return <TableSkeleton rows={4} columns={4} />;
  }

  if (error) {
    return (
      <ErrorBoundaryCard
        error={error}
        onRetry={loadLots}
        title="Lỗi tải lô hàng sắp hết hạn"
      />
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <h2 className="text-base font-semibold text-white">
            Lô Hàng Sắp Hết Hạn ({'<'}30 ngày)
          </h2>
          {lots.length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
              {lots.length}
            </span>
          )}
        </div>
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {lots.length === 0 ? (
        <div className="p-8 text-center">
          <Package className="h-10 w-10 text-emerald-400/50 mx-auto mb-2" />
          <p className="text-slate-400 text-sm">
            Không có lô hàng nào sắp hết hạn. Tuyệt vời!
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/30">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Mã lô
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sản phẩm
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Hạn sử dụng
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Còn lại
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Số lượng
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Rủi ro
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {lots.slice(0, 5).map((lot) => (
                <tr
                  key={lot.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-slate-300">
                      {lot.lotNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {lot.productName || `SP #${lot.productId}`}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{lot.expiryDate}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'font-medium',
                        lot.daysUntilExpiry <= 7
                          ? 'text-red-400'
                          : lot.daysUntilExpiry <= 15
                          ? 'text-amber-400'
                          : 'text-slate-300'
                      )}
                    >
                      {lot.daysUntilExpiry} ngày
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {lot.currentQuantity}
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge risk={lot.aiExpiryRisk} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==================== Main Dashboard Page ====================

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <LayoutDashboard className="h-7 w-7 text-emerald-400" />
            Tổng Quan
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Chào mừng quay lại, Admin. Đây là tình hình hôm nay.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-slate-400 border border-white/10 hover:bg-white/5 hover:text-white transition-colors"
        >
          <RefreshCw className="h-4 w-4" /> Làm mới
        </button>
      </div>

      {/* Stats Section — loads independently */}
      <StatsSection key={`stats-${refreshKey}`} />

      {/* Critical Lots Section — loads independently */}
      <CriticalLotsSection key={`lots-${refreshKey}`} />

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {([
          { href: '/product-management', label: 'Quản lý sản phẩm', icon: Package, bg: 'bg-emerald-500/10 group-hover:bg-emerald-500/20', iconColor: 'text-emerald-400', hoverBorder: 'hover:border-emerald-500/30' },
          { href: '/inventory', label: 'Quản lý kho', icon: Warehouse, bg: 'bg-teal-500/10 group-hover:bg-teal-500/20', iconColor: 'text-teal-400', hoverBorder: 'hover:border-teal-500/30' },
          { href: '/customers', label: 'Khách hàng', icon: Users, bg: 'bg-cyan-500/10 group-hover:bg-cyan-500/20', iconColor: 'text-cyan-400', hoverBorder: 'hover:border-cyan-500/30' },
          { href: '/settings', label: 'Cài đặt', icon: TrendingUp, bg: 'bg-amber-500/10 group-hover:bg-amber-500/20', iconColor: 'text-amber-400', hoverBorder: 'hover:border-amber-500/30' },
        ]).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'group flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/40 p-4 hover:bg-slate-900/60 transition-all duration-200',
              link.hoverBorder
            )}
          >
            <div className={cn('p-2 rounded-lg transition-colors', link.bg)}>
              <link.icon className={cn('h-5 w-5', link.iconColor)} />
            </div>
            <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
              {link.label}
            </span>
            <ArrowRight className={cn('h-4 w-4 text-slate-500 ml-auto transition-colors', `group-hover:${link.iconColor}`)} />
          </Link>
        ))}
      </div>
    </div>
  );
}

// ==================== Helpers ====================

function RiskBadge({ risk }: { risk: string }) {
  const map: Record<string, { label: string; class: string }> = {
    critical: { label: 'Nghiêm trọng', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
    high: { label: 'Cao', class: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    medium: { label: 'Trung bình', class: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    low: { label: 'Thấp', class: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  };
  const config = map[risk] || map['low'];
  return (
    <span className={cn('px-2 py-0.5 text-xs font-medium rounded-full border', config.class)}>
      {config.label}
    </span>
  );
}
