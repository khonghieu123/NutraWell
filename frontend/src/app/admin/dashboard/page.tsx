// d:\PTHTTTDT\frontend\src\app\admin\dashboard\page.tsx
'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, DollarSign, ShoppingCart, Package, Users,
  AlertTriangle, Calendar, RefreshCw, Loader2, Warehouse,
  TrendingUp, Clock, CheckCircle2, Truck, Box, ShieldAlert,
  X, ChevronRight, Settings2, Tag, Trash2, Sparkles, Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  fetchAdminStats, fetchCriticalLots, fetchAdminOrdersPage, fetchAdminLots,
  type AdminDashboardStats, type ProductLot, type AdminOrder
} from '@/lib/admin-api';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-slate-900 border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            {title}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="overflow-y-auto max-h-[75vh] p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [criticalLots, setCriticalLots] = useState<ProductLot[]>([]);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isRecentOrderModalOpen, setIsRecentOrderModalOpen] = useState(false);
  
  // States for Order Status Modal
  const [orderStatusModalState, setOrderStatusModalState] = useState({ isOpen: false, status: '', title: '' });
  const [filteredOrders, setFilteredOrders] = useState<AdminOrder[]>([]);
  const [orderLoading, setOrderLoading] = useState(false);

  // States for Lot Alert Modal
  const [lotModalState, setLotModalState] = useState({ isOpen: false, type: '', title: '' });
  const [filteredLots, setFilteredLots] = useState<ProductLot[]>([]);
  const [lotLoading, setLotLoading] = useState(false);

  // AI Analyst States
  const [aiReport, setAiReport] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [activeAiTab, setActiveAiTab] = useState<'summary' | 'inventory' | 'marketing' | 'growth'>('summary');
  const [aiLoadingText, setAiLoadingText] = useState('Đang thu thập số liệu doanh số & tồn kho...');

  const generateAIReport = async () => {
    if (!stats) return;
    setAiLoading(true);
    setAiError('');
    setAiReport(null);
    
    // Animate loader text
    const texts = [
      'Đang thu thập số liệu doanh số & tồn kho...',
      'Đang phân tích hạn sử dụng của các lô thuốc...',
      'Đang chạy thuật toán đề xuất chiến dịch Flash Sale...',
      'AI đang lập báo cáo chiến lược doanh nghiệp tối ưu...'
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < texts.length - 1) {
        i++;
        setAiLoadingText(texts[i]);
      }
    }, 2000);

    try {
      const res = await fetch('/api/admin/ai-analyst', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ stats, criticalLots })
      });
      clearInterval(interval);
      if (!res.ok) throw new Error('Không thể tạo báo cáo AI');
      const data = await res.json();
      setAiReport(data);
    } catch (err) {
      clearInterval(interval);
      setAiError('Không thể kết nối dịch vụ phân tích AI. Vui lòng thử lại sau.');
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, lotsData, ordersData] = await Promise.all([
        fetchAdminStats(),
        fetchCriticalLots(),
        fetchAdminOrdersPage({ page: 0, size: 50 }),
      ]);
      setStats(statsData);
      setCriticalLots(lotsData);
      setRecentOrders(ordersData.content);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Không thể tải dữ liệu tổng quan. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const interval = setInterval(() => { loadData(); }, 60000); // 1 minute
    return () => clearInterval(interval);
  }, [loadData]);

  // Generate Chart Data from Recent Orders
  const chartData = useMemo(() => {
    if (!recentOrders.length) return [];
    const grouped: Record<string, { date: string, revenue: number, orders: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
      grouped[dateStr] = { date: dateStr, revenue: 0, orders: 0 };
    }
    recentOrders.forEach(order => {
      const d = new Date(order.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
      if (grouped[d]) {
        grouped[d].revenue += order.totalAmount;
        grouped[d].orders += 1;
      }
    });
    return Object.values(grouped);
  }, [recentOrders]);

  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const openOrderStatusModal = async (status: string, title: string) => {
    setOrderStatusModalState({ isOpen: true, status, title });
    setOrderLoading(true);
    try {
      const res = await fetchAdminOrdersPage({ page: 0, size: 200, status });
      setFilteredOrders(res.content);
    } catch(e) {
      console.error(e);
    } finally {
      setOrderLoading(false);
    }
  };

  const openLotModal = async (type: string, title: string) => {
    setLotModalState({ isOpen: true, type, title });
    setLotLoading(true);
    try {
      const res = await fetchAdminLots();
      let filtered = res;
      if (type === 'critical') {
        filtered = res.filter(l => l.daysUntilExpiry <= 30);
      } else if (type === 'warning') {
        filtered = res.filter(l => l.daysUntilExpiry > 30 && l.daysUntilExpiry <= 90);
      } else if (type === 'lowStock') {
        filtered = res.filter(l => l.currentQuantity < 20);
      }
      setFilteredLots(filtered);
    } catch(e) {
      console.error(e);
    } finally {
      setLotLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-emerald-400 animate-spin" />
          <p className="text-base text-slate-400 font-medium">Đang tải dữ liệu tổng quan...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="p-5 rounded-3xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="h-10 w-10 text-red-400" />
          </div>
          <p className="text-lg font-bold text-slate-300">{error}</p>
          <button onClick={loadData} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 transition-all font-bold">
            <RefreshCw className="h-5 w-5" /> Thử lại
          </button>
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-white/10 p-4 rounded-xl shadow-2xl">
          <p className="text-white font-bold mb-2">{label}</p>
          <p className="text-emerald-400 text-sm font-semibold">Doanh thu: {payload[0].value.toLocaleString('vi-VN')} ₫</p>
          {payload[1] && <p className="text-cyan-400 text-sm font-semibold mt-1">Đơn hàng: {payload[1].value} đơn</p>}
        </div>
      );
    }
    return null;
  };

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'PENDING': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'PROCESSING': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'SHIPPED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'DELIVERED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'CANCELLED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };
  const statusLabels: any = { PENDING: 'Chờ Xử Lý', PROCESSING: 'Đang Xử Lý', SHIPPED: 'Đang Giao', DELIVERED: 'Đã Giao', CANCELLED: 'Đã Hủy' };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <LayoutDashboard className="h-8 w-8 text-emerald-400" />
            </div>
            Tổng Quan Hệ Thống
          </h1>
          <p className="text-base text-slate-400 mt-3">
            Báo cáo hoạt động kinh doanh, thống kê biểu đồ và cảnh báo tồn kho.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-900 border border-white/10 text-base font-medium text-slate-300 shadow-sm">
            <Calendar className="h-5 w-5 text-emerald-400" />
            {today}
          </div>
          <button onClick={loadData} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 text-white text-base font-bold border border-white/10 hover:bg-slate-700 transition-all shadow-lg hover:shadow-xl group">
            <RefreshCw className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" />
            Đồng bộ
          </button>
        </div>
      </div>

      {stats && (
        <>
          {/* ── AI Executive Analyst Section ── */}
          <div className="rounded-3xl border border-emerald-500/20 bg-slate-950/50 backdrop-blur-xl p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-400/30 animate-pulse">
                  <Brain className="h-8 w-8 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    Trợ Lý Giám Đốc AI (NutraWell Intelligence)
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-400/20 uppercase tracking-widest animate-pulse">Enterprise</span>
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">Hệ thống AI tự động phân tích doanh số, hiệu quả đơn hàng và tối ưu hóa tồn kho dược phẩm.</p>
                </div>
              </div>
              {!aiLoading && !aiReport && (
                <button
                  onClick={generateAIReport}
                  className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all shrink-0 group transform hover:-translate-y-0.5 active:translate-y-0 duration-200"
                >
                  <Sparkles className="h-5 w-5 text-white animate-pulse" />
                  Kích Hoạt Phân Tích AI
                </button>
              )}
            </div>

            {/* AI Error Display */}
            {aiError && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                {aiError}
                <button onClick={generateAIReport} className="ml-auto text-xs bg-red-500/20 border border-red-500/30 px-3 py-1 rounded-lg hover:bg-red-500/30 font-bold transition-all">Thử lại</button>
              </div>
            )}

            {/* AI Loading State */}
            {aiLoading && (
              <div className="flex flex-col items-center justify-center py-16 px-6 space-y-4 animate-in fade-in duration-200">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/10 border-t-emerald-400 animate-spin" />
                  <Brain className="h-8 w-8 text-emerald-400 animate-pulse" />
                </div>
                <p className="text-emerald-400 font-extrabold text-lg tracking-wide animate-pulse">{aiLoadingText}</p>
                <p className="text-slate-500 text-xs tracking-wider uppercase">Vui lòng giữ kết nối hệ thống...</p>
              </div>
            )}

            {/* AI Report Result Display */}
            {aiReport && !aiLoading && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                {/* Tabs selection (Left column) */}
                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-1">Mục Lục Báo Cáo AI</p>
                  {[
                    { id: 'summary', title: '📊 Tóm Tắt Chiến Lược', desc: 'Đánh giá tài chính tổng quan' },
                    { id: 'inventory', title: '📦 Quản Trị Kho Hàng', desc: 'Cảnh báo hạn dùng & tối ưu tồn' },
                    { id: 'marketing', title: '🏷️ Tiếp Thị Tối Ưu', desc: 'Đề xuất chiến dịch Flash Sale' },
                    { id: 'growth', title: '📈 Tăng Trưởng Dài Hạn', desc: 'Mở rộng thị phần & người dùng' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveAiTab(tab.id as any)}
                      className={cn(
                        "w-full flex flex-col p-4 rounded-2xl border text-left transition-all duration-200 hover:bg-white/[0.02]",
                        activeAiTab === tab.id
                          ? "bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border-emerald-500/40 shadow-inner"
                          : "bg-transparent border-white/5"
                      )}
                    >
                      <span className={cn("font-bold text-base", activeAiTab === tab.id ? "text-emerald-400" : "text-white")}>
                        {tab.title}
                      </span>
                      <span className="text-xs text-slate-500 mt-1">{tab.desc}</span>
                    </button>
                  ))}

                  <button
                    onClick={generateAIReport}
                    className="mt-4 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white/[0.04] border border-white/10 text-slate-300 font-bold hover:bg-white/[0.08] hover:text-white transition-all text-sm group"
                  >
                    <RefreshCw className="h-4 w-4 text-emerald-400 group-hover:rotate-180 transition-transform duration-500" />
                    Chạy Lại Phân Tích AI
                  </button>
                </div>

                {/* Tab content (Right column) */}
                <div className="lg:col-span-8 bg-white/[0.01] border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white pb-3 border-b border-white/5 flex items-center gap-2">
                      {activeAiTab === 'summary' && '📊 Tóm Tắt Chiến Lược Doanh Nghiệp'}
                      {activeAiTab === 'inventory' && '📦 Đánh Giá Kho & Hạn Dùng Thuốc'}
                      {activeAiTab === 'marketing' && '🏷️ Chiến Dịch Tiếp Thị Cận Expiry'}
                      {activeAiTab === 'growth' && '📈 Chiến Lược Tăng Trưởng Hệ Thống'}
                    </h3>
                    
                    <div className="text-slate-300 text-base leading-relaxed space-y-3 font-medium">
                      {activeAiTab === 'summary' && <p className="whitespace-pre-line">{aiReport.executiveSummary}</p>}
                      {activeAiTab === 'inventory' && <p className="whitespace-pre-line">{aiReport.inventoryInsights}</p>}
                      {activeAiTab === 'marketing' && <p className="whitespace-pre-line">{aiReport.marketingCampaign}</p>}
                      {activeAiTab === 'growth' && <p className="whitespace-pre-line">{aiReport.growthStrategy}</p>}
                    </div>
                  </div>

                  {/* Recommendations Actions below content */}
                  {aiReport.strategicActions && aiReport.strategicActions.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-white/5">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3.5 flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Hành Động Khuyên Dùng Khẩn Cấp Từ AI:</p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        {aiReport.strategicActions.map((action: any, idx: number) => (
                          <Link
                            key={idx}
                            href={action.actionUrl}
                            className="flex-1 flex items-center justify-between p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all font-bold group"
                          >
                            <div>
                              <p className="text-sm text-emerald-400 font-extrabold">{action.title}</p>
                              <p className="text-xs text-slate-400 font-medium mt-1">{action.description}</p>
                            </div>
                            <ChevronRight className="h-5 w-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Key Metrics ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <Link href="/admin/orders" className="group relative p-6 rounded-3xl border bg-slate-900/60 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-slate-800/80 shadow-lg border-emerald-500/30 hover:shadow-emerald-500/20">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider group-hover:text-emerald-400 transition-colors">Tổng Doanh Thu</p>
                  <p className="text-3xl font-black text-white mt-2">{stats.estimatedRevenue.toLocaleString('vi-VN')} ₫</p>
                  <p className="text-sm font-medium text-slate-500 mt-2 flex items-center gap-1.5">Xem tất cả đơn hàng <ChevronRight className="h-4 w-4" /></p>
                </div>
                <div className="p-4 rounded-2xl border bg-emerald-500/10 border-emerald-500/30"><DollarSign className="h-8 w-8 text-emerald-400" /></div>
              </div>
            </Link>

            <button onClick={() => setIsRecentOrderModalOpen(true)} className="text-left group relative p-6 rounded-3xl border bg-slate-900/60 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-slate-800/80 shadow-lg border-cyan-500/30 hover:shadow-cyan-500/20">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider group-hover:text-cyan-400 transition-colors">Tổng Đơn Hàng</p>
                  <p className="text-3xl font-black text-white mt-2">{stats.totalOrders.toLocaleString()}</p>
                  <p className="text-sm font-medium text-slate-500 mt-2 flex items-center gap-1.5">Mở danh sách <ChevronRight className="h-4 w-4" /></p>
                </div>
                <div className="p-4 rounded-2xl border bg-cyan-500/10 border-cyan-500/30"><ShoppingCart className="h-8 w-8 text-cyan-400" /></div>
              </div>
            </button>

            <Link href="/admin/products" className="group relative p-6 rounded-3xl border bg-slate-900/60 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-slate-800/80 shadow-lg border-violet-500/30 hover:shadow-violet-500/20">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider group-hover:text-violet-400 transition-colors">Sản Phẩm</p>
                  <p className="text-3xl font-black text-white mt-2">{stats.totalProducts.toLocaleString()}</p>
                  <p className="text-sm font-medium text-slate-500 mt-2 flex items-center gap-1.5">Quản lý sản phẩm <ChevronRight className="h-4 w-4" /></p>
                </div>
                <div className="p-4 rounded-2xl border bg-violet-500/10 border-violet-500/30"><Package className="h-8 w-8 text-violet-400" /></div>
              </div>
            </Link>

            <Link href="/admin/users" className="group relative p-6 rounded-3xl border bg-slate-900/60 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-slate-800/80 shadow-lg border-amber-500/30 hover:shadow-amber-500/20">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider group-hover:text-amber-400 transition-colors">Người Dùng</p>
                  <p className="text-3xl font-black text-white mt-2">{stats.totalUsers.toLocaleString()}</p>
                  <p className="text-sm font-medium text-slate-500 mt-2 flex items-center gap-1.5">Quản lý tài khoản <ChevronRight className="h-4 w-4" /></p>
                </div>
                <div className="p-4 rounded-2xl border bg-amber-500/10 border-amber-500/30"><Users className="h-8 w-8 text-amber-400" /></div>
              </div>
            </Link>
          </div>

          {/* ── Charts Section ── */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl p-8">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                <TrendingUp className="h-6 w-6 text-emerald-400" />
                Biểu Đồ Doanh Thu (7 Ngày Gần Nhất)
              </h2>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#022c22' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl p-8">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                <Box className="h-6 w-6 text-cyan-400" />
                Số Lượng Đơn (7 Ngày)
              </h2>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#334155', opacity: 0.4 }} />
                    <Bar dataKey="orders" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* ── Order Status Overview ── */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="px-8 py-6 border-b border-white/10 bg-white/[0.02]">
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                  <Box className="h-6 w-6 text-blue-400" />
                  Tiến Trình Đơn Hàng Tương Đương
                </h2>
              </div>
              <div className="p-8 grid grid-cols-2 gap-6">
                {[
                  { label: 'Chờ Xử Lý', value: stats.pendingOrders, icon: Clock, color: 'amber', status: 'PENDING' },
                  { label: 'Đang Xử Lý', value: stats.processingOrders, icon: Package, color: 'cyan', status: 'PROCESSING' },
                  { label: 'Đang Giao', value: stats.shippedOrders, icon: Truck, color: 'blue', status: 'SHIPPED' },
                  { label: 'Đã Giao', value: stats.deliveredOrders, icon: CheckCircle2, color: 'emerald', status: 'DELIVERED' },
                ].map((item) => {
                  const colors: Record<string, { bg: string; text: string; border: string }> = {
                    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
                    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
                    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
                    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
                  };
                  const c = colors[item.color];
                  return (
                    <button 
                      key={item.label} 
                      onClick={() => openOrderStatusModal(item.status, `Đơn hàng: ${item.label}`)}
                      className={cn('flex items-center gap-5 p-5 rounded-2xl border bg-slate-950/50 text-left transition-all hover:-translate-y-1 hover:bg-slate-800/80', c.border)}
                    >
                      <div className={cn('p-3 rounded-xl border', c.bg, c.border)}>
                        <item.icon className={cn('h-6 w-6', c.text)} />
                      </div>
                      <div>
                        <p className="text-3xl font-black text-white">{item.value}</p>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wide mt-1">{item.label}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Inventory Alerts Overview ── */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="px-8 py-6 border-b border-white/10 bg-white/[0.02]">
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                  <ShieldAlert className="h-6 w-6 text-red-400" />
                  Cảnh Báo Kho Hàng
                </h2>
              </div>
              <div className="p-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: 'Sắp Hết Hạn (<30 Ngày)', value: stats.criticalExpiryLots, color: 'red', type: 'critical' },
                  { label: 'Sắp Tới Hạn (<90 Ngày)', value: stats.highRiskLots, color: 'orange', type: 'warning' },
                  { label: 'Tồn Kho Thấp (<20)', value: stats.lowStockLots, color: 'violet', type: 'lowStock' },
                ].map((item) => {
                  const colors: Record<string, { bg: string; text: string; border: string }> = {
                    red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' },
                    orange: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
                    violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/30' },
                  };
                  const c = colors[item.color];
                  return (
                    <button 
                      key={item.label} 
                      onClick={() => openLotModal(item.type, `Sản phẩm & Lô hàng: ${item.label}`)}
                      className={cn('flex flex-col items-center justify-center p-6 rounded-2xl border bg-slate-950/50 text-center transition-all hover:-translate-y-1 hover:bg-slate-900', c.border)}
                    >
                      <p className={cn('text-4xl font-black mb-2', c.text)}>{item.value}</p>
                      <p className="text-sm font-bold text-slate-300 leading-snug uppercase">{item.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Critical Expiry Lots List (Initial View) ── */}
      <div className="rounded-3xl border border-red-500/30 bg-red-950/10 backdrop-blur-xl overflow-hidden shadow-xl shadow-red-500/5">
        <div className="px-8 py-6 border-b border-red-500/20 bg-red-500/5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-red-400 flex items-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              Danh Sách Lô Hàng Khẩn Cấp (Sắp Hết Hạn)
            </h2>
            <p className="text-sm text-slate-400 mt-2">Dữ liệu lấy trực tiếp từ cơ sở dữ liệu kho.</p>
          </div>
          <Link href="/admin/inventory" className="px-4 py-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 font-bold transition-all text-sm">
            Quản lý Kho
          </Link>
        </div>
        <div className="p-2 sm:p-6">
          {criticalLots.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="p-4 rounded-full bg-emerald-500/10 mb-4"><CheckCircle2 className="h-10 w-10 text-emerald-400" /></div>
              <p className="text-lg font-bold text-emerald-400">Tuyệt vời!</p>
              <p className="text-base text-slate-400 mt-1">Hiện không có lô hàng nào sắp hết hạn trong 30 ngày tới.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-red-500/20">
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider">Mã Lô</th>
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider min-w-[200px]">Sản Phẩm</th>
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider">Số Lượng</th>
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider">Ngày Hết Hạn</th>
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider">Tình Trạng</th>
                    <th className="p-4 text-sm font-bold text-slate-300 uppercase tracking-wider text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-500/10">
                  {criticalLots.map((lot) => (
                    <tr key={lot.id} className="hover:bg-red-500/5 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-300">{lot.lotNumber}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 overflow-hidden shrink-0">
                            {lot.thumbnailUrl ? <img src={lot.thumbnailUrl} alt={lot.productName} className="w-full h-full object-cover" /> : <Warehouse className="w-full h-full p-2 text-slate-500" />}
                          </div>
                          <span className="font-bold text-white text-base">{lot.productName || 'Không xác định'}</span>
                        </div>
                      </td>
                      <td className="p-4 text-base font-bold text-white">{lot.currentQuantity}</td>
                      <td className="p-4"><p className="text-base font-bold text-white">{new Date(lot.expiryDate).toLocaleDateString('vi-VN')}</p></td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-bold shadow-inner">
                          <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
                          Còn {lot.daysUntilExpiry} ngày
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href="/admin/marketing" className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors border border-emerald-500/20 group relative" title="Tạo Flash Sale Thanh Lý">
                            <Tag className="w-4 h-4" />
                            <span className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-800 text-emerald-400 text-xs font-bold py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-emerald-500/20 shadow-xl">Tạo Flash Sale</span>
                          </Link>
                          <Link href="/admin/inventory" className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors border border-red-500/20 group relative" title="Tiêu hủy Lô Hàng">
                            <Trash2 className="w-4 h-4" />
                            <span className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-800 text-red-400 text-xs font-bold py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-red-500/20 shadow-xl">Tiêu hủy Lô Hàng</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal: Danh Sách Tổng Đơn Hàng ── */}
      <Modal isOpen={isRecentOrderModalOpen} onClose={() => setIsRecentOrderModalOpen(false)} title={<><ShoppingCart className="h-6 w-6 text-emerald-400" /> Danh Sách Đơn Hàng Gần Đây</>}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Mã Đơn</th>
                <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Khách Hàng</th>
                <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Ngày Đặt</th>
                <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-right">Tổng Tiền</th>
                <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {recentOrders.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">Không có đơn hàng nào</td></tr>
              ) : recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300">#{order.id}</td>
                  <td className="p-4 font-bold text-white">{order.customerName || 'N/A'}</td>
                  <td className="p-4 text-slate-300">{new Date(order.createdAt).toLocaleDateString('vi-VN')} {new Date(order.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</td>
                  <td className="p-4 text-right font-bold text-emerald-400">{Number(order.totalAmount).toLocaleString('vi-VN')}₫</td>
                  <td className="p-4 text-center">
                    <span className={cn("px-3 py-1 rounded-lg text-xs font-bold border", getStatusStyle(order.status))}>{statusLabels[order.status] || order.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-end">
          <Link href="/admin/orders" className="px-6 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-colors">Xem tất cả trong trang Đơn Hàng</Link>
        </div>
      </Modal>

      {/* ── Modal: Danh sách theo Tiến Trình Đơn Hàng ── */}
      <Modal isOpen={orderStatusModalState.isOpen} onClose={() => setOrderStatusModalState(s => ({...s, isOpen: false}))} title={<><Box className="h-6 w-6 text-blue-400" /> {orderStatusModalState.title}</>}>
        {orderLoading ? (
          <div className="flex flex-col items-center justify-center py-12"><Loader2 className="h-8 w-8 text-blue-400 animate-spin" /><p className="mt-2 text-slate-400">Đang tải...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Mã Đơn</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Khách Hàng</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Ngày Đặt</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-right">Tổng Tiền</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredOrders.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-slate-400">Không có đơn hàng nào khớp.</td></tr>
                ) : filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-300">#{order.id}</td>
                    <td className="p-4 font-bold text-white">{order.customerName || 'N/A'}</td>
                    <td className="p-4 text-slate-300">{new Date(order.createdAt).toLocaleDateString('vi-VN')} {new Date(order.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</td>
                    <td className="p-4 text-right font-bold text-emerald-400">{Number(order.totalAmount).toLocaleString('vi-VN')}₫</td>
                    <td className="p-4 text-center">
                      <span className={cn("px-3 py-1 rounded-lg text-xs font-bold border", getStatusStyle(order.status))}>{statusLabels[order.status] || order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* ── Modal: Danh sách Sản phẩm theo Cảnh Báo Kho ── */}
      <Modal isOpen={lotModalState.isOpen} onClose={() => setLotModalState(s => ({...s, isOpen: false}))} title={<><ShieldAlert className="h-6 w-6 text-red-400" /> {lotModalState.title}</>}>
        {lotLoading ? (
          <div className="flex flex-col items-center justify-center py-12"><Loader2 className="h-8 w-8 text-red-400 animate-spin" /><p className="mt-2 text-slate-400">Đang tải dữ liệu lô hàng...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Mã Lô</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider min-w-[200px]">Sản Phẩm</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Số Lượng Tồn</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Ngày Hết Hạn</th>
                  <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-right">Đề Xuất Xử Lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredLots.length === 0 ?
                  <tr><td colSpan={5} className="p-8 text-center text-slate-400">Không có sản phẩm nào thuộc diện cảnh báo này.</td></tr>
                : filteredLots.map(lot => (
                  <tr key={lot.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-300">{lot.lotNumber}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 overflow-hidden shrink-0">
                          {lot.thumbnailUrl ? <img src={lot.thumbnailUrl} alt={lot.productName} className="w-full h-full object-cover" /> : <Warehouse className="w-full h-full p-2 text-slate-500" />}
                        </div>
                        <span className="font-bold text-white text-base">{lot.productName || 'Không xác định'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-base font-bold text-white">{lot.currentQuantity}</td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <p className="text-base font-bold text-white">{new Date(lot.expiryDate).toLocaleDateString('vi-VN')}</p>
                        {lot.daysUntilExpiry <= 90 && (
                           <p className={cn("text-xs font-bold mt-1", lot.daysUntilExpiry <= 30 ? "text-red-400" : "text-orange-400")}>
                             Còn {lot.daysUntilExpiry} ngày
                           </p>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      {lot.daysUntilExpiry <= 90 ? (
                        <Link href="/admin/marketing" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors border border-emerald-500/20 font-bold text-sm">
                          <Tag className="w-4 h-4" /> Bán Thanh Lý
                        </Link>
                      ) : (
                        <Link href="/admin/inventory" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors border border-slate-700 font-bold text-sm">
                          <Settings2 className="w-4 h-4" /> Quản Lý Kho
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

    </div>
  );
}
