// app/admin/inventory/page.tsx
'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import {
  Warehouse, Filter, Download, AlertTriangle, Clock, CheckCircle2,
  XCircle, ChevronDown, MoreHorizontal, ArrowUpDown, Beaker,
  Thermometer, ShieldAlert, PackageCheck, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import SearchInput from '@/components/ui/SearchInput';

/* ── Mock Data ── */
interface InventoryBatch {
  id: string; lotNumber: string; productName: string; sku: string;
  quantity: number; expiryDate: string; daysUntilExpiry: number;
  status: 'safe' | 'warning' | 'critical' | 'expired';
  manufacturer: string; storageTemp: string; batchPurity: number;
}

const batches: InventoryBatch[] = [
  { id: '1', lotNumber: 'LOT-2024-OFO-087', productName: 'Omega-3 Fish Oil 1000mg', sku: 'NW-OFO-1000', quantity: 320, expiryDate: '2026-06-15', daysUntilExpiry: 44, status: 'warning', manufacturer: 'Nordic Naturals Lab', storageTemp: '15–25°C', batchPurity: 99.2 },
  { id: '2', lotNumber: 'LOT-2024-VD3-142', productName: 'Vitamin D3 5000IU', sku: 'NW-VD3-5000', quantity: 1240, expiryDate: '2027-03-22', daysUntilExpiry: 324, status: 'safe', manufacturer: 'PharmaChem Inc.', storageTemp: '10–30°C', batchPurity: 99.8 },
  { id: '3', lotNumber: 'LOT-2024-PBX-033', productName: 'Probiotic Complex 50B CFU', sku: 'NW-PBX-50B', quantity: 85, expiryDate: '2026-06-01', daysUntilExpiry: 30, status: 'critical', manufacturer: 'BioFlora Sciences', storageTemp: '2–8°C', batchPurity: 98.5 },
];

