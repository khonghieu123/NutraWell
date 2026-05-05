// app/admin/orders/page.tsx
'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  ShoppingCart, Filter, Download, ChevronDown, MoreHorizontal, ArrowUpDown,
  Package, Truck, CheckCircle2, Clock, Eye, CreditCard, Hash, Calendar, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import SearchInput from '@/components/ui/SearchInput';

/* ── Mock Data ── */
interface Order {
  id: string; orderNumber: string; customerName: string; customerEmail: string;
  items: { name: string; qty: number }[]; total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  paymentMethod: string; shippingAddress: string; orderDate: string; estimatedDelivery: string;
}

const orders: Order[] = [
  { id: '1', orderNumber: 'NW-29481', customerName: 'Nguyễn Thị Lan', customerEmail: 'lan.nguyen@email.com', items: [{ name: 'Omega-3 Fish Oil 1000mg', qty: 2 }, { name: 'Vitamin D3 5000IU', qty: 1 }], total: 2649000, status: 'pending', paymentMethod: 'Visa •••• 4242', shippingAddress: '123 Nguyễn Huệ, Q.1, TP.HCM', orderDate: '2026-05-02', estimatedDelivery: '2026-05-07' },
  { id: '2', orderNumber: 'NW-29480', customerName: 'Trần Văn Minh', customerEmail: 'minh.tran@email.com', items: [{ name: 'Probiotic Complex 50B CFU', qty: 3 }], total: 2697000, status: 'shipped', paymentMethod: 'Mastercard •••• 8888', shippingAddress: '456 Lê Lợi, Q.3, TP.HCM', orderDate: '2026-04-30', estimatedDelivery: '2026-05-05' },
  { id: '3', orderNumber: 'NW-29479', customerName: 'Lê Thị Hoa', customerEmail: 'hoa.le@email.com', items: [{ name: 'Vitamin D3 5000IU', qty: 2 }, { name: 'Omega-3 Fish Oil 1000mg', qty: 1 }], total: 2119000, status: 'delivered', paymentMethod: 'Momo', shippingAddress: '789 Trần Hưng Đạo, Q.5, TP.HCM', orderDate: '2026-04-28', estimatedDelivery: '2026-05-02' },
];

