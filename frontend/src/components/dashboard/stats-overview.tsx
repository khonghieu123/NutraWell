'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { mockDashboardStats } from '@/data/dashboard-mock';
import { cn } from '@/lib/utils';
import { fetchAdminStats, type AdminDashboardStats } from '@/lib/admin-api';

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ElementType;
  variant: 'cyan' | 'violet' | 'emerald' | 'amber';
  index: number;
  badge?: string;
}

const variantStyles = {
  cyan: {
    bg: 'from-cyan-500 to-blue-600',
    shadow: 'shadow-cyan-500/25',
    light: 'bg-cyan-500/20',
    text: 'text-cyan-400',
  },
  violet: {
    bg: 'from-violet-500 to-purple-600',
    shadow: 'shadow-violet-500/25',
    light: 'bg-violet-500/20',
    text: 'text-violet-400',
  },
  emerald: {
    bg: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/25',
    light: 'bg-emerald-500/20',
    text: 'text-emerald-400',
  },
  amber: {
    bg: 'from-amber-500 to-orange-600',
    shadow: 'shadow-amber-500/25',
    light: 'bg-amber-500/20',
    text: 'text-amber-400',
  },
};

function StatCard({ title, value, change, icon: Icon, variant, index, badge }: StatCardProps) {
  const styles = variantStyles[variant];
  const isPositive = change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl"
    >
      {/* Background Glow */}
      <div className={cn(
        'absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl opacity-20',
        styles.bg
      )} />

      <div className="relative flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-slate-400">{title}</p>
            {badge && (
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full">
                {badge}
              </span>
            )}
          </div>
          <motion.p
            className="mt-2 text-3xl font-bold text-white"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 + 0.3 }}
          >
            {value}
          </motion.p>
          <div className="mt-2 flex items-center gap-1">
            {isPositive ? (
              <ArrowUpRight className="h-4 w-4 text-emerald-400" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-rose-400" />
            )}
            <span
              className={cn(
                'text-sm font-medium',
                isPositive ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-xs text-slate-500">so với tháng trước</span>
          </div>
        </div>

        <div className={cn(
          'flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg',
          styles.bg,
          styles.shadow
        )}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

export function StatsOverview({ className }: { className?: string }) {
  const [liveStats, setLiveStats] = useState<AdminDashboardStats | null>(null);

  useEffect(() => {
    fetchAdminStats()
      .then(setLiveStats)
      .catch(() => { /* fallback to mock if user is not admin or backend offline */ });
  }, []);

  const stats = [
    {
      title: 'Tổng Doanh Thu',
      value: `$${(mockDashboardStats.totalRevenue / 1000).toFixed(0)}K`,
      change: mockDashboardStats.revenueChange,
      icon: DollarSign,
      variant: 'cyan' as const,
    },
    {
      title: 'Tổng Đơn Hàng',
      value: mockDashboardStats.totalOrders.toLocaleString(),
      change: mockDashboardStats.ordersChange,
      icon: ShoppingBag,
      variant: 'violet' as const,
    },
    {
      title: 'Khách Hàng Hoạt Động',
      value: liveStats
        ? liveStats.totalUsers.toLocaleString()
        : mockDashboardStats.activeCustomers.toLocaleString(),
      change: mockDashboardStats.customersChange,
      icon: Users,
      variant: 'emerald' as const,
      badge: liveStats ? 'Thực Tế' : undefined,
    },
    {
      title: 'Tổng Sản Phẩm',
      value: liveStats
        ? liveStats.totalProducts.toLocaleString()
        : mockDashboardStats.conversionRate + ' items',
      change: mockDashboardStats.conversionChange,
      icon: Package,
      variant: 'amber' as const,
      badge: liveStats ? 'Thực Tế' : undefined,
    },
  ];

  return (
    <div className={cn('grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4', className)}>
      {stats.map((stat, index) => (
        <StatCard key={stat.title} {...stat} index={index} />
      ))}
    </div>
  );
}
