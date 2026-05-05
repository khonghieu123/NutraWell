// app/admin/marketing/page.tsx
'use client';

import { useState } from 'react';
import {
  Megaphone,
  Plus,
  Zap,
  Calendar,
  Tag,
  Eye,
  Pause,
  Play,
  Trash2,
  Edit3,
  TrendingUp,
  Target,
  BarChart3,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ────────────────── Mock Data ────────────────── */

interface FlashSale {
  id: string;
  title: string;
  description: string;
  productName: string;
  originalPrice: number;
  salePrice: number;
  discount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'ended';
  impressions: number;
  conversions: number;
  expiryReason: boolean; // true = near-expiry push
  bannerColor: string;
}

const flashSales: FlashSale[] = [
  {
    id: '1',
    title: 'Spring Immunity Boost',
    description:
      'Push near-expiry Omega-3 Fish Oil batches with a compelling 30% discount before shelf-life threshold.',
    productName: 'Omega-3 Fish Oil 1000mg',
    originalPrice: 45.99,
    salePrice: 31.99,
    discount: 30,
    startDate: '2026-04-28',
    endDate: '2026-05-15',
    status: 'active',
    impressions: 12450,
    conversions: 892,
    expiryReason: true,
    bannerColor: 'from-emerald-500 to-teal-500',
  },
  {
    id: '2',
    title: 'Gut Health Weekend',
    description:
      'Probiotic Complex batch expiring soon — aggressive 40% off to clear remaining 85 units quickly.',
    productName: 'Probiotic Complex 50B CFU',
    originalPrice: 38.99,
    salePrice: 23.39,
    discount: 40,
    startDate: '2026-05-05',
    endDate: '2026-05-12',
    status: 'scheduled',
    impressions: 0,
    conversions: 0,
    expiryReason: true,
    bannerColor: 'from-violet-500 to-purple-500',
  },
  {
    id: '3',
    title: 'Vitamin D3 Summer Sale',
    description:
      'Seasonal promotion for Vitamin D3. Not expiry-driven — purely demand-based marketing campaign.',
    productName: 'Vitamin D3 5000IU',
    originalPrice: 22.99,
    salePrice: 18.39,
    discount: 20,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
    status: 'ended',
    impressions: 34200,
    conversions: 2180,
    expiryReason: false,
    bannerColor: 'from-amber-500 to-orange-500',
  },
];

/* ────────────────── Status Config ────────────────── */

const saleStatusConfig: Record<
  string,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  active: {
    label: 'Active',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/25',
    dot: 'bg-emerald-400',
  },
  scheduled: {
    label: 'Scheduled',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    border: 'border-cyan-500/25',
    dot: 'bg-cyan-400',
  },
  ended: {
    label: 'Ended',
    bg: 'bg-slate-500/10',
    text: 'text-slate-400',
    border: 'border-slate-500/25',
    dot: 'bg-slate-500',
  },
};

/* ────────────────── Page Component ────────────────── */

