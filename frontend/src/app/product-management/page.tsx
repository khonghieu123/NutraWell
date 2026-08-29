'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Package, Plus, RefreshCw, Pencil, Trash2, BarChart3, Eye, Download, Filter, ArrowUpDown, X
} from 'lucide-react';
import { cn, formatVND } from '@/lib/utils';
import {
  PageHeader, StatCard, Pagination, SearchInput,
  Modal, ConfirmDialog, TableSkeleton,
} from '@/components/admin';
import { fetchAllProducts, createProduct, updateProduct, deleteProduct, fetchCategories } from '@/lib/product-api';
import type { Product, ProductRequest, Category } from '@/types/admin.types';

const ITEMS_PER_PAGE = 10;

export default function ProductManagementPage() {
  // Data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters & Sort
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStock, setFilterStock] = useState<string>('all'); // all, in_stock, low_stock, out_of_stock
  const [sortBy, setSortBy] = useState<string>('newest'); // newest, price_asc, price_desc, name_asc
  const [currentPage, setCurrentPage] = useState(1);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Modals
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Detail panel
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  // ============ Load Data ============
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prods, cats] = await Promise.all([fetchAllProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
      setSelectedIds(new Set()); // Reset selection on reload
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ============ Filtering & Sorting & Pagination ============
  const filteredAndSorted = useMemo(() => {
    let result = products;

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.categoryName?.toLowerCase().includes(q)
      );
    }

    // Category Filter
    if (filterCategory !== 'all') {
      result = result.filter((p) => p.categoryId === Number(filterCategory));
    }

    // Stock Filter
    if (filterStock !== 'all') {
      if (filterStock === 'in_stock') result = result.filter((p) => p.stock >= 20);
      else if (filterStock === 'low_stock') result = result.filter((p) => p.stock > 0 && p.stock < 20);
      else if (filterStock === 'out_of_stock') result = result.filter((p) => p.stock === 0);
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'name_asc': return a.name.localeCompare(b.name);
        case 'newest':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

    return result;
  }, [products, search, filterCategory, filterStock, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filteredAndSorted.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filteredAndSorted, currentPage]
  );

  // Reset page on filter/search change
  useEffect(() => { setCurrentPage(1); }, [search, filterCategory, filterStock, sortBy]);

  // ============ Stats ============
  const totalProducts = products.length;
  const inStock = products.filter((p) => p.stock > 0).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const avgScore = products.length > 0
    ? Math.round(products.reduce((s, p) => s + (p.aiScore ?? 0), 0) / products.length)
    : 0;

  // ============ Selection ============
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(paginated.map(p => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: number) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  // ============ Actions ============
  const handleExportCSV = () => {
    const headers = ['ID', 'Tên sản phẩm', 'Danh mục', 'Giá bán', 'Giá gốc', 'Tồn kho', 'AI Score', 'Ngày tạo'];
    const rows = filteredAndSorted.map(p => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.categoryName || ''}"`,
      p.price,
      p.originalPrice || '',
      p.stock,
      p.aiScore || 0,
      p.createdAt || ''
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Bạn có chắc muốn xóa ${selectedIds.size} sản phẩm đã chọn?`)) return;
    
    setIsDeleting(true);
    try {
      // In a real app, you'd want a bulk delete API endpoint. 
      // For now, doing it sequentially/in parallel using existing API.
      await Promise.all(Array.from(selectedIds).map(id => deleteProduct(id)));
      setSelectedIds(new Set());
      await loadData();
    } catch (err) {
      alert('Có lỗi xảy ra khi xóa nhiều sản phẩm');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ CRUD ============
  const handleSave = async (data: ProductRequest, id?: number) => {
    setIsSaving(true);
    try {
      if (id) {
        await updateProduct(id, data as unknown as Record<string, unknown>);
      } else {
        await createProduct(data as unknown as Record<string, unknown>);
      }
      setIsAddOpen(false);
      setEditProduct(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi lưu sản phẩm');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi xóa');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Quản Lý Sản Phẩm" description="Quản trị và cải tiến tính năng sản phẩm" icon={Package}>
        <button onClick={handleExportCSV} className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors">
          <Download className="h-4 w-4" /> Xuất CSV
        </button>
        <button onClick={loadData} className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors">
          <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} /> Làm mới
        </button>
        <button onClick={() => setIsAddOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Plus className="h-4 w-4" /> Thêm sản phẩm
        </button>
      </PageHeader>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Tổng sản phẩm" value={totalProducts} icon={Package} accent="emerald" />
          <StatCard title="Còn hàng" value={inStock} icon={Package} accent="teal" />
          <StatCard title="Hết hàng" value={outOfStock} icon={Package} accent="red" />
          <StatCard title="AI Score TB" value={avgScore} icon={BarChart3} accent="cyan" />
        </div>

        {/* Toolbar: Search, Filters, Sort, Batch Actions */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between p-4 rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-md">
          <div className="flex-1 max-w-md w-full">
            <SearchInput value={search} onChange={setSearch} placeholder="Tìm sản phẩm theo tên hoặc danh mục..." />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-3 mr-4 pl-4 border-l border-white/10">
                <span className="text-sm font-medium text-emerald-400">{selectedIds.size} đã chọn</span>
                <button onClick={handleBatchDelete} disabled={isDeleting} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors disabled:opacity-50">
                  <Trash2 className="h-3.5 w-3.5" /> Xóa nhiều
                </button>
                <button onClick={() => setSelectedIds(new Set())} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="bg-slate-800 border border-white/10 text-slate-300 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block px-3 py-2 outline-none cursor-pointer">
                <option value="all">Tất cả danh mục</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            
            <select value={filterStock} onChange={(e) => setFilterStock(e.target.value)} className="bg-slate-800 border border-white/10 text-slate-300 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block px-3 py-2 outline-none cursor-pointer">
              <option value="all">Tất cả trạng thái kho</option>
              <option value="in_stock">Còn hàng (≥20)</option>
              <option value="low_stock">Sắp hết (1-19)</option>
              <option value="out_of_stock">Hết hàng (0)</option>
            </select>

            <div className="flex items-center gap-2 border-l border-white/10 pl-3">
              <ArrowUpDown className="h-4 w-4 text-slate-500" />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-slate-800 border border-white/10 text-slate-300 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block px-3 py-2 outline-none cursor-pointer">
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá: Thấp đến Cao</option>
                <option value="price_desc">Giá: Cao đến Thấp</option>
                <option value="name_asc">Tên: A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={7} />
        ) : error ? (
          <div className="p-8 text-center rounded-xl border border-red-500/20 bg-red-500/5">
            <p className="text-red-400">{error}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-800/80">
                    <th className="px-4 py-3 text-left w-[40px]">
                      <input 
                        type="checkbox" 
                        checked={paginated.length > 0 && selectedIds.size === paginated.length}
                        onChange={handleSelectAll}
                        className="rounded border-white/20 bg-slate-900/50 text-emerald-500 focus:ring-emerald-500/20 cursor-pointer w-4 h-4"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Sản phẩm</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Danh mục</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Giá</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Tồn kho</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">AI Score</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Không tìm thấy sản phẩm nào.</td>
                    </tr>
                  ) : paginated.map((product) => (
                    <tr key={product.id} className={cn("hover:bg-white/[0.03] transition-colors group", selectedIds.has(product.id) && "bg-emerald-500/5 hover:bg-emerald-500/10")}>
                      <td className="px-4 py-3">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.has(product.id)}
                          onChange={() => handleSelectOne(product.id)}
                          className="rounded border-white/20 bg-slate-900/50 text-emerald-500 focus:ring-emerald-500/20 cursor-pointer w-4 h-4"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.thumbnailUrl ? (
                            <img src={product.thumbnailUrl} alt="" className="h-10 w-10 rounded-lg object-cover border border-white/10 shadow-sm group-hover:scale-105 transition-transform" />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center shadow-sm">
                              <Package className="h-4 w-4 text-slate-500" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-slate-200 truncate max-w-[200px] group-hover:text-emerald-400 transition-colors cursor-pointer" onClick={() => setDetailProduct(product)}>{product.name}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">#{product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        <span className="px-2 py-1 bg-slate-800 rounded-md text-xs border border-white/5">{product.categoryName || '—'}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-200">{formatVND(product.price)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end">
                          <span className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border',
                            product.stock === 0 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                            product.stock < 20 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          )}>
                            {product.stock} {product.stock === 0 ? '(Hết)' : ''}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]">
                          {product.aiScore ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setDetailProduct(product)} className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors" title="Xem chi tiết">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button onClick={() => setEditProduct(product)} className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors" title="Sửa">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(product)} className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Xóa">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredAndSorted.length > ITEMS_PER_PAGE && (
              <div className="border-t border-white/10 bg-slate-800/30">
                <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filteredAndSorted.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <ProductFormModal
        isOpen={isAddOpen || !!editProduct}
        onClose={() => { setIsAddOpen(false); setEditProduct(null); }}
        product={editProduct}
        categories={categories}
        onSave={handleSave}
        isSaving={isSaving}
      />

      {/* Detail Modal */}
      <ProductDetailModal product={detailProduct} onClose={() => setDetailProduct(null)} />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Xóa sản phẩm"
        message={`Bạn có chắc chắn muốn xóa "${deleteTarget?.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        isLoading={isDeleting}
      />
    </div>
  );
}

// ==================== Product Form Modal ====================

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  categories: Category[];
  onSave: (data: ProductRequest, id?: number) => Promise<void>;
  isSaving: boolean;
}

