'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, DollarSign } from 'lucide-react';
import { mockRevenueData } from '@/data/dashboard-mock';
import { useRealTimeRevenue } from '@/hooks/use-real-time';
import { cn } from '@/lib/utils';

interface RevenueChartProps {
  className?: string;
}

export function RevenueChart({ className }: RevenueChartProps) {
  const { data, isUpdating } = useRealTimeRevenue(mockRevenueData);

  const totalRevenue = data.reduce((acc, item) => acc + item.revenue, 0);
  const avgRevenue = totalRevenue / data.length;
  const lastMonth = data[data.length - 1];
  const previousMonth = data[data.length - 2];
  const growthRate = ((lastMonth.revenue - previousMonth.revenue) / previousMonth.revenue) * 100;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-cyan-500/30 bg-slate-900/95 p-4 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl"
        >
          <p className="mb-2 text-sm font-medium text-slate-400">{label}</p>
          <div className="space-y-1">
            <p className="text-lg font-bold text-cyan-400">
              ${payload[0].value.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">
              {payload[0].payload.orders} đơn hàng • {payload[0].payload.visitors.toLocaleString()} lượt truy cập
            </p>
          </div>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Tổng Quan Doanh Thu</h3>
          <p className="text-sm text-slate-400">Hiệu suất doanh thu hàng tháng</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium',
            growthRate >= 0
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          )}>
            <TrendingUp className={cn('h-3 w-3', growthRate < 0 && 'rotate-180')} />
            {growthRate >= 0 ? '+' : ''}{growthRate.toFixed(1)}%
          </div>
          <motion.div
            animate={isUpdating ? { scale: [1, 1.2, 1] } : {}}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400"
          >
            <DollarSign className="h-5 w-5" />
          </motion.div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500">Tổng Doanh Thu</p>
          <p className="text-xl font-bold text-white">${(totalRevenue / 1000).toFixed(0)}K</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">TB/Tháng</p>
          <p className="text-xl font-bold text-white">${(avgRevenue / 1000).toFixed(0)}K</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Tháng Này</p>
          <p className="text-xl font-bold text-cyan-400">${(lastMonth.revenue / 1000).toFixed(0)}K</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.4} />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(value) => `$${value / 1000}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="url(#strokeGradient)"
              strokeWidth={3}
              fill="url(#revenueGradient)"
              animationDuration={2000}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Thực Tế Indicator */}
      <div className="mt-4 flex items-center justify-end gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="text-xs text-slate-500">Dữ liệu thực</span>
      </div>
    </motion.div>
  );
}
