// app/admin/orders/page.tsx
'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Suspense } from 'react';
import {
  ShoppingCart, Filter, ChevronDown, MoreHorizontal, ArrowUpDown,
  Package, Truck, CheckCircle2, Clock, CreditCard, Hash, Loader2,
  RefreshCw, AlertTriangle, XCircle, Eye, User, MapPin, Phone, Calendar, Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  fetchAdminOrders, updateOrderStatus, fetchOrderStats,
  type AdminOrder, type AdminOrderStats,
} from '@/lib/admin-api';

/* ── Status Config ── */
const orderStatusConfig: Record<string, { label: string; icon: any; bg: string; text: string; border: string; dot: string; step: number }> = {
  PENDING: { label: 'Chờ xử lý', icon: Clock, bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25', dot: 'bg-amber-400', step: 1 },
  PROCESSING: { label: 'Đang xử lý', icon: Package, bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25', dot: 'bg-cyan-400', step: 2 },
  SHIPPED: { label: 'Đang giao', icon: Truck, bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/25', dot: 'bg-blue-400', step: 3 },
  DELIVERED: { label: 'Đã giao', icon: CheckCircle2, bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-400', step: 4 },
  CANCELLED: { label: 'Đã hủy', icon: XCircle, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/25', dot: 'bg-red-400', step: 0 },
};

function OrderStatusBadge({ status }: { status: string }) {
  const config = orderStatusConfig[status.toUpperCase()] || orderStatusConfig.PENDING;
  const Icon = config.icon;
  return (
    <div className={cn('inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-sm', config.bg, config.border)}>
      <span className={cn('h-2 w-2 rounded-full shrink-0', config.dot, (status === 'PENDING' || status === 'SHIPPED') && 'animate-pulse')} />
      <Icon className={cn('h-3.5 w-3.5', config.text)} />
      <span className={cn('text-xs font-semibold', config.text)}>{config.label}</span>
    </div>
  );
}

function OrderProgress({ status }: { status: string }) {
  const currentStep = orderStatusConfig[status.toUpperCase()]?.step || 1;
  if (status.toUpperCase() === 'CANCELLED') {
    return <span className="text-xs text-red-400 font-medium bg-red-500/10 px-2 py-1 rounded-md">Đã hủy</span>;
  }
  const steps = [{ step: 1 }, { step: 2 }, { step: 3 }, { step: 4 }];
  return (
    <div className="flex items-center gap-1 w-full max-w-[200px]">
      {steps.map((s, idx) => (
        <div key={s.step} className="flex items-center flex-1 last:flex-none">
          <div className={cn('h-1.5 w-1.5 rounded-full shrink-0 transition-all duration-500', s.step <= currentStep ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-slate-700')} />
          {idx < steps.length - 1 && <div className={cn('flex-1 h-[2px] mx-0.5 transition-all duration-500', s.step < currentStep ? 'bg-emerald-400/50' : 'bg-slate-700/50')} />}
        </div>
      ))}
    </div>
  );
}

/* ── Custom Search Input ── */
function CustomSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative flex-1 max-w-md">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Tìm theo mã đơn, tên khách, SĐT..."
        className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
      />
    </div>
  );
}

/* ── Page Content ── */
function OrdersPageContent() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [orderStats, setOrderStats] = useState<AdminOrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBackgroundRefetching, setIsBackgroundRefetching] = useState(false);
  const [error, setError] = useState('');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>('ALL');
  
  // Detail Panel
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadOrders = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    else setIsBackgroundRefetching(true);
    setError('');
    
    try {
      const [ordersData, statsData] = await Promise.all([
        fetchAdminOrders({
          keyword: debouncedSearch || undefined,
          status: activeTab !== 'ALL' ? activeTab : undefined,
        }),
        fetchOrderStats(),
      ]);
      setOrders(ordersData);
      setOrderStats(statsData);
      
      // Update selected order if it's currently open
      if (selectedOrder) {
        const updatedSelected = ordersData.find(o => o.id === selectedOrder.id);
        if (updatedSelected) setSelectedOrder(updatedSelected);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
      if (!isBackground) setError('Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
      setIsBackgroundRefetching(false);
    }
  }, [debouncedSearch, activeTab, selectedOrder]);

  // Initial load and filter change
  useEffect(() => {
    loadOrders();
  }, [debouncedSearch, activeTab]);

  // Real-time Polling (every 10 seconds)
  useEffect(() => {
    const intervalId = setInterval(() => {
      loadOrders(true);
    }, 10000);
    return () => clearInterval(intervalId);
  }, [loadOrders]);

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
      // Silently refresh stats
      fetchOrderStats().then(setOrderStats).catch(console.error);
    } catch (err) {
      console.error('Failed to update order status:', err);
      alert('Không thể cập nhật trạng thái đơn hàng');
    }
  };

  const tabs = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'PENDING', label: 'Chờ xử lý' },
    { id: 'PROCESSING', label: 'Đang xử lý' },
    { id: 'SHIPPED', label: 'Đang giao' },
    { id: 'DELIVERED', label: 'Đã giao' },
    { id: 'CANCELLED', label: 'Đã hủy' },
  ];

  if (loading && !isBackgroundRefetching && orders.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-400">Đang tải đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
          <p className="text-sm text-slate-400">{error}</p>
          <button
            onClick={() => loadOrders()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 transition-all text-sm font-medium"
          >
            <RefreshCw className="h-4 w-4" /> Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20">
              <ShoppingCart className="h-6 w-6 text-emerald-400" />
            </div>
            Quản Lý Đơn Hàng
          </h1>
          <p className="text-sm text-slate-400 mt-2">Theo dõi, quản lý trạng thái và xử lý đơn hàng theo thời gian thực</p>
        </div>
        <div className="flex items-center gap-3">
          {isBackgroundRefetching && (
            <span className="text-xs font-medium text-emerald-400 flex items-center gap-1.5 animate-pulse">
              <RefreshCw className="h-3 w-3 animate-spin" /> Đang đồng bộ...
            </span>
          )}
          <button
            onClick={() => loadOrders()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-sm font-semibold hover:bg-slate-700 transition-all active:scale-[0.98]"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Chờ xử lý', value: orderStats?.pending ?? 0, icon: Clock, color: 'amber' },
          { label: 'Đang giao', value: orderStats?.shipped ?? 0, icon: Truck, color: 'blue' },
          { label: 'Đã giao', value: orderStats?.delivered ?? 0, icon: CheckCircle2, color: 'emerald' },
          { label: 'Tổng doanh thu', value: (orderStats?.totalRevenue ?? 0).toLocaleString('vi-VN') + '₫', icon: CreditCard, color: 'violet' },
        ].map((stat) => {
          const colorMap: Record<string, { bg: string; text: string; border: string; glow: string }> = {
            amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', glow: 'group-hover:shadow-amber-500/10' },
            blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', glow: 'group-hover:shadow-blue-500/10' },
            emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'group-hover:shadow-emerald-500/10' },
            violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20', glow: 'group-hover:shadow-violet-500/10' },
          };
          const c = colorMap[stat.color];
          return (
            <div key={stat.label} className={cn('group flex items-center gap-4 p-5 rounded-2xl border bg-slate-900/40 backdrop-blur-md transition-all duration-300 hover:shadow-lg', c.border, c.glow)}>
              <div className={cn('p-3 rounded-xl border', c.bg, c.border)}>
                <stat.icon className={cn('h-6 w-6', c.text)} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
                <p className="text-sm text-slate-400 font-medium mt-0.5">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="bg-slate-900/40 border border-white/10 rounded-2xl backdrop-blur-md overflow-hidden flex flex-col">
        {/* Toolbar & Tabs */}
        <div className="border-b border-white/10">
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center overflow-x-auto hide-scrollbar gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                    activeTab === tab.id 
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" 
                      : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                  )}
                >
                  {tab.label}
                  {tab.id !== 'ALL' && orderStats && (
                    <span className={cn(
                      "ml-2 px-2 py-0.5 rounded-full text-[10px]",
                      activeTab === tab.id ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-500"
                    )}>
                      {tab.id === 'PENDING' ? orderStats.pending :
                       tab.id === 'PROCESSING' ? orderStats.processing :
                       tab.id === 'SHIPPED' ? orderStats.shipped :
                       tab.id === 'DELIVERED' ? orderStats.delivered :
                       tab.id === 'CANCELLED' ? orderStats.cancelled : 0}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {/* Search */}
            <CustomSearch value={searchQuery} onChange={setSearchQuery} />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-black/20 border-b border-white/5">
                {['Mã Đơn', 'Khách Hàng', 'Tổng Tiền', 'Trạng Thái', 'Tiến Trình', 'Ngày Đặt', 'Thao Tác'].map((h) => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 relative">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-16 w-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                        <Package className="h-8 w-8 text-slate-500" />
                      </div>
                      <p className="text-base text-slate-300 font-medium">Không tìm thấy đơn hàng nào</p>
                      <p className="text-sm text-slate-500 mt-1">Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                    </div>
                  </td>
                </tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="group hover:bg-white/[0.03] transition-colors cursor-pointer" onClick={() => setSelectedOrder(order)}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Hash className="h-4 w-4" />
                      </div>
                      <span className="font-mono font-semibold text-slate-200">ORD-{order.id.toString().padStart(4, '0')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors">{order.customerName || 'Khách hàng ẩn danh'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{order.phone || 'Không có SĐT'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-white bg-slate-800/50 px-3 py-1.5 rounded-lg border border-white/5">
                      {Number(order.totalAmount).toLocaleString('vi-VN')}₫
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4">
                    <OrderProgress status={order.status} />
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-300">
                      {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors border border-transparent hover:border-emerald-500/20"
                      onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                      title="Xem chi tiết"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Footer info */}
        <div className="px-6 py-4 bg-black/20 border-t border-white/5 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Hiển thị <span className="font-medium text-white">{orders.length}</span> đơn hàng
          </p>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-xs text-slate-500 font-medium">Dữ liệu được đồng bộ Real-time</span>
          </div>
        </div>
      </div>

      {/* ORDER DETAILS SLIDE PANEL */}
      {selectedOrder && (
        <OrderDetailPanel 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
          onUpdateStatus={handleStatusUpdate} 
        />
      )}
    </div>
  );
}

// ==================== Order Detail Slide Panel ====================

function OrderDetailPanel({ 
  order, 
  onClose, 
  onUpdateStatus 
}: {
  order: AdminOrder; 
  onClose: () => void;
  onUpdateStatus: (id: number, status: string) => void;
}) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    await onUpdateStatus(order.id, newStatus);
    setIsUpdating(false);
  };

  const currentConfig = orderStatusConfig[order.status.toUpperCase()] || orderStatusConfig.PENDING;
  const StatusIcon = currentConfig.icon;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity animate-in fade-in" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-xl bg-slate-900 border-l border-white/10 z-50 overflow-y-auto shadow-2xl animate-in slide-in-from-right flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Chi tiết đơn hàng <span className="text-emerald-400 font-mono">#ORD-{order.id.toString().padStart(4, '0')}</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(order.createdAt).toLocaleString('vi-VN')}
            </p>
          </div>
          <button onClick={onClose} className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Status Controller */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-800/40 border border-white/10 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Cập Nhật Trạng Thái</h3>
            <div className="flex flex-wrap gap-2">
              {Object.keys(orderStatusConfig).map((statusKey) => {
                const config = orderStatusConfig[statusKey];
                const isActive = order.status.toUpperCase() === statusKey;
                const Icon = config.icon;
                
                return (
                  <button
                    key={statusKey}
                    disabled={isActive || isUpdating}
                    onClick={() => handleStatusChange(statusKey)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                      isActive 
                        ? cn(config.bg, config.border, config.text, "border shadow-lg scale-105") 
                        : "bg-slate-900 border border-white/5 text-slate-400 hover:bg-slate-800 hover:text-white hover:border-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {config.label}
                    {isActive && <CheckCircle2 className="h-3.5 w-3.5 ml-1 opacity-70" />}
                  </button>
                );
              })}
            </div>
            
            <div className="mt-6 pt-5 border-t border-white/5">
               <OrderProgress status={order.status} />
            </div>
          </div>

          {/* Customer & Shipping Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-800/50 border border-white/5 p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-400" /> Thông tin khách hàng
              </h3>
              <div className="space-y-3">
                <p className="text-base text-white font-medium">{order.customerName || 'Không có tên'}</p>
                <p className="text-sm text-slate-400 flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  {order.phone || 'Không có SĐT'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-800/50 border border-white/5 p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400" /> Địa chỉ giao hàng
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {order.shippingAddress || 'Không có địa chỉ'}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="rounded-2xl bg-slate-800/50 border border-white/5 overflow-hidden">
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Package className="h-4 w-4 text-violet-400" /> 
                Sản phẩm đã đặt ({order.items.length})
              </h3>
            </div>
            <div className="p-2">
              <table className="w-full text-sm">
                <thead className="text-xs text-slate-500 bg-black/20 rounded-lg">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium rounded-l-lg">Sản phẩm</th>
                    <th className="px-4 py-3 text-center font-medium">SL</th>
                    <th className="px-4 py-3 text-right font-medium rounded-r-lg">Đơn giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.productImage ? (
                            <img src={item.productImage} alt={item.productName} className="h-10 w-10 rounded-lg object-cover bg-slate-800" />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-slate-800 flex items-center justify-center">
                              <Package className="h-5 w-5 text-slate-500" />
                            </div>
                          )}
                          <p className="text-slate-200 font-medium line-clamp-2">{item.productName}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-300 font-medium">
                        x{item.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-300 font-medium">
                        {Number(item.price).toLocaleString('vi-VN')}₫
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Total */}
            <div className="bg-slate-900/50 p-5 flex items-center justify-between border-t border-white/5">
              <span className="text-base text-slate-300 font-medium">Tổng thanh toán</span>
              <span className="text-2xl font-bold text-emerald-400">
                {Number(order.totalAmount).toLocaleString('vi-VN')}₫
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-8 w-8 text-emerald-400 animate-spin" /></div>}>
      <OrdersPageContent />
    </Suspense>
  );
}