/* ── Status Config ── */
const statusConfig: Record<string, { label: string; icon: typeof CheckCircle2; bg: string; text: string; border: string; dot: string }> = {
  safe: { label: 'An toàn', icon: CheckCircle2, bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-400' },
  warning: { label: 'Cảnh báo', icon: AlertTriangle, bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25', dot: 'bg-amber-400' },
  critical: { label: 'Nguy hiểm', icon: ShieldAlert, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/25', dot: 'bg-red-400' },
  expired: { label: 'Hết hạn', icon: XCircle, bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/25', dot: 'bg-slate-400' },
};

function ExpiryBadge({ days, status }: { days: number; status: string }) {
  const config = statusConfig[status] || statusConfig.safe;
  const Icon = config.icon;
  return (
    <div className={cn('inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-sm', config.bg, config.border)}>
      <span className={cn('h-2 w-2 rounded-full shrink-0', config.dot, status === 'critical' && 'animate-pulse')} />
      <Icon className={cn('h-3.5 w-3.5', config.text)} />
      <span className={cn('text-xs font-semibold', config.text)}>{status === 'expired' ? 'Hết hạn' : `Còn ${days} ngày`}</span>
    </div>
  );
}

function PurityMeter({ value }: { value: number }) {
  const color = value >= 99.5 ? 'bg-emerald-400' : value >= 98 ? 'bg-teal-400' : 'bg-amber-400';
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden max-w-[80px]">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs font-mono text-slate-300">{value}%</span>
    </div>
  );
}

/* ── Page Content ── */
function InventoryPageContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const filteredBatches = useMemo(() => {
    if (!searchQuery.trim()) return batches;
    const q = searchQuery.toLowerCase();
    return batches.filter((b) =>
      b.lotNumber.toLowerCase().includes(q) || b.productName.toLowerCase().includes(q) ||
      b.sku.toLowerCase().includes(q) || b.manufacturer.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const safeCount = batches.filter((b) => b.status === 'safe').length;
  const warningCount = batches.filter((b) => b.status === 'warning').length;
  const criticalCount = batches.filter((b) => b.status === 'critical').length;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20"><Warehouse className="h-6 w-6 text-emerald-400" /></div>
            Quản Lý Kho Thông Minh
          </h1>
          <p className="text-sm text-slate-400 mt-2">Theo dõi lô hàng theo thời gian thực với dự đoán hết hạn AI</p>
        </div>
        <Link href="/admin/inventory/create" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98]">
          <PackageCheck className="h-4 w-4" />Thêm Lô Hàng
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Lô an toàn', count: safeCount, color: 'emerald', icon: CheckCircle2 },
          { label: 'Cảnh báo (< 60 ngày)', count: warningCount, color: 'amber', icon: Clock },
          { label: 'Nguy hiểm (< 30 ngày)', count: criticalCount, color: 'red', icon: AlertTriangle },
        ].map((stat) => {
          const colorMap: Record<string, { bg: string; text: string; border: string }> = {
            emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
            amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
            red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
          };
          const c = colorMap[stat.color];
          return (
            <div key={stat.label} className={cn('flex items-center gap-4 p-4 rounded-xl border bg-slate-900/60 backdrop-blur-sm', c.border)}>
              <div className={cn('p-2.5 rounded-xl border', c.bg, c.border)}><stat.icon className={cn('h-5 w-5', c.text)} /></div>
              <div><p className="text-xl font-bold text-white">{stat.count}</p><p className="text-xs text-slate-400 font-medium">{stat.label}</p></div>
            </div>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchInput placeholder="Tìm theo mã lô, sản phẩm, hoặc SKU..." paramName="query" debounceMs={300} className="flex-1 max-w-md" />
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 border border-white/[0.08] hover:bg-white/[0.04] hover:text-white transition-all"><Filter className="h-4 w-4" />Bộ lọc<ChevronDown className="h-3 w-3" /></button>
          <button className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 border border-white/[0.08] hover:bg-white/[0.04] hover:text-white transition-all"><Download className="h-4 w-4" />Xuất file</button>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['Mã lô', 'Sản phẩm', 'Số lượng', 'Trạng thái hết hạn', 'Bảo quản', 'Độ tinh khiết', ''].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {h && <button className="flex items-center gap-1 hover:text-slate-300 transition-colors">{h}{h !== '' && <ArrowUpDown className="h-3 w-3 opacity-40" />}</button>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredBatches.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-16 text-center">
                  <Warehouse className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 font-medium">Không tìm thấy lô hàng nào</p>
                  <p className="text-xs text-slate-600 mt-1">Thử thay đổi từ khóa tìm kiếm</p>
                </td></tr>
              ) : filteredBatches.map((batch) => (
                <tr key={batch.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4"><div className="flex items-center gap-2.5"><div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]"><Beaker className="h-3.5 w-3.5 text-emerald-400/70" /></div><span className="font-mono text-xs text-slate-300 font-semibold">{batch.lotNumber}</span></div></td>
                  <td className="px-5 py-4"><p className="text-sm font-medium text-white">{batch.productName}</p><p className="text-[11px] text-slate-500 mt-0.5 font-mono">{batch.sku}</p></td>
                  <td className="px-5 py-4"><span className={cn('text-sm font-semibold', batch.quantity < 100 ? 'text-amber-400' : 'text-slate-300')}>{batch.quantity.toLocaleString()}</span></td>
                  <td className="px-5 py-4"><ExpiryBadge days={batch.daysUntilExpiry} status={batch.status} /></td>
                  <td className="px-5 py-4"><div className="flex items-center gap-1.5 text-xs text-slate-400"><Thermometer className="h-3.5 w-3.5 text-cyan-400/70" />{batch.storageTemp}</div></td>
                  <td className="px-5 py-4"><PurityMeter value={batch.batchPurity} /></td>
                  <td className="px-5 py-4"><button className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-all opacity-0 group-hover:opacity-100"><MoreHorizontal className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.06] bg-white/[0.01]">
          <p className="text-xs text-slate-500">Hiển thị <span className="text-slate-300 font-semibold">{filteredBatches.length}</span> / <span className="text-slate-300 font-semibold">{batches.length}</span> lô hàng</p>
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

export default function AdminInventoryPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-6 w-6 text-emerald-400 animate-spin" /></div>}>
      <InventoryPageContent />
    </Suspense>
  );
}
