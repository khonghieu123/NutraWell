'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  DollarSign,
  Users,
  ShoppingCart,
  Target,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, staggerContainer } from '@/lib/motion';
import { Card } from '@/components/ui/card';

const REVENUE_DATA = [
  { date: 'Mon', actual: 12500000, predicted: 14200000 },
  { date: 'Tue', actual: 15800000, predicted: 16500000 },
  { date: 'Wed', actual: 13200000, predicted: 15800000 },
  { date: 'Thu', actual: 18900000, predicted: 19200000 },
  { date: 'Fri', actual: 22100000, predicted: 24500000 },
  { date: 'Sat', actual: null, predicted: 28900000 },
  { date: 'Sun', actual: null, predicted: 26400000 },
];

const HOURLY_DATA = [
  { hour: '00:00', revenue: 850000 },
  { hour: '04:00', revenue: 420000 },
  { hour: '08:00', revenue: 2100000 },
  { hour: '12:00', revenue: 4500000 },
  { hour: '14:00', revenue: 5200000 },
  { hour: '16:00', revenue: 4800000 },
  { hour: '18:00', revenue: 6200000 },
  { hour: '20:00', revenue: 5500000 },
  { hour: '22:00', revenue: 3200000 },
];

const CAMPAIGN_COMPARISON = [
  { name: 'Flash Sale A', revenue: 45000000, roi: 320 },
  { name: 'Weekend Deal', revenue: 38000000, roi: 280 },
  { name: 'VIP Special', revenue: 52000000, roi: 420 },
  { name: 'New User', revenue: 28000000, roi: 180 },
];

const AUDIENCE_DATA = [
  { name: 'New Customers', value: 35, color: '#10b981' },
  { name: 'Returning', value: 45, color: '#3b82f6' },
  { name: 'VIP Members', value: 20, color: '#8b5cf6' },
];

const METRICS = [
  {
    label: 'Expected Revenue',
    value: '₫145.6M',
    change: '+23.5%',
    trend: 'up',
    icon: DollarSign,
    color: 'emerald',
  },
  {
    label: 'Predicted Orders',
    value: '2,847',
    change: '+18.2%',
    trend: 'up',
    icon: ShoppingCart,
    color: 'blue',
  },
  {
    label: 'Est. Customers',
    value: '1,923',
    change: '+12.8%',
    trend: 'up',
    icon: Users,
    color: 'purple',
  },
  {
    label: 'Conversion Rate',
    value: '4.2%',
    change: '-0.3%',
    trend: 'down',
    icon: Target,
    color: 'amber',
  },
];

const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `₫${(value / 1000000).toFixed(1)}M`;
  }
  return `₫${(value / 1000).toFixed(0)}K`;
};

