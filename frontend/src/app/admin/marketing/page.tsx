'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Megaphone,
  ImageIcon,
  Zap,
  TrendingUp,
  BarChart3,
  Target,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, staggerContainer } from '@/lib/motion';
import { fetchCampaignStats, type CampaignStats } from '@/lib/admin-api';
import { CampaignManager } from '@/components/marketing/campaign-manager';
import { BannerManager } from '@/components/marketing/banner-manager';
import { FlashSaleTimeline } from '@/components/marketing/flash-sale-timeline';

// ==================== Types ====================

type TabType = 'campaigns' | 'banner' | 'flash-sale';

const tabs = [
  { id: 'campaigns' as TabType, label: 'Chiến Dịch', icon: Megaphone, description: 'Quản lý chiến dịch marketing' },
  { id: 'banner' as TabType, label: 'Quản Lý Banner', icon: ImageIcon, description: 'Quản lý hình ảnh quảng cáo' },
  { id: 'flash-sale' as TabType, label: 'Flash Sale', icon: Zap, description: 'Chiến dịch giảm giá chớp nhoáng' },
];

// ==================== Toast Notification ====================

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

function ToastContainer({ toasts, onDismiss }: { toasts: ToastMessage[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={cn(
              'flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-xl border cursor-pointer min-w-[320px]',
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
                : 'bg-red-950/90 border-red-500/30 text-red-200'
            )}
            onClick={() => onDismiss(toast.id)}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ==================== Stats Cards ====================

interface StatsData {
  total: number;
  active: number;
  scheduled: number;
  ended: number;
}

function QuickStats({ stats, loading }: { stats: StatsData | null; loading: boolean }) {
  const items = [
    { label: 'Tổng chiến dịch', value: stats?.total ?? 0, icon: Megaphone, color: 'emerald', change: 'Tất cả' },
    { label: 'Đang hoạt động', value: stats?.active ?? 0, icon: Target, color: 'blue', change: 'Active' },
    { label: 'Đã lên lịch', value: stats?.scheduled ?? 0, icon: BarChart3, color: 'purple', change: 'Scheduled' },
    { label: 'Đã kết thúc', value: stats?.ended ?? 0, icon: TrendingUp, color: 'amber', change: 'Ended' },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6"
    >
      {items.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            variants={fadeInUp}
            custom={index}
            className="relative overflow-hidden bg-slate-900/50 backdrop-blur-sm rounded-2xl p-5 border border-white/[0.08] hover:border-white/[0.15] shadow-lg shadow-emerald-500/5 transition-all group"
          >
            <div className="flex items-start justify-between mb-3">
              <div
                className={cn(
                  'w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110',
                  stat.color === 'emerald' && 'bg-emerald-500/20 text-emerald-400',
                  stat.color === 'blue' && 'bg-blue-500/20 text-blue-400',
                  stat.color === 'purple' && 'bg-purple-500/20 text-purple-400',
                  stat.color === 'amber' && 'bg-amber-500/20 text-amber-400'
                )}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                stat.value
              )}
            </div>
            <div className="text-sm text-slate-400 mb-2">{stat.label}</div>
            <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
              <ArrowRight className="w-3 h-3" />
              {stat.change}
            </div>
            {/* Decorative circle */}
            <div
              className={cn(
                'absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-[0.06]',
                stat.color === 'emerald' && 'bg-emerald-500',
                stat.color === 'blue' && 'bg-blue-500',
                stat.color === 'purple' && 'bg-purple-500',
                stat.color === 'amber' && 'bg-amber-500'
              )}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
}

// ==================== Main Marketing Page ====================

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<TabType>('campaigns');
  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load stats
  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data: CampaignStats = await fetchCampaignStats();
      setStats({
        total: data.total,
        active: data.active,
        scheduled: data.scheduled,
        ended: data.ended,
      });
    } catch (err) {
      console.error('Failed to load campaign stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Toast helpers
  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Callback when data is saved → refresh stats
  const handleDataSaved = useCallback(
    (message?: string) => {
      showToast('success', message || 'Đã lưu thành công!');
      loadStats();
    },
    [showToast, loadStats]
  );

  const handleError = useCallback(
    (message?: string) => {
      showToast('error', message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    },
    [showToast]
  );

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-[1800px] mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-100">Quản Lý Tiếp Thị</h1>
              <p className="text-slate-400 text-sm">
                Quản lý chiến dịch, banner và flash sale — dữ liệu đồng bộ theo thời gian thực
              </p>
            </div>
          </div>
          <div className="flex justify-end mb-4">
            <a 
              href="/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl transition-all border border-slate-700/50 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              Xem trước giao diện cửa hàng
            </a>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <QuickStats stats={stats} loading={statsLoading} />

        {/* Tab Navigation */}
        <div className="bg-slate-900/50 rounded-2xl shadow-sm border border-white/10 p-1.5 mb-6 backdrop-blur-sm">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 flex-1',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {isActive && (
                    <span className="hidden md:inline text-xs opacity-80 ml-1">— {tab.description}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {activeTab === 'campaigns' && (
              <CampaignManager onSaved={handleDataSaved} onError={handleError} />
            )}
            {activeTab === 'banner' && (
              <BannerManager onSaved={handleDataSaved} onError={handleError} />
            )}
            {activeTab === 'flash-sale' && (
              <FlashSaleTimeline onSaved={handleDataSaved} onError={handleError} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