export default function AdminMarketingPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'scheduled' | 'ended'>('all');

  const filteredSales =
    activeTab === 'all'
      ? flashSales
      : flashSales.filter((s) => s.status === activeTab);

  const totalImpressions = flashSales.reduce((a, b) => a + b.impressions, 0);
  const totalConversions = flashSales.reduce((a, b) => a + b.conversions, 0);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Megaphone className="h-6 w-6 text-emerald-400" />
            </div>
            Flash Sales & Campaigns
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Manage promotional banners to push near-expiry products and boost
            conversions
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98]">
          <Plus className="h-4 w-4" />
          Create Campaign
        </button>
      </div>

      {/* ── Overview Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Campaigns',
            value: flashSales.filter((s) => s.status === 'active').length,
            icon: Zap,
            color: 'emerald',
          },
          {
            label: 'Total Impressions',
            value: totalImpressions.toLocaleString(),
            icon: Eye,
            color: 'cyan',
          },
          {
            label: 'Conversions',
            value: totalConversions.toLocaleString(),
            icon: Target,
            color: 'teal',
          },
          {
            label: 'Avg Conv. Rate',
            value:
              totalImpressions > 0
                ? `${((totalConversions / totalImpressions) * 100).toFixed(1)}%`
                : '0%',
            icon: BarChart3,
            color: 'violet',
          },
        ].map((stat) => {
          const colorMap: Record<string, { bg: string; text: string; border: string }> = {
            emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
            cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
            teal: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20' },
            violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
          };
          const c = colorMap[stat.color];
          return (
            <div
              key={stat.label}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl border bg-slate-900/60 backdrop-blur-sm',
                c.border
              )}
            >
              <div className={cn('p-2.5 rounded-xl border', c.bg, c.border)}>
                <stat.icon className={cn('h-5 w-5', c.text)} />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Tab Filters ── */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
        {(['all', 'active', 'scheduled', 'ended'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 rounded-lg text-xs font-semibold transition-all capitalize',
              activeTab === tab
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            )}
          >
            {tab === 'all' ? 'All Campaigns' : tab}
          </button>
        ))}
      </div>

      {/* ── Campaign Cards ── */}
      <div className="space-y-4">
        {filteredSales.map((sale) => {
          const st = saleStatusConfig[sale.status];
          return (
            <div
              key={sale.id}
              className="group rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden hover:border-white/[0.12] transition-all"
            >
              {/* Banner Preview Strip */}
              <div
                className={cn(
                  'h-2 bg-gradient-to-r',
                  sale.bannerColor
                )}
              />

              <div className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  {/* Banner Preview Card */}
                  <div className="shrink-0 w-full lg:w-72">
                    <div
                      className={cn(
                        'relative rounded-xl p-5 bg-gradient-to-br overflow-hidden',
                        sale.bannerColor
                      )}
                    >
                      {/* Decorative shapes */}
                      <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-white/5 translate-y-1/3 -translate-x-1/3" />

                      <div className="relative">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                          Flash Sale
                        </p>
                        <h3 className="text-lg font-bold text-white mt-1 leading-tight">
                          {sale.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="text-2xl font-black text-white">
                            {sale.discount}% OFF
                          </span>
                        </div>
                        <p className="text-xs text-white/70 mt-1">
                          {sale.productName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-lg font-bold text-white">
                            {sale.title}
                          </h3>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border',
                              st.bg,
                              st.text,
                              st.border
                            )}
                          >
                            <span
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                st.dot,
                                sale.status === 'active' && 'animate-pulse'
                              )}
                            />
                            {st.label}
                          </span>
                          {sale.expiryReason && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                              <AlertTriangle className="h-3 w-3" />
                              Near-Expiry Push
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-xl">
                          {sale.description}
                        </p>
                      </div>
                    </div>

                    {/* Meta info grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {sale.startDate} → {sale.endDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Tag className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          <span className="line-through text-slate-500">
                            ${sale.originalPrice}
                          </span>{' '}
                          <span className="text-emerald-400 font-semibold">
                            ${sale.salePrice}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Eye className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {sale.impressions.toLocaleString()} impressions
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <TrendingUp className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {sale.conversions.toLocaleString()} conversions
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-5 pt-4 border-t border-white/[0.05]">
                      {sale.status === 'active' && (
                        <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-all">
                          <Pause className="h-3.5 w-3.5" />
                          Pause
                        </button>
                      )}
                      {sale.status === 'scheduled' && (
                        <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all">
                          <Play className="h-3.5 w-3.5" />
                          Activate Now
                        </button>
                      )}
                      <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] hover:text-white transition-all">
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] hover:text-white transition-all">
                        <ExternalLink className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-red-400/70 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all ml-auto">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── AI Suggestion ── */}
      <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.03] backdrop-blur-sm p-6">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-violet-500/15 border border-violet-500/25">
            <Sparkles className="h-5 w-5 text-violet-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              AI Marketing Suggestion
              <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/20 text-[10px] font-semibold text-violet-400 uppercase tracking-wider">
                New
              </span>
            </h3>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
              Based on current inventory analysis, <strong className="text-white">Probiotic Complex 50B CFU (Batch #LOT-2024-PBX-033)</strong> has
              only 30 days until expiry with 85 units remaining. A targeted email
              campaign to 2,400 users who previously purchased probiotics could
              yield an estimated 12% conversion rate.
            </p>
            <button className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/25 hover:bg-violet-500/25 transition-all">
              <Sparkles className="h-3 w-3" />
              Generate Campaign
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