export function PerformancePrediction() {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'quarter'>('week');

  const predictedTotal = useMemo(() => {
    return REVENUE_DATA.reduce((sum, d) => sum + (d.predicted || 0), 0);
  }, []);

  const actualTotal = useMemo(() => {
    return REVENUE_DATA.filter(d => d.actual !== null).reduce((sum, d) => sum + (d.actual || 0), 0);
  }, []);

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* AI Prediction Header */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 20px rgba(16, 185, 129, 0.3)',
                  '0 0 40px rgba(16, 185, 129, 0.5)',
                  '0 0 20px rgba(16, 185, 129, 0.3)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center"
            >
              <Sparkles className="w-7 h-7 text-white" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-white">AI Performance Prediction</h3>
              <p className="text-slate-400">
                Machine learning forecast based on historical data and market trends
              </p>
            </div>
          </div>
          <div className="flex bg-slate-800/50 border border-white/10 rounded-lg p-1">
            {(['week', 'month', 'quarter'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setSelectedTimeframe(tf)}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-all',
                  selectedTimeframe === tf
                    ? 'bg-slate-700 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                {tf.charAt(0).toUpperCase() + tf.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-4">
        {METRICS.map((metric, index) => {
          const Icon = metric.icon;
          const isUp = metric.trend === 'up';

          return (
            <motion.div
              key={metric.label}
              variants={fadeInUp}
              custom={index}
            >
              <Card hoverable className="relative overflow-hidden">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    metric.color === 'emerald' && 'bg-emerald-500/10 text-emerald-400',
                    metric.color === 'blue' && 'bg-blue-500/10 text-blue-400',
                    metric.color === 'purple' && 'bg-purple-500/10 text-purple-400',
                    metric.color === 'amber' && 'bg-amber-500/10 text-amber-400'
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className={cn(
                    'flex items-center gap-1 text-sm font-medium',
                    isUp ? 'text-emerald-400' : 'text-red-400'
                  )}>
                    {isUp ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4" />
                    )}
                    {metric.change}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{metric.value}</div>
                <div className="text-sm text-slate-400">{metric.label}</div>

                {/* Decoration */}
                <div className={cn(
                  'absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10',
                  metric.color === 'emerald' && 'bg-emerald-500',
                  metric.color === 'blue' && 'bg-blue-500',
                  metric.color === 'purple' && 'bg-purple-500',
                  metric.color === 'amber' && 'bg-amber-500'
                )} />
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue Prediction Chart */}
      <div className="grid grid-cols-3 gap-6">
        <Card hoverable={false} className="col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-semibold text-white">Revenue Prediction</h4>
              <p className="text-sm text-slate-400">Actual vs AI Predicted Revenue</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-slate-300">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-slate-300">Predicted</span>
              </div>
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={formatCurrency} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-800 p-3 rounded-lg shadow-lg border border-white/10 text-white">
                          <p className="font-medium text-white mb-2">{label}</p>
                          {payload.map((entry, index) => (
                            <p
                              key={index}
                              className="text-sm"
                              style={{ color: entry.color }}
                            >
                              {entry.name}: {formatCurrency(entry.value as number)}
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name="Actual"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#colorActual)"
                  connectNulls={false}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  name="Predicted"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#colorPredicted)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Actual (to date)</div>
              <div className="text-xl font-bold text-emerald-400">{formatCurrency(actualTotal)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Predicted Total</div>
              <div className="text-xl font-bold text-blue-400">{formatCurrency(predictedTotal)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">AI Confidence</div>
              <div className="text-xl font-bold text-purple-400">94.2%</div>
            </div>
          </div>
        </Card>

        {/* Audience Distribution */}
        <Card hoverable={false}>
          <h4 className="text-lg font-semibold text-white mb-2">Audience Distribution</h4>
          <p className="text-sm text-slate-400 mb-4">Predicted customer segments</p>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={AUDIENCE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {AUDIENCE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-800 p-3 rounded-lg shadow-lg border border-white/10 text-white">
                          <p className="font-medium text-white">{data.name}</p>
                          <p className="text-sm text-slate-300">{data.value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {AUDIENCE_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-300">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Hourly Revenue */}
        <Card hoverable={false}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-semibold text-white">Hourly Revenue Prediction</h4>
              <p className="text-sm text-slate-400">Expected revenue distribution by hour</p>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_DATA}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="hour" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={formatCurrency} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-800 p-3 rounded-lg shadow-lg border border-white/10 text-white">
                          <p className="font-medium text-white">{label}</p>
                          <p className="text-sm text-emerald-400">
                            {formatCurrency(payload[0].value as number)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="url(#barGradient)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Campaign Comparison */}
        <Card hoverable={false}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-semibold text-white">Campaign ROI Comparison</h4>
              <p className="text-sm text-slate-400">Predicted performance by campaign type</p>
            </div>
          </div>

          <div className="space-y-4">
            {CAMPAIGN_COMPARISON.map((campaign, index) => (
              <motion.div
                key={campaign.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-slate-900/50 border border-white/5 rounded-xl"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-white">{campaign.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-400">
                      {formatCurrency(campaign.revenue)}
                    </span>
                    <span className={cn(
                      'px-2 py-1 rounded-lg text-xs font-medium',
                      campaign.roi >= 300
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : campaign.roi >= 200
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-slate-800 text-slate-400'
                    )}>
                      ROI: {campaign.roi}%
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    className={cn(
                      'h-full rounded-full',
                      campaign.roi >= 300
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                        : campaign.roi >= 200
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                        : 'bg-gradient-to-r from-slate-400 to-slate-500'
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, campaign.roi / 4)}%` }}
                    transition={{ duration: 1, delay: index * 0.15 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Best performing campaign</span>
              <span className="font-semibold text-emerald-400">VIP Special (420% ROI)</span>
            </div>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
