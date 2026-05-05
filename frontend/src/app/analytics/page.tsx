'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  Users,
  Package,
  Warehouse,
  AlertTriangle,
  ArrowUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { fetchAdminStats, type AdminDashboardStats } from '@/lib/admin-api';

const topProducts = [
  { name: 'Premium Whey Protein', sales: 342, trend: 'up' as const },
  { name: 'Omega-3 Fish Oil', sales: 289, trend: 'up' as const },
  { name: 'Multivitamin Complex', sales: 256, trend: 'down' as const },
  { name: 'Collagen Peptides', sales: 198, trend: 'up' as const },
  { name: 'Vitamin D3 + K2', sales: 187, trend: 'up' as const },
];

const monthlyData = [
  { month: 'Oct', revenue: 12500 },
  { month: 'Nov', revenue: 15200 },
  { month: 'Dec', revenue: 21800 },
  { month: 'Jan', revenue: 18400 },
  { month: 'Feb', revenue: 19700 },
  { month: 'Mar', revenue: 23100 },
];
const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue));

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch {
      // fallback — show page without live stats
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadStats(); }, []);

  return (
    
      <div className="min-h-screen bg-transparent p-6 md:p-8">
        <motion.div
          className="max-w-7xl mx-auto space-y-8"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {/* Header */}
          <motion.div className="flex items-center justify-between" variants={fadeInUp}>
            <div>
              <h1 className="text-3xl font-bold text-text flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-cyan-400" />
                Phân Tích &amp; Báo Cáo
              </h1>
              <p className="text-text-muted mt-1">Thống kê chi tiết về hiệu suất cửa hàng của bạn</p>
            </div>
            <button
              onClick={loadStats}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-400 hover:bg-primary/20 transition-colors text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </motion.div>

          {/* Thực Tế Stats from API */}
          {stats && (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              variants={fadeInUp}
            >
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <Package className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
                    <ArrowUp className="w-3 h-3" /> Live
                  </span>
                </div>
                <p className="text-2xl font-bold text-text">{stats.totalProducts}</p>
                <p className="text-sm text-text-muted">Tổng Sản Phẩm</p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-xs font-medium text-blue-400 flex items-center gap-0.5">
                    <ArrowUp className="w-3 h-3" /> Live
                  </span>
                </div>
                <p className="text-2xl font-bold text-text">{stats.totalUsers}</p>
                <p className="text-sm text-text-muted">Khách Hàng</p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  </div>
                  <span className="text-xs font-medium text-red-500 flex items-center gap-0.5">
                    ⚠ Critical
                  </span>
                </div>
                <p className="text-2xl font-bold text-text">{stats.criticalExpiryLots}</p>
                <p className="text-sm text-text-muted">Lô Sắp Hết Hạn (&lt;30 ngày)</p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                    <Warehouse className="w-5 h-5 text-violet-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-text">{stats.totalLots}</p>
                <p className="text-sm text-text-muted">Tổng Lô Hàng</p>
              </Card>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Biểu Đồ Doanh Thu (simulated) */}
            <motion.div variants={fadeInUp} className="lg:col-span-2">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-text mb-6">Doanh Thu Hàng Tháng</h3>
                <div className="flex items-end gap-4 h-48">
                  {monthlyData.map((d) => (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs font-medium text-text-muted">
                        {(d.revenue / 1000).toFixed(0)}k₫
                      </span>
                      <motion.div
                        className="w-full bg-gradient-to-t from-primary to-emerald-400 rounded-t-lg"
                        initial={{ height: 0 }}
                        animate={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                      />
                      <span className="text-xs text-text-muted">{d.month}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Top Products */}
            <motion.div variants={fadeInUp}>
              <Card className="p-6 h-full">
                <h3 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" /> Sản Phẩm Bán Chạy
                </h3>
                <div className="space-y-4">
                  {topProducts.map((p, i) => (
                    <div key={p.name} className="flex items-center gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text truncate">{p.name}</p>
                        <p className="text-xs text-text-muted">{p.sales} đã bán</p>
                      </div>
                      <TrendingUp className={`w-4 h-4 ${p.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`} />
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Inventory Alert Summary */}
          {stats && (stats.criticalExpiryLots > 0 || stats.lowStockLots > 0) && (
            <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.criticalExpiryLots > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-red-800">Hết hạn nghiêm trọng</h4>
                    <p className="text-sm text-red-700 mt-1">
                      <strong>{stats.criticalExpiryLots} lô hàng</strong> sẽ hết hạn trong 30 ngày tới. Xem xét chạy Flash Sale để giải phóng hàng.
                    </p>
                  </div>
                </div>
              )}
              {stats.lowStockLots > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <Warehouse className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-amber-800">Tồn kho thấp</h4>
                    <p className="text-sm text-amber-700 mt-1">
                      <strong>{stats.lowStockLots} lô hàng</strong> có số lượng dưới 20 đơn vị. Cần xem xét nhập hàng thêm.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* AI Insight */}
          <motion.div
            variants={fadeInUp}
            className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-xl p-6 border border-primary/20"
          >
            <div className="flex items-start gap-4">
              <motion.div
                className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0"
                animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </motion.div>
              <div>
                <h3 className="font-semibold text-text mb-1">Phân Tích AI</h3>
                <p className="text-sm text-text-muted">
                  {stats
                    ? `Hệ thống đang quản lý ${stats.totalProducts} sản phẩm với ${stats.totalLots} lô hàng.
                      ${stats.criticalExpiryLots > 0 ? ` Cảnh báo: ${stats.criticalExpiryLots} lô sắp hết hạn — đề xuất chạy Flash Sale để đẩy hàng.` : ''}
                      ${stats.lowStockLots > 0 ? ` ${stats.lowStockLots} lô có tồn kho thấp, cân nhắc nhập hàng.` : ' Tồn kho đang ổn định.'}
                      Có ${stats.totalUsers} khách hàng đang hoạt động.`
                    : 'Doanh thu đang tăng +12.5% tháng này. Whey Protein và Omega-3 đang thúc đẩy doanh số nhiều nhất. Cân nhắc chạy Flash Sale cho Multivitamin Complex để cải thiện hiệu suất đang giảm.'}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    
  );
}
