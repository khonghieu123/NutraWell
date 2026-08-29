// d:\PTHTTTDT\frontend\src\app\admin\inventory\page.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Warehouse, Filter, AlertTriangle, Clock, CheckCircle2,
  ShieldAlert, Plus, Search, X, Trash2, Box, ArrowRightLeft,
  Package, LayoutGrid, List, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  fetchAdminLots,
  deleteAdminLot,
  createAdminLot,
  updateAdminLot,
  fetchAdminProducts,
  type ProductLot,
  type AdminProduct
} from '@/lib/admin-api';

function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">{title}</h2>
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

export default function AdminInventoryPage() {
  const [lots, setLots] = useState<ProductLot[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // View states
  const [activeTab, setActiveTab] = useState<'lots' | 'products'>('lots');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SAFE' | 'WARNING' | 'CRITICAL'>('ALL');

  // Modal states
  const [isLotModalOpen, setIsLotModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedLot, setSelectedLot] = useState<ProductLot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    productId: '',
    lotNumber: '',
    manufactureDate: '',
    expiryDate: '',
    currentQuantity: 0
  });

  const [adjustData, setAdjustData] = useState({
    type: 'ADD', // ADD or REMOVE
    quantity: 0,
    reason: 'Nhập thêm hàng'
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [lotsData, productsData] = await Promise.all([
        fetchAdminLots(),
        fetchAdminProducts()
      ]);
      setLots(lotsData);
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived stats & filters for Lots
  const filteredLots = useMemo(() => {
    return lots.filter((b) => {
      const matchQuery = !searchQuery.trim() ||
        b.lotNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.productName && b.productName.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus =
        statusFilter === 'ALL' ? true :
          statusFilter === 'CRITICAL' ? b.daysUntilExpiry <= 30 :
            statusFilter === 'WARNING' ? (b.daysUntilExpiry > 30 && b.daysUntilExpiry <= 90) :
              statusFilter === 'SAFE' ? b.daysUntilExpiry > 90 : true;

      return matchQuery && matchStatus;
    });
  }, [lots, searchQuery, statusFilter]);

  // Aggregate Data for "Product Summary" Tab
  const productInventoryStats = useMemo(() => {
    const map = new Map<number, {
      product: AdminProduct;
      totalStock: number;
      lotCount: number;
      criticalLots: number;
    }>();

    // Init map
    products.forEach(p => {
      map.set(p.id, { product: p, totalStock: 0, lotCount: 0, criticalLots: 0 });
    });

    // Aggregate
    lots.forEach(lot => {
      const stat = map.get(lot.productId);
      if (stat) {
        stat.totalStock += lot.currentQuantity;
        stat.lotCount += 1;
        if (lot.daysUntilExpiry <= 30) stat.criticalLots += 1;
      }
    });

    return Array.from(map.values()).filter(s => {
      const q = searchQuery.toLowerCase();
      return !q || (s.product.name && s.product.name.toLowerCase().includes(q));
    }).sort((a, b) => b.totalStock - a.totalStock);
  }, [lots, products, searchQuery]);

  // Filter out lots with 0 quantity from warnings
  const safeCount = lots.filter(b => b.daysUntilExpiry > 90 && b.currentQuantity > 0).length;
  const warningCount = lots.filter(b => b.daysUntilExpiry > 30 && b.daysUntilExpiry <= 90 && b.currentQuantity > 0).length;
  const criticalCount = lots.filter(b => b.daysUntilExpiry <= 30 && b.currentQuantity > 0).length;
  // const outOfStockCount = lots.filter(b => b.currentQuantity === 0).length;

  const urgentLots = lots.filter(b => b.daysUntilExpiry <= 30 && b.currentQuantity > 0);

  // Handlers
  const openCreateModal = () => {
    setSelectedLot(null);
    setFormData({ productId: '', lotNumber: '', manufactureDate: '', expiryDate: '', currentQuantity: 0 });
    setIsLotModalOpen(true);
  };

  const openAdjustModal = (lot: ProductLot) => {
    setSelectedLot(lot);
    setAdjustData({ type: 'ADD', quantity: 0, reason: 'Nhập thêm hàng' });
    setIsAdjustModalOpen(true);
  };

  const handleSaveLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || !formData.lotNumber || !formData.expiryDate) {
      alert("Vui lòng nhập đủ thông tin bắt buộc.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        productId: parseInt(formData.productId),
        lotNumber: formData.lotNumber,
        manufactureDate: formData.manufactureDate || undefined,
        expiryDate: formData.expiryDate,
        currentQuantity: formData.currentQuantity
      };
      await createAdminLot(payload);
      setIsLotModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi lưu lô hàng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLot || adjustData.quantity <= 0) return;

    let newQuantity = selectedLot.currentQuantity;
    if (adjustData.type === 'ADD') {
      newQuantity += adjustData.quantity;
    } else {
      newQuantity -= adjustData.quantity;
      if (newQuantity < 0) newQuantity = 0;
    }

    setIsSubmitting(true);
    try {
      await updateAdminLot(selectedLot.id, { currentQuantity: newQuantity });
      setIsAdjustModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Lỗi điều chỉnh tồn kho.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLot = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa/tiêu hủy lô hàng này không?")) return;
    setIsSubmitting(true);
    try {
      await deleteAdminLot(id);
      loadData();
    } catch (err) {
      alert("Lỗi khi xóa lô hàng");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.2)]">
              <Warehouse className="h-8 w-8 text-violet-400" />
            </div>
            Quản lý kho hàng
          </h1>
        </div>
        <div className="flex gap-3">
          <button onClick={openCreateModal} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-500 text-white font-bold hover:bg-violet-400 transition-all shadow-lg hover:shadow-violet-500/25">
            <Plus className="h-5 w-5" /> Nhập Lô Mới
          </button>
        </div>
      </div>

      {/* ── Tabs Navigation ── */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('lots')}
          className={cn("flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all", activeTab === 'lots' ? "bg-violet-500/20 text-violet-400 border border-violet-500/30" : "bg-transparent text-slate-400 hover:text-white hover:bg-white/5")}
        >
          <List className="h-5 w-5" /> Quản Lý Theo Lô (Tracking)
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={cn("flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all", activeTab === 'products' ? "bg-violet-500/20 text-violet-400 border border-violet-500/30" : "bg-transparent text-slate-400 hover:text-white hover:bg-white/5")}
        >
          <LayoutGrid className="h-5 w-5" /> Tổng Hợp Theo Sản Phẩm
        </button>
      </div>

      {loading && lots.length === 0 ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 text-violet-400 animate-spin" />
            <p className="text-base text-slate-400 font-medium">Đang tải dữ liệu kho...</p>
          </div>
        </div>
      ) : (
        <>
          {activeTab === 'lots' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* ── Lots Summary Stats ── */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                <div className="p-6 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl border bg-slate-800 border-white/10"><Box className="h-6 w-6 text-slate-300" /></div>
                    <div><p className="text-2xl font-black text-white">{lots.length}</p><p className="text-xs font-bold text-slate-400 uppercase">Tổng số Lô hiện hành</p></div>
                  </div>
                </div>
                <div className="p-6 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-xl shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/20"><CheckCircle2 className="h-6 w-6 text-emerald-400" /></div>
                    <div><p className="text-2xl font-black text-white">{safeCount}</p><p className="text-xs font-bold text-emerald-500 uppercase">Lô An toàn (HSD Dài)</p></div>
                  </div>
                </div>
                <div className="p-6 rounded-3xl border border-orange-500/20 bg-orange-500/5 backdrop-blur-xl shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl border bg-orange-500/10 border-orange-500/20"><Clock className="h-6 w-6 text-orange-400" /></div>
                    <div><p className="text-2xl font-black text-white">{warningCount}</p><p className="text-xs font-bold text-orange-500 uppercase">Cảnh báo (Dưới 90 ngày)</p></div>
                  </div>
                </div>
                <div className="p-6 rounded-3xl border border-red-500/20 bg-red-500/5 backdrop-blur-xl shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl border bg-red-500/10 border-red-500/20"><AlertTriangle className="h-6 w-6 text-red-400" /></div>
                    <div><p className="text-2xl font-black text-white">{criticalCount}</p><p className="text-xs font-bold text-red-500 uppercase">Khẩn cấp (Dưới 30 ngày)</p></div>
                  </div>
                </div>
              </div>

              {/* ── Bảng Ghi Chú & Xử Lý Khẩn Cấp ── */}
              {urgentLots.length > 0 && (
                <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-full bg-red-500/20 text-red-400">
                      <ShieldAlert className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-red-400">Cần Xử Lý Gấp ({urgentLots.length} Lô Hàng)</h3>
                      <p className="text-sm text-slate-300 mt-1">
                        Các lô hàng này sắp hết hạn nhưng <strong>vẫn còn tồn kho</strong>. Vui lòng Tạo Flash Sale hoặc Xuất tiêu hủy để tránh ảnh hưởng hệ thống.
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setStatusFilter('CRITICAL')} className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-bold hover:bg-red-400 transition-all whitespace-nowrap shadow-lg shadow-red-500/20">
                    Xem & Xử Lý Ngay
                  </button>
                </div>
              )}

              {/* ── Filters & Search ── */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Tìm mã lô hoặc tên sản phẩm..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-5 w-5 text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e: any) => setStatusFilter(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none font-medium"
                  >
                    <option value="ALL">Tất cả tình trạng HSD</option>
                    <option value="SAFE">An toàn (Trên 90 ngày)</option>
                    <option value="WARNING">Sắp tới hạn (Dưới 90 ngày)</option>
                    <option value="CRITICAL">Khẩn cấp (Dưới 30 ngày)</option>
                  </select>
                </div>
              </div>

              {/* ── Data Table (Lots) ── */}
              <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02]">
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Mã Lô (Lot Number)</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider min-w-[200px]">Thuộc Sản Phẩm</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Tồn Kho</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider">Hạn Sử Dụng</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-right">Điều Chỉnh & Xử Lý</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {filteredLots.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-12 text-center">
                            <Box className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                            <p className="text-lg font-bold text-slate-300">Không tìm thấy lô hàng nào</p>
                          </td>
                        </tr>
                      ) : filteredLots.map((lot) => (
                        <tr key={lot.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-4 font-mono font-bold text-violet-400 bg-violet-400/5 rounded-l-xl border-l-2 border-violet-500">{lot.lotNumber}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-white/10 overflow-hidden shrink-0">
                                {lot.thumbnailUrl ? <img src={lot.thumbnailUrl} alt={lot.productName} className="w-full h-full object-cover" /> : <Package className="w-full h-full p-2 text-slate-500" />}
                              </div>
                              <span className="font-bold text-white text-base">{lot.productName || 'Không xác định'}</span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={cn('text-lg font-black px-4 py-1.5 rounded-xl border', lot.currentQuantity < 20 ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-slate-800 text-slate-300 border-white/10')}>
                              {lot.currentQuantity}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1">
                              <span className={cn("font-bold text-base", lot.currentQuantity === 0 ? "text-slate-500 line-through" : "text-white")}>
                                {lot.expiryDate ? new Date(lot.expiryDate).toLocaleDateString('vi-VN') : 'Không rõ'}
                              </span>
                              {lot.currentQuantity === 0 ? (
                                <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-white/10 self-start">Đã xuất hết</span>
                              ) : lot.daysUntilExpiry <= 30 ? (
                                <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded border border-red-400/20 self-start animate-pulse">Khẩn cấp (Còn {lot.daysUntilExpiry} ngày)</span>
                              ) : lot.daysUntilExpiry <= 90 ? (
                                <span className="text-xs font-bold text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded border border-orange-400/20 self-start">Cảnh báo (Còn {lot.daysUntilExpiry} ngày)</span>
                              ) : (
                                <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20 self-start">An toàn (Còn {lot.daysUntilExpiry} ngày)</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => openAdjustModal(lot)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all border border-emerald-500/20 font-bold text-sm">
                                <ArrowRightLeft className="h-4 w-4" /> Xuất/Nhập
                              </button>
                              <button onClick={() => handleDeleteLot(lot.id)} className="p-2 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-all border border-transparent hover:border-red-500/20" title="Tiêu hủy">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* ── Search for Products ── */}
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm trong kho..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
                />
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02]">
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider min-w-[300px]">Sản Phẩm</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Tổng Tồn Kho</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Số Lượng Lô</th>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Lô Khẩn Cấp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {productInventoryStats.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-slate-400">Không có sản phẩm nào.</td>
                        </tr>
                      ) : productInventoryStats.map((stat) => (
                        <tr key={stat.product.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-slate-800 border border-white/10 overflow-hidden shrink-0">
                                {stat.product.thumbnailUrl ? <img src={stat.product.thumbnailUrl} alt={stat.product.name} className="w-full h-full object-cover" /> : <Package className="w-full h-full p-3 text-slate-500" />}
                              </div>
                              <div>
                                <span className="font-bold text-white text-base block">{stat.product.name || 'Sản phẩm không tên'}</span>
                                <span className="text-xs text-slate-400">ID: {stat.product.id}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={cn('text-xl font-black', stat.totalStock === 0 ? 'text-slate-500' : 'text-emerald-400')}>
                              {stat.totalStock}
                            </span>
                          </td>
                          <td className="p-4 text-center font-bold text-slate-300">
                            {stat.lotCount} lô
                          </td>
                          <td className="p-4 text-center">
                            {stat.criticalLots > 0 ? (
                              <span className="inline-flex items-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full font-bold text-sm">
                                <AlertTriangle className="w-4 h-4" /> {stat.criticalLots} lô
                              </span>
                            ) : (
                              <span className="text-slate-500 font-medium">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Modal: Create Lot ── */}
      <Modal isOpen={isLotModalOpen} onClose={() => !isSubmitting && setIsLotModalOpen(false)} title="Nhập Lô Hàng Mới">
        <form onSubmit={handleSaveLot} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Chọn Sản Phẩm *</label>
            <select
              required
              value={formData.productId}
              onChange={e => setFormData({ ...formData, productId: e.target.value })}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
            >
              <option value="">-- Tìm và chọn sản phẩm để nhập lô --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Mã Lô Hàng *</label>
            <input required type="text" placeholder="VD: LOT-2026-001" value={formData.lotNumber} onChange={e => setFormData({ ...formData, lotNumber: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300">Ngày Sản Xuất</label>
              <input type="date" value={formData.manufactureDate} onChange={e => setFormData({ ...formData, manufactureDate: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300">Hạn Sử Dụng *</label>
              <input required type="date" value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Số Lượng Nhập Kho (Items) *</label>
            <input required type="number" min="1" value={formData.currentQuantity} onChange={e => setFormData({ ...formData, currentQuantity: parseInt(e.target.value) })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" />
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <button type="button" onClick={() => setIsLotModalOpen(false)} className="px-6 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-500 text-white font-bold hover:bg-violet-400 transition-all disabled:opacity-50">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Lưu Lô Hàng'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal: Adjust Stock ── */}
      <Modal isOpen={isAdjustModalOpen} onClose={() => !isSubmitting && setIsAdjustModalOpen(false)} title="Điều Chỉnh Xuất / Nhập Kho">
        <form onSubmit={handleAdjustStock} className="space-y-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-white/10">
            <p className="text-sm text-slate-400">Đang điều chỉnh lô: <span className="font-mono font-bold text-violet-400">{selectedLot?.lotNumber}</span></p>
            <p className="text-lg font-bold text-white mt-1">{selectedLot?.productName}</p>
            <p className="text-sm text-slate-400 mt-2">Tồn kho hiện tại: <span className="font-black text-white">{selectedLot?.currentQuantity}</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className={cn("cursor-pointer flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all font-bold", adjustData.type === 'ADD' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-white/10 bg-slate-950 text-slate-400 hover:border-white/20')} onClick={() => setAdjustData(s => ({ ...s, type: 'ADD', reason: 'Nhập thêm hàng' }))}>
              <Plus className="h-5 w-5" /> NHẬP KHO
            </label>
            <label className={cn("cursor-pointer flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all font-bold", adjustData.type === 'REMOVE' ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-white/10 bg-slate-950 text-slate-400 hover:border-white/20')} onClick={() => setAdjustData(s => ({ ...s, type: 'REMOVE', reason: 'Xuất kho bán hàng' }))}>
              <ArrowRightLeft className="h-5 w-5" /> XUẤT KHO
            </label>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Số lượng điều chỉnh *</label>
            <input required type="number" min="1" max={adjustData.type === 'REMOVE' ? selectedLot?.currentQuantity : undefined} value={adjustData.quantity} onChange={e => setAdjustData({ ...adjustData, quantity: parseInt(e.target.value) })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-xl font-bold" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Lý do / Ghi chú</label>
            <input type="text" value={adjustData.reason} onChange={e => setAdjustData({ ...adjustData, reason: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <button type="button" onClick={() => setIsAdjustModalOpen(false)} className="px-6 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all">Hủy</button>
            <button type="submit" disabled={isSubmitting} className={cn("flex items-center gap-2 px-6 py-3 rounded-xl text-slate-950 font-bold transition-all disabled:opacity-50", adjustData.type === 'ADD' ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-orange-500 hover:bg-orange-400')}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Xác Nhận'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