/* ── Status Config ── */
const orderStatusConfig: Record<string, { label: string; icon: typeof Clock; bg: string; text: string; border: string; dot: string; step: number }> = {
  pending: { label: 'Chờ xử lý', icon: Clock, bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25', dot: 'bg-amber-400', step: 1 },
  processing: { label: 'Đang xử lý', icon: Package, bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25', dot: 'bg-cyan-400', step: 2 },
  shipped: { label: 'Đang giao', icon: Truck, bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/25', dot: 'bg-blue-400', step: 3 },
  delivered: { label: 'Đã giao', icon: CheckCircle2, bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-400', step: 4 },
};

function OrderStatusBadge({ status }: { status: string }) {
  const config = orderStatusConfig[status] || orderStatusConfig.pending;
  const Icon = config.icon;
  return (
    <div className={cn('inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-sm', config.bg, config.border)}>
      <span className={cn('h-2 w-2 rounded-full shrink-0', config.dot, (status === 'pending' || status === 'shipped') && 'animate-pulse')} />
      <Icon className={cn('h-3.5 w-3.5', config.text)} />
      <span className={cn('text-xs font-semibold', config.text)}>{config.label}</span>
    </div>
  );
}

function OrderProgress({ status }: { status: string }) {
  const currentStep = orderStatusConfig[status]?.step || 1;
  const steps = [{ step: 1 }, { step: 2 }, { step: 3 }, { step: 4 }];
  return (
    <div className="flex items-center gap-1 w-full max-w-[200px]">
      {steps.map((s, idx) => (
        <div key={s.step} className="flex items-center flex-1 last:flex-none">
          <div className={cn('h-1.5 w-1.5 rounded-full shrink-0 transition-all', s.step <= currentStep ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-white/10')} />
          {idx < steps.length - 1 && <div className={cn('flex-1 h-[1px] mx-0.5', s.step < currentStep ? 'bg-emerald-400/50' : 'bg-white/[0.06]')} />}
        </div>
      ))}
    </div>
  );
}

/* ── Page Content ── */
function OrdersPageContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter((o) =>
      o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.customerEmail.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const shippedCount = orders.filter((o) => o.status === 'shipped').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
  const totalRevenue = orders.reduce((a, b) => a + b.total, 0);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20"><ShoppingCart className="h-6 w-6 text-emerald-400" /></div>
            Quản Lý Đơn Hàng
          </h1>
          <p className="text-sm text-slate-400 mt-2">Theo dõi và quản lý đơn hàng khách hàng theo thời gian thực</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98]">
          <Download className="h-4 w-4" />Xuất báo cáo
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Chờ xử lý', value: pendingCount, icon: Clock, color: 'amber' },
          { label: 'Đang giao', value: shippedCount, icon: Truck, color: 'blue' },
          { label: 'Đã giao', value: deliveredCount, icon: CheckCircle2, color: 'emerald' },
          { label: 'Tổng doanh thu', value: totalRevenue.toLocaleString('vi-VN') + '₫', icon: CreditCard, color: 'violet' },
        ].map((stat) => {
          const colorMap: Record<string, { bg: string; text: string; border: string }> = {
            amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
            blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
            emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
            violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
          };
          const c = colorMap[stat.color];
          return (
            <div key={stat.label} className={cn('flex items-center gap-4 p-4 rounded-xl border bg-slate-900/60 backdrop-blur-sm', c.border)}>
              <div className={cn('p-2.5 rounded-xl border', c.bg, c.border)}><stat.icon className={cn('h-5 w-5', c.text)} /></div>
              <div><p className="text-xl font-bold text-white">{stat.value}</p><p className="text-xs text-slate-400 font-medium">{stat.label}</p></div>
            </div>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchInput placeholder="Tìm theo mã đơn, tên hoặc email khách..." paramName="query" debounceMs={300} className="flex-1 max-w-md" />
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 border border-white/[0.08] hover:bg-white/[0.04] hover:text-white transition-all"><Filter className="h-4 w-4" />Trạng thái<ChevronDown className="h-3 w-3" /></button>
          <button className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 border border-white/[0.08] hover:bg-white/[0.04] hover:text-white transition-all"><Calendar className="h-4 w-4" />Ngày đặt</button>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['Đơn hàng', 'Khách hàng', 'Sản phẩm', 'Tổng tiền', 'Trạng thái', 'Tiến trình', 'Ngày đặt', ''].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {h && <button className="flex items-center gap-1 hover:text-slate-300 transition-colors">{h}{h !== '' && <ArrowUpDown className="h-3 w-3 opacity-40" />}</button>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-16 text-center">
                  <ShoppingCart className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 font-medium">Không tìm thấy đơn hàng nào</p>
                  <p className="text-xs text-slate-600 mt-1">Thử thay đổi từ khóa tìm kiếm</p>
                </td></tr>
              ) : filteredOrders.map((order) => (
                <tr key={order.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4"><div className="flex items-center gap-2.5"><div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]"><Hash className="h-3.5 w-3.5 text-emerald-400/70" /></div><span className="font-mono text-xs text-slate-300 font-semibold">{order.orderNumber}</span></div></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center">
                        <span className="text-[11px] font-bold text-emerald-400">{order.customerName.split(' ').map((n) => n[0]).join('')}</span>
                      </div>
                      <div><p className="text-sm font-medium text-white">{order.customerName}</p><p className="text-[11px] text-slate-500">{order.customerEmail}</p></div>
                    </div>
                  </td>
                  <td className="px-5 py-4"><div className="space-y-0.5">{order.items.map((item, idx) => (<p key={idx} className="text-xs text-slate-400 truncate max-w-[200px]"><span className="text-slate-300">{item.qty}x</span> {item.name}</p>))}</div></td>
                  <td className="px-5 py-4"><span className="text-sm font-bold text-white">{order.total.toLocaleString('vi-VN')}₫</span></td>
                  <td className="px-5 py-4"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-5 py-4"><OrderProgress status={order.status} /></td>
                  <td className="px-5 py-4"><p className="text-xs text-slate-300">{order.orderDate}</p><p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1"><Truck className="h-3 w-3" />Dự kiến: {order.estimatedDelivery}</p></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"><Eye className="h-4 w-4" /></button>
                      <button className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-all"><MoreHorizontal className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.06] bg-white/[0.01]">
          <p className="text-xs text-slate-500">Hiển thị <span className="text-slate-300 font-semibold">{filteredOrders.length}</span> / <span className="text-slate-300 font-semibold">{orders.length}</span> đơn hàng</p>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-white hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.08]">Trước</button>
            <button className="px-3 py-1.5 rounded-lg text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-semibold">1</button>
            <button className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-white hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.08]">Sau</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-6 w-6 text-emerald-400 animate-spin" /></div>}>
      <OrdersPageContent />
    </Suspense>
  );
}
