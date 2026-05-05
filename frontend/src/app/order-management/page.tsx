'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  ShoppingCart, AlertTriangle, TrendingUp, RefreshCw, Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageHeader, StatCard, Pagination, SearchInput } from '@/components/admin';
import type { Order, OrderStatus } from '@/types/order-management';
import { mockOrders } from '@/data/order-management-mock';

const ITEMS_PER_PAGE = 10;

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Chờ duyệt',
  processing: 'Đang xử lý',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
  refunded: 'Hoàn tiền',
};

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  shipped: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  delivered: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
  refunded: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export default function OrderManagementPage() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Stats
  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    highRisk: orders.filter((o) => o.riskLevel === 'high').length,
    revenue: orders.reduce((s, o) => s + o.total, 0),
  }), [orders]);

  // Filter
  const filtered = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase();
    return orders.filter(
      (o) => o.id.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filtered, currentPage]
  );

  const handleStatusChange = useCallback((orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o
      )
    );
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => prev ? { ...prev, status: newStatus } : prev);
    }
  }, [selectedOrder]);

  const handleRefresh = useCallback(() => {
    setOrders([...mockOrders]);
  }, []);

  return (
    <div className="min-h-screen">
      <PageHeader title="Quản Lý Đơn Hàng" description="Xử lý đơn hàng & phát hiện gian lận AI" icon={ShoppingCart}>
        <button onClick={handleRefresh} className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors">
          <RefreshCw className="h-4 w-4" /> Làm mới
        </button>
      </PageHeader>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Tổng đơn hàng" value={stats.total} icon={ShoppingCart} accent="cyan" />
          <StatCard title="Chờ duyệt" value={stats.pending} icon={AlertTriangle} accent={stats.pending > 0 ? 'amber' : 'emerald'} />
          <StatCard title="Rủi ro cao" value={stats.highRisk} icon={AlertTriangle} accent={stats.highRisk > 0 ? 'red' : 'emerald'} />
          <StatCard title="Doanh thu" value={`$${stats.revenue.toLocaleString()}`} icon={TrendingUp} accent="emerald" />
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo mã đơn hoặc tên khách hàng..." className="max-w-md" />

        {/* Table */}
        <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-slate-800/50">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Mã đơn</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Khách hàng</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Tổng tiền</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Trạng thái</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Rủi ro</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Ngày tạo</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginated.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">{order.id}</td>
                    <td className="px-4 py-3">
                      <p className="text-slate-200 font-medium">{order.customer.name}</p>
                      <p className="text-xs text-slate-500">{order.customer.email}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-200">
                      ${order.total.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className={cn(
                          'px-2 py-1 text-xs font-medium rounded-lg border bg-transparent cursor-pointer focus:outline-none',
                          statusColors[order.status]
                        )}
                      >
                        {Object.entries(statusLabels).map(([key, label]) => (
                          <option key={key} value={key} className="bg-slate-800 text-white">{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full border',
                        order.riskLevel === 'high' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                        order.riskLevel === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                        'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      )}>
                        {order.riskScore}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {order.createdAt.split('T')[0]}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setSelectedOrder(order)} className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors" title="Chi tiết">
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />
        </div>
      </div>

      {/* Order Detail Panel */}
      {selectedOrder && (
        <OrderDetailPanel order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusChange={handleStatusChange} />
      )}
    </div>
  );
}

// ==================== Order Detail Side Panel ====================

function OrderDetailPanel({ order, onClose, onStatusChange }: {
  order: Order; onClose: () => void;
  onStatusChange: (id: string, status: OrderStatus) => void;
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-slate-900 border-l border-white/10 z-50 overflow-y-auto shadow-2xl animate-slide-in">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Đơn hàng {order.id}</h2>
            <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">✕</button>
          </div>

          {/* Customer */}
          <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Khách hàng</h3>
            <p className="text-white font-medium">{order.customer.name}</p>
            <p className="text-sm text-slate-400">{order.customer.email}</p>
            <p className="text-sm text-slate-400">{order.customer.phone}</p>
          </div>

          {/* Items */}
          <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Sản phẩm ({order.items.length})</h3>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300">{item.name} x{item.quantity}</span>
                  <span className="text-slate-200 font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex justify-between font-semibold">
              <span className="text-slate-300">Tổng cộng</span>
              <span className="text-emerald-400">${order.total.toLocaleString()}</span>
            </div>
          </div>

          {/* Status */}
          <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Trạng thái</h3>
            <select
              value={order.status}
              onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
              className="w-full px-3 py-2 rounded-xl text-sm bg-slate-800 border border-white/10 text-slate-200 focus:outline-none focus:border-emerald-500/40"
            >
              {Object.entries(statusLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* AI Risk */}
          <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Phân tích rủi ro AI</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className={cn(
                'text-2xl font-bold',
                order.riskScore > 60 ? 'text-red-400' : order.riskScore > 40 ? 'text-amber-400' : 'text-emerald-400'
              )}>
                {order.riskScore}%
              </div>
              <span className={cn(
                'px-2 py-0.5 text-xs font-medium rounded-full border',
                order.riskLevel === 'high' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                order.riskLevel === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              )}>
                {order.riskLevel === 'high' ? 'Cao' : order.riskLevel === 'medium' ? 'TB' : 'Thấp'}
              </span>
            </div>
            <p className="text-sm text-slate-400">{order.aiRecommendation.reasoning}</p>
          </div>
        </div>

        <style jsx>{`
          @keyframes slide-in {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
          .animate-slide-in { animation: slide-in 0.25s ease-out; }
        `}</style>
      </div>
    </>
  );
}
