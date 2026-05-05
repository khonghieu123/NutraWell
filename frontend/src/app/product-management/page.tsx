'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Package, Plus, RefreshCw, Pencil, Trash2, BarChart3, Eye,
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

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ============ Filtering & Pagination ============
  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.categoryName?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filtered, currentPage]
  );

  // Reset page on search change
  useEffect(() => { setCurrentPage(1); }, [search]);

  // ============ Stats ============
  const totalProducts = products.length;
  const inStock = products.filter((p) => p.stock > 0).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const avgScore = products.length > 0
    ? Math.round(products.reduce((s, p) => s + (p.aiScore ?? 0), 0) / products.length)
    : 0;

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
      <PageHeader title="Quản Lý Sản Phẩm" description="Quản trị sản phẩm hệ thống" icon={Package}>
        <button onClick={loadData} className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors">
          <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} /> Làm mới
        </button>
        <button onClick={() => setIsAddOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors">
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

        {/* Search */}
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm sản phẩm theo tên hoặc danh mục..." className="max-w-md" />

        {/* Table */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : error ? (
          <div className="p-8 text-center rounded-xl border border-red-500/20 bg-red-500/5">
            <p className="text-red-400">{error}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-800/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Sản phẩm</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Danh mục</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Giá</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Tồn kho</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">AI Score</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginated.map((product) => (
                    <tr key={product.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.thumbnailUrl ? (
                            <img src={product.thumbnailUrl} alt="" className="h-10 w-10 rounded-lg object-cover border border-white/10" />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
                              <Package className="h-4 w-4 text-slate-500" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-slate-200 truncate max-w-[200px]">{product.name}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">#{product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{product.categoryName || '—'}</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-200">{formatVND(product.price)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={cn('font-medium', product.stock === 0 ? 'text-red-400' : product.stock < 20 ? 'text-amber-400' : 'text-slate-200')}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-teal-500/15 text-teal-400 border border-teal-500/20">
                          {product.aiScore ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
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
            <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />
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
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors disabled:opacity-50">
            Hủy
          </button>
          <button type="submit" disabled={isSaving} className="px-5 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors disabled:opacity-50">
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
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          {product.thumbnailUrl ? (
            <img src={product.thumbnailUrl} alt="" className="h-24 w-24 rounded-xl object-cover border border-white/10" />
          ) : (
            <div className="h-24 w-24 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center">
              <Package className="h-8 w-8 text-slate-500" />
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-white">{product.name}</h3>
            <p className="text-sm text-slate-400">#{product.id} · {product.categoryName || 'Chưa phân loại'}</p>
            <p className="text-lg font-bold text-emerald-400 mt-1">{formatVND(product.price)}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <InfoBox label="Tồn kho" value={String(product.stock)} />
          <InfoBox label="AI Score" value={String(product.aiScore ?? 0)} />
          <InfoBox label="Ngày tạo" value={product.createdAt?.split('T')[0] || '—'} />
        </div>
        {product.description && (
          <div>
            <h4 className="text-sm font-medium text-slate-400 mb-1">Mô tả</h4>
            <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>
          </div>
        )}
        {product.usageInstruction && (
          <div>
            <h4 className="text-sm font-medium text-slate-400 mb-1">Hướng dẫn sử dụng</h4>
            <p className="text-sm text-slate-300 leading-relaxed">{product.usageInstruction}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-800/50 border border-white/5 px-3 py-2.5 text-center">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-200 mt-0.5">{value}</p>
    </div>
  );
}
