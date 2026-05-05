// app/admin/dashboard/page.tsx
'use client';

import {
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  Brain,
  AlertTriangle,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Activity,
  Zap,
  Target,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ────────────────── Mock Data ────────────────── */

const revenueStats = [
  {
    label: 'Total Revenue',
    value: '$284,520',
    change: '+12.5%',
    trend: 'up' as const,
    icon: DollarSign,
    accent: 'emerald',
  },
  {
    label: 'Orders Today',
    value: '142',
    change: '+8.2%',
    trend: 'up' as const,
    icon: ShoppingCart,
    accent: 'cyan',
  },
  {
    label: 'Active Products',
    value: '1,284',
    change: '+3.1%',
    trend: 'up' as const,
    icon: Package,
    accent: 'teal',
  },
  {
    label: 'Active Users',
    value: '8,429',
    change: '-2.4%',
    trend: 'down' as const,
    icon: Users,
    accent: 'amber',
  },
];

const aiSuggestions = [
  {
    id: 1,
    type: 'expiry' as const,
    title: 'Omega-3 Fish Oil 1000mg — Batch #OFO-2024-087',
    description:
      'Expiry in 45 days. 320 units remaining. Recommend 25% flash sale to move inventory before shelf-life threshold.',
    urgency: 'high',
    action: 'Create Flash Sale',
    icon: AlertTriangle,
  },
  {
    id: 2,
    type: 'forecast' as const,
    title: 'Vitamin D3 5000IU — Demand Surge Predicted',
    description:
      'AI forecasts 40% demand increase in next 2 weeks based on seasonal patterns. Consider restocking 500+ units.',
    urgency: 'medium',
    action: 'View Forecast',
    icon: TrendingUp,
  },
  {
    id: 3,
    type: 'optimization' as const,
    title: 'Bundle Optimization Opportunity',
    description:
      'Probiotics + Digestive Enzymes bundle shows 78% co-purchase rate. Suggest creating a combo pack at 15% discount.',
    urgency: 'low',
    action: 'Create Bundle',
    icon: Target,
  },
];

const recentActivity = [
  {
    id: 1,
    action: 'New order #NW-29481 placed',
    time: '2 min ago',
    type: 'order',
  },
  {
    id: 2,
    action: 'Batch #B-441 flagged for expiry review',
    time: '15 min ago',
    type: 'alert',
  },
  {
    id: 3,
    action: 'Flash sale "Spring Immunity" activated',
    time: '1 hr ago',
    type: 'marketing',
  },
];

/* ────────────────── Accent Color Map ────────────────── */

const accentMap: Record<string, { bg: string; text: string; glow: string; border: string }> = {
  emerald: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-500/20',
    border: 'border-emerald-500/20',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    glow: 'shadow-cyan-500/20',
    border: 'border-cyan-500/20',
  },
  teal: {
    bg: 'bg-teal-500/10',
    text: 'text-teal-400',
    glow: 'shadow-teal-500/20',
    border: 'border-teal-500/20',
  },
  amber: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    glow: 'shadow-amber-500/20',
    border: 'border-amber-500/20',
  },
};

const urgencyMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  high: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
    dot: 'bg-red-400',
  },
  medium: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    dot: 'bg-amber-400',
  },
  low: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
};

/* ────────────────── Page Component ────────────────── */

export default function AdminDashboardPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <LayoutDashboard className="h-6 w-6 text-emerald-400" />
            </div>
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Welcome back, Dr. Admin. Here&apos;s what&apos;s happening with
            NutraWell today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-400">
            <Calendar className="h-4 w-4" />
            May 2, 2026
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98]">
            <Zap className="h-4 w-4" />
            Quick Actions
          </button>
        </div>
      </div>

      {/* ── Revenue Stats Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {revenueStats.map((stat) => {
          const colors = accentMap[stat.accent];
          return (
            <div
              key={stat.label}
              className={cn(
                'group relative rounded-2xl border bg-slate-900/60 backdrop-blur-sm p-5 transition-all duration-300 hover:bg-slate-900/80 hover:shadow-xl cursor-default overflow-hidden',
                colors.border,
                `hover:${colors.glow}`
              )}
            >
              {/* Decorative gradient */}
              <div
                className={cn(
                  'absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500',
                  colors.bg
                )}
              />

              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={cn(
                      'p-2.5 rounded-xl border transition-colors',
                      colors.bg,
                      colors.border
                    )}
                  >
                    <stat.icon className={cn('h-5 w-5', colors.text)} />
                  </div>
                  <div
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold',
                      stat.trend === 'up'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-red-500/10 text-red-400'
                    )}
                  >
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {stat.change}
                  </div>
                </div>
                <p className="text-2xl font-bold text-white tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-400 mt-1 font-medium">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── AI Assistant + Activity (two-column) ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* AI Assistant Suggestions — 2/3 width */}
        <div className="xl:col-span-2 rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 animate-pulse rounded-xl bg-violet-500/20 blur-lg" />
                <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/20">
                  <Brain className="h-5 w-5 text-violet-400" />
                </div>
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  AI Assistant
                  <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/20 text-[10px] font-semibold text-violet-400 uppercase tracking-wider">
                    Live
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Smart suggestions powered by predictive analytics
                </p>
              </div>
            </div>
            <button className="text-xs text-emerald-400/80 hover:text-emerald-300 transition-colors font-medium flex items-center gap-1">
              View All <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Suggestion Cards */}
          <div className="p-5 space-y-3">
            {aiSuggestions.map((suggestion) => {
              const u = urgencyMap[suggestion.urgency];
              const Icon = suggestion.icon;
              return (
                <div
                  key={suggestion.id}
                  className={cn(
                    'group relative flex items-start gap-4 p-4 rounded-xl border transition-all duration-200 hover:bg-white/[0.02] cursor-default',
                    u.border,
                    'bg-white/[0.01]'
                  )}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      'shrink-0 p-2.5 rounded-xl border',
                      u.bg,
                      u.border
                    )}
                  >
                    <Icon className={cn('h-5 w-5', u.text)} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-white leading-snug">
                          {suggestion.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          {suggestion.description}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider border',
                          u.bg,
                          u.text,
                          u.border
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full animate-pulse',
                            u.dot
                          )}
                        />
                        {suggestion.urgency}
                      </span>
                    </div>
                    <button
                      className={cn(
                        'mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97]',
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                      )}
                    >
                      <Sparkles className="h-3 w-3" />
                      {suggestion.action}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity — 1/3 width */}
        <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-white/[0.06]">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-400" />
              Live Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time system events
            </p>
          </div>
          <div className="p-4 space-y-1">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
              >
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-300 leading-snug">
                    {item.action}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Mini Revenue Chart Placeholder */}
          <div className="mx-4 mb-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">
              Revenue Trend (7D)
            </p>
            <div className="flex items-end gap-1.5 h-16">
              {[35, 55, 42, 68, 52, 80, 72].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-emerald-500/40 to-emerald-400/20 transition-all hover:from-emerald-500/60 hover:to-emerald-400/40"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-slate-600">Mon</span>
              <span className="text-[10px] text-slate-600">Sun</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
