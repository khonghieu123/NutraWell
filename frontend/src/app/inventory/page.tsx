'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Warehouse, RefreshCw, Plus, Pencil, Trash2, AlertTriangle,
  Clock, Package, TrendingUp, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  PageHeader, StatCard, Pagination, SearchInput,
  Modal, ConfirmDialog, TableSkeleton,
} from '@/components/admin';
import {
  fetchAdminLots, createAdminLot, updateAdminLot, deleteAdminLot,
  type ProductLot, type ProductLotRequest,
} from '@/lib/admin-api';
import { fetchAllProducts } from '@/lib/product-api';
import type { Product } from '@/types/admin.types';

const ITEMS_PER_PAGE = 10;

// ==================== Empty State ====================

function EmptyState({ search, onClear }: { search: string; onClear: () => void }) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-12 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/50 flex items-center justify-center border border-white/10">
        <Package className="h-8 w-8 text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-1">
        {search ? 'Không tìm thấy lô hàng' : 'Chưa có lô hàng nào'}
      </h3>
      <p className="text-sm text-slate-400 mb-4">
        {search
          ? `Không có kết quả nào cho "${search}".`
          : 'Bắt đầu bằng cách thêm lô hàng mới.'}
      </p>
      {search && (
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-white/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" /> Xóa bộ lọc
        </button>
      )}
    </div>
  );
}

// ==================== Error State with Retry ====================

function ErrorState({ error, onRetry, isRetrying }: { error: string; onRetry: () => void; isRetrying: boolean }) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/5 backdrop-blur-sm p-8 text-center">
      <AlertTriangle className="h-10 w-10 text-red-400 mx-auto mb-3" />
      <h3 className="text-lg font-semibold text-white mb-1">Lỗi tải dữ liệu</h3>
      <p className="text-sm text-slate-400 mb-4">{error}</p>
      <button
        onClick={onRetry}
        disabled={isRetrying}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors text-sm font-medium disabled:opacity-50"
      >
        <RefreshCw className={cn('h-4 w-4', isRetrying && 'animate-spin')} />
        {isRetrying ? 'Đang thử lại...' : 'Thử lại'}
      </button>
    </div>
  );
}

