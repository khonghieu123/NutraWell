'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { ShoppingBag, TrendingUp } from 'lucide-react';
import { mockOrdersData, OrderData } from '@/data/dashboard-mock';
import { cn } from '@/lib/utils';

interface OrdersChartProps {
  className?: string;
}

export function OrdersChart({ className }: OrdersChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [data] = useState<OrderData[]>(mockOrdersData);

  const totalOrders = data.reduce((acc, item) => acc + item.orders, 0);
  const totalCompleted = data.reduce((acc, item) => acc + item.completed, 0);
  const completionRate = ((totalCompleted / totalOrders) * 100).toFixed(1);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-violet-500/30 bg-slate-900/95 p-4 shadow-2xl shadow-violet-500/10 backdrop-blur-xl"
        >
          <p className="mb-2 text-sm font-medium text-slate-400">{label}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">Tổng Đơn Hàng</span>
              <span className="font-bold text-violet-400">{data.orders}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">Hoàn thành</span>
              <span className="font-medium text-emerald-400">{data.completed}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">Đang chờ</span>
              <span className="font-medium text-amber-400">{data.pending}</span>
            </div>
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
      transition={{ duration: 0.5, delay: 0.1 }}
      className={cn(
        'rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Đơn Hàng Tuần</h3>
          <p className="text-sm text-slate-400">Số lượng đơn hàng theo ngày</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-medium text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            {completionRate}% đã hoàn thành
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500">Tổng Đơn Hàng</p>
          <p className="text-xl font-bold text-white">{totalOrders.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Hoàn thành</p>
          <p className="text-xl font-bold text-emerald-400">{totalCompleted.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Đang chờ</p>
          <p className="text-xl font-bold text-amber-400">{(totalOrders - totalCompleted).toLocaleString()}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            onMouseMove={(state) => {
              if (state.activeTooltipIndex !== undefined && typeof state.activeTooltipIndex === 'number') {
                setHoveredIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <defs>
              <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="ordersGradientHover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                <stop offset="100%" stopColor="#818cf8" stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Bar
              dataKey="orders"
              radius={[8, 8, 0, 0]}
              animationDuration={1500}
              animationEasing="ease-out"
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={hoveredIndex === index ? 'url(#ordersGradientHover)' : 'url(#ordersGradient)'}
                  style={{
                    filter: hoveredIndex === index ? 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))' : 'none',
                    transform: hoveredIndex === index ? 'scaleY(1.02)' : 'scaleY(1)',
                    transformOrigin: 'bottom',
                    transition: 'all 0.2s ease-out',
                  }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />
          <span className="text-xs text-slate-500">Đơn hàng</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-emerald-500" />
          <span className="text-xs text-slate-500">Hoàn thành</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-amber-500" />
          <span className="text-xs text-slate-500">Đang chờ</span>
        </div>
      </div>
    </motion.div>
  );
}