function ProductFormModal({ isOpen, onClose, product, categories, onSave, isSaving }: ProductFormModalProps) {
  const [form, setForm] = useState<ProductRequest>({
    name: '', slug: '', categoryId: null, price: 0, originalPrice: null,
    thumbnailUrl: '', description: '', usageInstruction: '',
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name, slug: product.slug,
        categoryId: product.categoryId, price: product.price,
        originalPrice: product.originalPrice, thumbnailUrl: product.thumbnailUrl || '',
        description: product.description, usageInstruction: product.usageInstruction || '',
      });
    } else {
      setForm({ name: '', slug: '', categoryId: null, price: 0, originalPrice: null, thumbnailUrl: '', description: '', usageInstruction: '' });
    }
  }, [product, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      await onSave({ ...form, slug }, product?.id);
    } catch { /* handled in parent */ }
  };

  const inputClass = 'w-full px-3 py-2.5 rounded-xl text-sm bg-slate-800/50 border border-white/10 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors';
  const labelClass = 'block text-sm font-medium text-slate-300 mb-1.5';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Tên sản phẩm *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Nhập tên sản phẩm" />
          </div>
          <div>
            <label className={labelClass}>Danh mục</label>
            <select value={form.categoryId ?? ''} onChange={(e) => setForm({ ...form, categoryId: e.target.value ? Number(e.target.value) : null })} className={inputClass}>
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Giá bán (VNĐ) *</label>
            <input required type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Giá gốc (VNĐ)</label>
            <input type="number" min={0} value={form.originalPrice ?? ''} onChange={(e) => setForm({ ...form, originalPrice: e.target.value ? Number(e.target.value) : null })} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>URL Ảnh đại diện</label>
            <input value={form.thumbnailUrl ?? ''} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} className={inputClass} placeholder="https://..." />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Mô tả *</label>
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={cn(inputClass, 'resize-none')} placeholder="Mô tả sản phẩm..." />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Hướng dẫn sử dụng</label>
            <textarea rows={2} value={form.usageInstruction ?? ''} onChange={(e) => setForm({ ...form, usageInstruction: e.target.value })} className={cn(inputClass, 'resize-none')} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-2 border-t border-white/5 mt-4">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 mt-4 text-sm rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors disabled:opacity-50">
            Hủy
          </button>
          <button type="submit" disabled={isSaving} className="px-5 py-2 mt-4 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.2)] disabled:opacity-50">
            {isSaving ? 'Đang lưu...' : product ? 'Cập nhật' : 'Tạo mới'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ==================== Product Detail Modal ====================

function ProductDetailModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  if (!product) return null;
  return (
    <Modal isOpen={!!product} onClose={onClose} title="Chi tiết sản phẩm" size="lg">
      <div className="space-y-6">
        <div className="flex items-start gap-5 p-4 rounded-xl bg-slate-800/30 border border-white/5">
          {product.thumbnailUrl ? (
            <img src={product.thumbnailUrl} alt="" className="h-28 w-28 rounded-xl object-cover border border-white/10 shadow-lg" />
          ) : (
            <div className="h-28 w-28 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center shadow-lg">
              <Package className="h-10 w-10 text-slate-500" />
            </div>
          )}
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">{product.name}</h3>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-white/10">#{product.id}</span>
              <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{product.categoryName || 'Chưa phân loại'}</span>
            </div>
            <div className="flex items-end gap-3 mt-3">
              <p className="text-2xl font-bold text-emerald-400">{formatVND(product.price)}</p>
              {product.originalPrice && (
                <p className="text-sm text-slate-500 line-through mb-1">{formatVND(product.originalPrice)}</p>
              )}
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <InfoBox label="Tồn kho" value={String(product.stock)} highlight={product.stock === 0 ? 'red' : product.stock < 20 ? 'amber' : 'emerald'} />
          <InfoBox label="AI Score" value={String(product.aiScore ?? 0)} highlight="cyan" />
          <InfoBox label="Ngày tạo" value={product.createdAt?.split('T')[0] || '—'} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.description && (
            <div className="p-4 rounded-xl bg-slate-800/30 border border-white/5">
              <h4 className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-emerald-500"></span> Mô tả
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>
          )}
          {product.usageInstruction && (
            <div className="p-4 rounded-xl bg-slate-800/30 border border-white/5">
              <h4 className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-teal-500"></span> Hướng dẫn sử dụng
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap">{product.usageInstruction}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function InfoBox({ label, value, highlight }: { label: string; value: string; highlight?: 'red' | 'amber' | 'emerald' | 'cyan' }) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-white/5 px-4 py-3 text-center">
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className={cn(
        "text-lg font-bold",
        highlight === 'red' ? 'text-red-400' :
        highlight === 'amber' ? 'text-amber-400' :
        highlight === 'emerald' ? 'text-emerald-400' :
        highlight === 'cyan' ? 'text-cyan-400' :
        'text-slate-200'
      )}>{value}</p>
    </div>
  );
}