export default function InventoryPage() {
  const [lots, setLots] = useState<ProductLot[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRetrying, setIsRetrying] = useState(false);

  // Modals
  const [editLot, setEditLot] = useState<ProductLot | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductLot | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async (_clearCache = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const [lotsData, prodsData] = await Promise.all([
        fetchAdminLots(),
        fetchAllProducts(),
      ]);
      setLots(lotsData);
      setProducts(prodsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Retry: clear cache and reload without full page reload
  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    await loadData(true);
    setIsRetrying(false);
  }, [loadData]);

  // Stats — derived from lots data, properly mapped from API
  const stats = useMemo(() => {
    const critical = lots.filter((l) => l.daysUntilExpiry <= 30 && l.daysUntilExpiry > 0).length;
    const highRisk = lots.filter((l) => l.daysUntilExpiry > 30 && l.daysUntilExpiry <= 90).length;
    const expired = lots.filter((l) => l.daysUntilExpiry <= 0).length;
    const lowStock = lots.filter((l) => l.currentQuantity < 20).length;
    return { critical, highRisk, expired, lowStock, total: lots.length };
  }, [lots]);

  // Filter & paginate
  const filtered = useMemo(() => {
    if (!search.trim()) return lots;
    const q = search.toLowerCase();
    return lots.filter(
      (l) => l.lotNumber.toLowerCase().includes(q) || l.productName?.toLowerCase().includes(q)
    );
  }, [lots, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filtered, currentPage]
  );

  useEffect(() => { setCurrentPage(1); }, [search]);

  // CRUD
  const handleSave = async (data: ProductLotRequest, id?: number) => {
    setIsSaving(true);
    try {
      if (id) {
        await updateAdminLot(id, data);
      } else {
        await createAdminLot(data);
      }
      setIsAddOpen(false);
      setEditLot(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi lưu');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAdminLot(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi xóa');
    } finally {
      setIsDeleting(false);
    }
  };

  // Row color helper — expiry-based highlighting
  const getRowExpiryClass = (daysUntilExpiry: number): string => {
    if (daysUntilExpiry <= 0) return 'bg-red-500/[0.06] hover:bg-red-500/[0.1]';
    if (daysUntilExpiry <= 30) return 'bg-amber-500/[0.04] hover:bg-amber-500/[0.08]';
    return 'hover:bg-white/[0.03]';
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Quản Lý Kho & Lô Hàng" description="Theo dõi hạn sử dụng & tồn kho" icon={Warehouse}>
        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <RefreshCw className={cn('h-4 w-4', (isLoading || isRetrying) && 'animate-spin')} /> Làm mới
        </button>
        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
        >
          <Plus className="h-4 w-4" /> Thêm lô
        </button>
      </PageHeader>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        {/* Stats — show even while loading table data */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Tổng lô hàng" value={isLoading ? '...' : stats.total} icon={Warehouse} accent="teal" />
          <StatCard title="Đã hết hạn" value={isLoading ? '...' : stats.expired} icon={AlertTriangle} accent={stats.expired > 0 ? 'red' : 'emerald'} />
          <StatCard title="Sắp hết hạn (<30d)" value={isLoading ? '...' : stats.critical} icon={Clock} accent={stats.critical > 0 ? 'red' : 'emerald'} />
          <StatCard title="Rủi ro cao (<90d)" value={isLoading ? '...' : stats.highRisk} icon={TrendingUp} accent={stats.highRisk > 0 ? 'amber' : 'emerald'} />
          <StatCard title="Tồn kho thấp" value={isLoading ? '...' : stats.lowStock} icon={Package} accent={stats.lowStock > 0 ? 'amber' : 'emerald'} />
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo mã lô hoặc tên sản phẩm..." className="max-w-md" />

        {isLoading ? (
          <TableSkeleton rows={6} columns={7} />
        ) : error ? (
          <ErrorState error={error} onRetry={handleRetry} isRetrying={isRetrying} />
        ) : filtered.length === 0 ? (
          <EmptyState search={search} onClear={() => setSearch('')} />
        ) : (
          <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-800/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Mã lô</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Sản phẩm</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Ngày SX</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Hạn SD</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Số lượng</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Rủi ro</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginated.map((lot) => (
                    <tr
                      key={lot.id}
                      className={cn('transition-colors', getRowExpiryClass(lot.daysUntilExpiry))}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-300">{lot.lotNumber}</td>
                      <td className="px-4 py-3 text-slate-300">{lot.productName || `SP #${lot.productId}`}</td>
                      <td className="px-4 py-3 text-slate-400">{lot.manufactureDate || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'font-medium',
                          lot.daysUntilExpiry <= 0 ? 'text-red-400' :
                          lot.daysUntilExpiry <= 30 ? 'text-amber-400' : 'text-slate-300'
                        )}>
                          {lot.expiryDate}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={cn('font-medium', lot.currentQuantity < 20 ? 'text-amber-400' : 'text-slate-200')}>
                          {lot.currentQuantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <RiskBadge risk={lot.aiExpiryRisk} days={lot.daysUntilExpiry} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => setEditLot(lot)} className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors" title="Sửa">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(lot)} className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Xóa">
                            <Trash2 className="h-4 w-4" />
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
        )}
      </div>

      {/* Add/Edit Modal */}
      <LotFormModal
        isOpen={isAddOpen || !!editLot}
        onClose={() => { setIsAddOpen(false); setEditLot(null); }}
        lot={editLot}
        products={products}
        onSave={handleSave}
        isSaving={isSaving}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Xóa lô hàng"
        message={`Bạn có chắc chắn muốn xóa lô "${deleteTarget?.lotNumber}"?`}
        confirmText="Xóa"
        isLoading={isDeleting}
      />
    </div>
  );
}

// ==================== Lot Form Modal ====================

interface LotFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  lot: ProductLot | null;
  products: Product[];
  onSave: (data: ProductLotRequest, id?: number) => Promise<void>;
  isSaving: boolean;
}

function LotFormModal({ isOpen, onClose, lot, products, onSave, isSaving }: LotFormModalProps) {
  const [form, setForm] = useState<ProductLotRequest>({
    productId: 0, lotNumber: '', manufactureDate: '', expiryDate: '', currentQuantity: 0,
  });

  useEffect(() => {
    if (lot) {
      setForm({
        productId: lot.productId,
        lotNumber: lot.lotNumber,
        manufactureDate: lot.manufactureDate || '',
        expiryDate: lot.expiryDate,
        currentQuantity: lot.currentQuantity,
      });
    } else {
      setForm({ productId: 0, lotNumber: '', manufactureDate: '', expiryDate: '', currentQuantity: 0 });
    }
  }, [lot, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSave(form, lot?.id);
    } catch { /* parent handles */ }
  };

  const inputClass = 'w-full px-3 py-2.5 rounded-xl text-sm bg-slate-800/50 border border-white/10 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors';
  const labelClass = 'block text-sm font-medium text-slate-300 mb-1.5';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={lot ? 'Sửa lô hàng' : 'Thêm lô hàng mới'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Sản phẩm *</label>
          <select required value={form.productId || ''} onChange={(e) => setForm({ ...form, productId: Number(e.target.value) })} className={inputClass}>
            <option value="">-- Chọn sản phẩm --</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Mã lô *</label>
          <input required value={form.lotNumber} onChange={(e) => setForm({ ...form, lotNumber: e.target.value })} className={inputClass} placeholder="VD: LOT-2024-001" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Ngày sản xuất</label>
            <input type="date" value={form.manufactureDate || ''} onChange={(e) => setForm({ ...form, manufactureDate: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Hạn sử dụng *</label>
            <input required type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className={inputClass} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Số lượng *</label>
          <input required type="number" min={0} value={form.currentQuantity} onChange={(e) => setForm({ ...form, currentQuantity: Number(e.target.value) })} className={inputClass} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors disabled:opacity-50">Hủy</button>
          <button type="submit" disabled={isSaving} className="px-5 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors disabled:opacity-50">
            {isSaving ? 'Đang lưu...' : lot ? 'Cập nhật' : 'Tạo mới'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ==================== Risk Badge ====================

function RiskBadge({ risk, days }: { risk: string; days: number }) {
  const config: Record<string, { label: string; cls: string }> = {
    critical: { label: 'Nghiêm trọng', cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
    high: { label: 'Cao', cls: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    medium: { label: 'Trung bình', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    low: { label: 'Thấp', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  };
  const c = days <= 0
    ? { label: 'Hết hạn', cls: 'bg-red-500/30 text-red-300 border-red-500/40' }
    : (config[risk] || config['low']);
  return (
    <span className={cn('px-2 py-0.5 text-xs font-medium rounded-full border', c.cls)}>
      {c.label} ({days}d)
    </span>
  );
}
