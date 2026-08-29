// d:\PTHTTTDT\frontend\src\app\admin\products\page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
// import { Suspense } from 'react';
import {
  Package, Plus, Search, Trash2, RotateCcw, Eye,
  Loader2, RefreshCw, AlertTriangle, ChevronLeft, ChevronRight,
  Tag, Edit3, X, Save,
  Info, FileText, CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  fetchAdminProductsPage, deleteAdminProduct, restoreAdminProduct,
  createAdminProduct, updateAdminProduct,
  type AdminProduct, type PageResult, type AdminProductRequest
} from '@/lib/admin-api';

function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; maxWidth?: string }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative w-full bg-slate-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200", maxWidth)}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="overflow-y-auto max-h-[85vh] p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  const [pageData, setPageData] = useState<PageResult<AdminProduct> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const pageSize = 10;

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<any>({
    name: '', slug: '', price: '', originalPrice: '', stock: '', thumbnailUrl: '', description: '', usageInstruction: ''
  });

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminProductsPage({
        page: currentPage,
        size: pageSize,
        keyword: keyword || undefined,
        includeDeleted,
      });
      setPageData(data);
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }, [currentPage, keyword, includeDeleted]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  // Auto-clear search when input is empty
  useEffect(() => {
    if (searchInput === '') {
      setKeyword('');
      setCurrentPage(0);
    }
  }, [searchInput]);

  // Real-time polling
  useEffect(() => {
    const interval = setInterval(() => { loadProducts(); }, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, [loadProducts]);

  const handleSearch = () => {
    setKeyword(searchInput);
    setCurrentPage(0);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn ẩn sản phẩm này?')) return;
    try {
      await deleteAdminProduct(id);
      loadProducts();
    } catch (err) {
      alert('Không thể ẩn sản phẩm');
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await restoreAdminProduct(id);
      loadProducts();
    } catch (err) {
      alert('Không thể khôi phục sản phẩm');
    }
  };

  const openAddForm = () => {
    setFormData({ name: '', slug: '', price: '', originalPrice: '', stock: '', thumbnailUrl: '', description: '', usageInstruction: '' });
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const openEditForm = (product: AdminProduct) => {
    setFormData({
      name: product.name,
      slug: product.slug,
      price: product.price,
      originalPrice: product.originalPrice ?? '',
      stock: product.stock ?? '',
      thumbnailUrl: product.thumbnailUrl || '',
      description: product.description || '',
      usageInstruction: product.usageInstruction || '',
      categoryId: product.categoryId
    });
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const openDetails = (product: AdminProduct) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price) || 0,
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: formData.stock ? Number(formData.stock) : 0,
      };

      if (selectedProduct) {
        await updateAdminProduct(selectedProduct.id, payload as AdminProductRequest);
      } else {
        await createAdminProduct(payload as AdminProductRequest);
      }
      setIsFormOpen(false);
      loadProducts();
    } catch (err) {
      alert('Đã xảy ra lỗi khi lưu sản phẩm');
    } finally {
      setIsSubmitting(false);
    }
  };

  const products = pageData?.content ?? [];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Package className="h-8 w-8 text-emerald-400" />
            </div>
            Quản Lý Sản Phẩm
          </h1>
          <p className="text-base text-slate-400 mt-3">Giao diện quản lý danh sách sản phẩm dạng bảng (dữ liệu cập nhật real-time).</p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={loadProducts} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 text-white text-base font-medium border border-white/10 hover:bg-slate-700 transition-all shadow-lg hover:shadow-xl">
            <RefreshCw className={cn("h-5 w-5", loading && "animate-spin")} /> Làm mới
          </button>
          <button onClick={openAddForm} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-lg font-bold shadow-lg shadow-emerald-500/30 hover:scale-105 transition-all">
            <Plus className="h-6 w-6" /> Thêm Mới
          </button>
        </div>
      </div>

      {pageData && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: 'Tổng sản phẩm', value: pageData.totalElements, icon: Package, color: 'emerald' },
            { label: 'Đang hiển thị', value: products.filter(p => p.active).length, icon: Eye, color: 'cyan' },
            { label: 'Đã ẩn', value: products.filter(p => !p.active).length, icon: Trash2, color: 'amber' },
          ].map((stat) => {
            const colorMap: Record<string, { bg: string; text: string; border: string }> = {
              emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
              cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
              amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
            };
            const c = colorMap[stat.color];
            return (
              <div key={stat.label} className={cn('flex items-center gap-5 p-5 rounded-2xl border bg-slate-900/60 backdrop-blur-sm transition-all hover:bg-slate-800/60 shadow-md', c.border)}>
                <div className={cn('p-4 rounded-xl border', c.bg, c.border)}><stat.icon className={cn('h-7 w-7', c.text)} /></div>
                <div><p className="text-3xl font-bold text-white">{stat.value}</p><p className="text-sm text-slate-400 font-bold uppercase tracking-wider">{stat.label}</p></div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/40 border border-white/[0.05]">
        <div className="flex flex-1 max-w-xl items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
            <input
              type="text"
              placeholder="Tìm theo tên sản phẩm..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-12 pr-12 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-base text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all shadow-inner"
            />
            {searchInput && (
              <button onClick={() => setSearchInput('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button onClick={handleSearch} className="px-6 py-3 rounded-xl bg-slate-800 border border-white/10 text-base font-bold text-white hover:bg-slate-700 transition-all shadow-sm">Tìm</button>
        </div>
        <label className="flex items-center gap-3 text-base text-slate-300 font-bold cursor-pointer">
          <div className="relative flex items-center">
            <input type="checkbox" checked={includeDeleted} onChange={(e) => { setIncludeDeleted(e.target.checked); setCurrentPage(0); }} className="peer sr-only" />
            <div className="w-12 h-7 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 transition-colors shadow-inner"></div>
            <div className="absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
          </div>
          Hiện sản phẩm đã ẩn
        </label>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden shadow-xl">
        {loading && !pageData ? (
          <div className="flex items-center justify-center min-h-[40vh]"><Loader2 className="h-10 w-10 text-emerald-400 animate-spin" /></div>
        ) : error && !pageData ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-red-400"><AlertTriangle className="h-12 w-12 mb-4" /><p className="text-lg font-bold">{error}</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead>
                <tr className="bg-slate-950/50 border-b border-white/[0.06]">
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400 w-20">ID</th>
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400 min-w-[300px]">Sản phẩm</th>
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400">Giá bán</th>
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400">Tồn kho</th>
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400">Trạng thái</th>
                  <th className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {products.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-24 text-center"><Package className="h-16 w-16 text-slate-600 mx-auto mb-4" /><p className="text-xl text-slate-300 font-bold">Không tìm thấy sản phẩm nào</p></td></tr>
                ) : products.map(product => (
                  <tr key={product.id} className={cn("group hover:bg-slate-800/40 transition-colors", !product.active && "opacity-75 bg-red-950/10")}>
                    <td className="px-6 py-5 whitespace-nowrap"><span className="font-mono text-base font-bold text-slate-400">#{product.id}</span></td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-white/10 shadow-md">
                          {product.thumbnailUrl ? <img src={product.thumbnailUrl} alt={product.name} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full bg-slate-800"><Package className="h-6 w-6 text-slate-500" /></div>}
                        </div>
                        <div className="flex flex-col">
                          <p className="font-bold text-white text-lg line-clamp-1" title={product.name}>{product.name}</p>
                          <p className="text-base text-slate-500 font-mono mt-1">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-bold text-emerald-400 text-lg">{Number(product.price).toLocaleString('vi-VN')}₫</span>
                        {product.originalPrice && product.originalPrice > product.price && <span className="text-sm text-slate-500 line-through mt-1">{Number(product.originalPrice).toLocaleString('vi-VN')}₫</span>}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-base shadow-sm", product.stock > 0 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400")}>
                        <Tag className="h-4 w-4" /> {product.stock}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      {product.active ? (
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold shadow-sm"><CheckCircle2 className="h-4 w-4" /> Đang bán</div>
                      ) : (
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold shadow-sm"><AlertTriangle className="h-4 w-4" /> Đã ẩn</div>
                      )}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openDetails(product)} title="Xem chi tiết" className="p-3 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all bg-slate-800/50 hover:bg-cyan-500/20 shadow-sm"><Eye className="h-5 w-5" /></button>
                        <button onClick={() => openEditForm(product)} title="Chỉnh sửa" className="p-3 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all bg-slate-800/50 hover:bg-emerald-500/20 shadow-sm"><Edit3 className="h-5 w-5" /></button>
                        {product.active ? (
                          <button onClick={() => handleDelete(product.id)} title="Ẩn sản phẩm" className="p-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all bg-slate-800/50 hover:bg-red-500/20 shadow-sm"><Trash2 className="h-5 w-5" /></button>
                        ) : (
                          <button onClick={() => handleRestore(product.id)} title="Khôi phục" className="p-3 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all bg-slate-800/50 hover:bg-emerald-500/20 shadow-sm"><RotateCcw className="h-5 w-5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pageData && pageData.totalPages > 1 && (
        <div className="flex items-center justify-between p-5 bg-slate-900/40 rounded-2xl border border-white/[0.05]">
          <p className="text-base text-slate-400 font-medium">Trang <span className="text-white font-bold">{pageData.page + 1}</span> / <span className="text-white font-bold">{pageData.totalPages}</span></p>
          <div className="flex items-center gap-3">
            <button disabled={pageData.first} onClick={() => setCurrentPage(p => Math.max(0, p - 1))} className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-colors"><ChevronLeft className="h-6 w-6" /></button>
            <div className="hidden sm:flex gap-2">
              {Array.from({ length: Math.min(5, pageData.totalPages) }, (_, i) => {
                const start = Math.max(0, Math.min(pageData.page - 2, pageData.totalPages - 5));
                const pageNum = start + i;
                if (pageNum >= pageData.totalPages) return null;
                return (
                  <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={cn('w-12 h-12 rounded-xl text-base font-bold transition-all shadow-sm', pageNum === pageData.page ? 'bg-emerald-500 text-white shadow-emerald-500/30' : 'text-slate-400 hover:bg-white/10')}>
                    {pageNum + 1}
                  </button>
                );
              })}
            </div>
            <button disabled={pageData.last} onClick={() => setCurrentPage(p => p + 1)} className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-colors"><ChevronRight className="h-6 w-6" /></button>
          </div>
        </div>
      )}

      {/* Forms and Details Modals */}
      <Modal isOpen={isFormOpen} onClose={() => !isSubmitting && setIsFormOpen(false)} title={selectedProduct ? 'Cập Nhật Sản Phẩm' : 'Thêm Sản Phẩm Mới'} maxWidth="max-w-4xl">
        <form onSubmit={handleFormSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3"><label className="text-base font-bold text-slate-300">Tên sản phẩm *</label><input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg shadow-inner" /></div>
            <div className="space-y-3"><label className="text-base font-bold text-slate-300">Slug *</label><input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 font-mono text-lg shadow-inner" /></div>
            <div className="space-y-3">
              <label className="text-base font-bold text-slate-300">Giá bán (VNĐ) *</label>
              <div className="relative">
                <input required type="text" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value.replace(/\D/g, '')})} placeholder="VD: 150000" className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg shadow-inner pr-40" />
                {formData.price && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 font-bold pointer-events-none">
                    = {Number(formData.price).toLocaleString('vi-VN')} ₫
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-base font-bold text-slate-300">Giá gốc (VNĐ)</label>
              <div className="relative">
                <input type="text" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: e.target.value.replace(/\D/g, '')})} placeholder="VD: 200000" className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg shadow-inner pr-40" />
                {formData.originalPrice && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-medium pointer-events-none line-through">
                    {Number(formData.originalPrice).toLocaleString('vi-VN')} ₫
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-base font-bold text-slate-300">Tồn kho ban đầu</label>
              <div className="relative">
                <input type="text" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value.replace(/\D/g, '')})} placeholder="VD: 100" className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg shadow-inner pr-32" />
                {formData.stock && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-bold pointer-events-none">
                    = {Number(formData.stock).toLocaleString('vi-VN')}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3"><label className="text-base font-bold text-slate-300">Hình ảnh URL</label><input type="text" value={formData.thumbnailUrl} onChange={e => setFormData({...formData, thumbnailUrl: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg shadow-inner" /></div>
          </div>
          <div className="space-y-3"><label className="text-base font-bold text-slate-300">Mô tả sản phẩm</label><textarea rows={5} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg resize-none shadow-inner" /></div>
          <div className="space-y-3"><label className="text-base font-bold text-slate-300">Hướng dẫn sử dụng</label><textarea rows={4} value={formData.usageInstruction} onChange={e => setFormData({...formData, usageInstruction: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950 border border-white/10 text-white outline-none focus:border-emerald-500 text-lg resize-none shadow-inner" /></div>
          <div className="pt-8 border-t border-white/10 flex justify-end gap-4"><button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-4 rounded-xl text-slate-300 hover:bg-white/5 font-medium text-lg transition-colors">Hủy</button><button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-lg font-bold shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-1">{isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6" />} Lưu Sản Phẩm</button></div>
        </form>
      </Modal>

      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Chi Tiết Sản Phẩm" maxWidth="max-w-4xl">
        {selectedProduct && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-full md:w-1/3 aspect-square rounded-3xl bg-slate-950 overflow-hidden border border-white/10 shrink-0 shadow-xl">
                {selectedProduct.thumbnailUrl ? <img src={selectedProduct.thumbnailUrl} alt={selectedProduct.name} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full"><Package className="h-24 w-24 text-slate-700" /></div>}
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <h3 className="text-4xl font-bold text-white mb-4 leading-tight">{selectedProduct.name}</h3>
                  <div className="flex items-center gap-4">
                    <span className="px-4 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-base font-mono shadow-inner">/{selectedProduct.slug}</span>
                    <span className={cn('px-4 py-1.5 rounded-xl text-base font-bold shadow-sm', selectedProduct.active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20')}>{selectedProduct.active ? 'Đang bán' : 'Đã ẩn'}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-800/50 border border-white/5 shadow-inner">
                  <div><p className="text-base font-medium text-slate-500 mb-2">Giá bán</p><p className="text-3xl font-bold text-emerald-400">{Number(selectedProduct.price).toLocaleString('vi-VN')}₫</p></div>
                  <div><p className="text-base font-medium text-slate-500 mb-2">Giá gốc</p><p className="text-2xl font-semibold text-slate-400 line-through">{selectedProduct.originalPrice ? `${Number(selectedProduct.originalPrice).toLocaleString('vi-VN')}₫` : '---'}</p></div>
                  <div><p className="text-base font-medium text-slate-500 mb-2">Tồn kho</p><p className="text-2xl font-bold text-white flex items-center gap-2"><Tag className="h-6 w-6 text-slate-400" /> {selectedProduct.stock}</p></div>
                  <div><p className="text-base font-medium text-slate-500 mb-2">ID Hệ Thống</p><p className="text-xl font-mono font-bold text-slate-300">#{selectedProduct.id}</p></div>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="p-8 rounded-3xl border border-white/10 bg-slate-900/50 shadow-inner">
                <h4 className="flex items-center gap-3 text-xl font-bold text-emerald-400 mb-4"><Info className="h-6 w-6" /> Mô tả sản phẩm</h4>
                <p className="text-lg text-slate-300 leading-relaxed whitespace-pre-wrap">{selectedProduct.description || <span className="italic opacity-50">Không có mô tả</span>}</p>
              </div>
              <div className="p-8 rounded-3xl border border-white/10 bg-slate-900/50 shadow-inner">
                <h4 className="flex items-center gap-3 text-xl font-bold text-cyan-400 mb-4"><FileText className="h-6 w-6" /> Hướng dẫn sử dụng</h4>
                <p className="text-lg text-slate-300 leading-relaxed whitespace-pre-wrap">{selectedProduct.usageInstruction || <span className="italic opacity-50">Chưa cập nhật hướng dẫn</span>}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
