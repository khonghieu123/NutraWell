// app/admin/inventory/create/page.tsx
'use client';

import { useState, useTransition, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  PackagePlus, ArrowLeft, Loader2, CheckCircle2, AlertCircle,
  Beaker, CalendarDays, Hash, Sparkles, ChevronDown, Search, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { createAdminLot } from '@/lib/admin-api';

// ========================================================================================
// Trang Thêm Mới Lô Hàng — NutraWell Admin
// ========================================================================================
// Giao diện "Modern Scientific Glass" (nền tối, kính mờ trong suốt)
// Combobox Searchable Dropdown cho trường "Sản phẩm"
// ========================================================================================

/* ── Dữ liệu sản phẩm mẫu ── */
interface ProductOption {
  id: number;
  name: string;
  sku: string;
  category: string;
}

const MOCK_PRODUCTS: ProductOption[] = [
  { id: 1, name: 'Omega-3 Fish Oil 1000mg', sku: 'NW-OFO-1000', category: 'Dầu cá' },
  { id: 2, name: 'Vitamin C 500mg', sku: 'NW-VC-500', category: 'Vitamin' },
  { id: 3, name: 'Canxi D3 Hữu Cơ', sku: 'NW-CD3-ORG', category: 'Khoáng chất' },
  { id: 4, name: 'Vitamin D3 5000IU', sku: 'NW-VD3-5000', category: 'Vitamin' },
  { id: 5, name: 'Probiotic Complex 50B CFU', sku: 'NW-PBX-50B', category: 'Men vi sinh' },
  { id: 6, name: 'Collagen Type I & III 1000mg', sku: 'NW-COL-1000', category: 'Collagen' },
  { id: 7, name: 'Glucosamine Chondroitin MSM', sku: 'NW-GCM-750', category: 'Xương khớp' },
  { id: 8, name: 'Multivitamin Tổng Hợp', sku: 'NW-MV-TOTAL', category: 'Vitamin' },
  { id: 9, name: 'Sắt Hữu Cơ Gentle Iron', sku: 'NW-FE-GENTLE', category: 'Khoáng chất' },
  { id: 10, name: 'Kẽm Zinc Picolinate 50mg', sku: 'NW-ZN-50', category: 'Khoáng chất' },
];

/* ── Combobox Hook ── */
function useProductCombobox() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<ProductOption | null>(null);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = MOCK_PRODUCTS.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        if (!selected) setSearchTerm('');
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [selected]);

  // Reset highlight khi danh sách thay đổi
  useEffect(() => { setHighlightIndex(-1); }, [searchTerm]);

  const open = useCallback(() => {
    setIsOpen(true);
    setSearchTerm('');
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const selectProduct = useCallback((product: ProductOption) => {
    setSelected(product);
    setSearchTerm('');
    setIsOpen(false);
  }, []);

  const clear = useCallback(() => {
    setSelected(null);
    setSearchTerm('');
    setIsOpen(false);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) { if (e.key === 'ArrowDown' || e.key === 'Enter') { open(); e.preventDefault(); } return; }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setHighlightIndex((i) => Math.min(i + 1, filtered.length - 1)); break;
      case 'ArrowUp': e.preventDefault(); setHighlightIndex((i) => Math.max(i - 1, 0)); break;
      case 'Enter': e.preventDefault(); if (highlightIndex >= 0 && filtered[highlightIndex]) selectProduct(filtered[highlightIndex]); break;
      case 'Escape': e.preventDefault(); setIsOpen(false); break;
    }
  }, [isOpen, highlightIndex, filtered, open, selectProduct]);

  return { isOpen, searchTerm, setSearchTerm, selected, filtered, highlightIndex,
    containerRef, inputRef, open, selectProduct, clear, handleKeyDown };
}

/* ── Types ── */
interface FormErrors { product?: string; quantity?: string; expiryDate?: string; general?: string; }

/* ════════════════════════════════════════════════════════════════ */
/*  Page Component                                                 */
/* ════════════════════════════════════════════════════════════════ */
export default function AdminInventoryCreatePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const combobox = useProductCombobox();

  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSuccess, setIsSuccess] = useState(false);

  /* ── Validation ── */
  function validateForm(): boolean {
    const e: FormErrors = {};
    if (!combobox.selected) e.product = 'Vui lòng chọn một sản phẩm từ danh sách';
    const qty = parseInt(quantity, 10);
    if (!quantity.trim()) e.quantity = 'Vui lòng nhập số lượng tồn kho';
    else if (isNaN(qty) || qty < 1) e.quantity = 'Số lượng phải là số nguyên dương (≥ 1)';
    else if (qty > 999999) e.quantity = 'Số lượng không được vượt quá 999.999';
    if (!expiryDate) e.expiryDate = 'Vui lòng chọn ngày hết hạn';
    else { const d = new Date(expiryDate); const t = new Date(); t.setHours(0,0,0,0); if (d <= t) e.expiryDate = 'Ngày hết hạn phải sau ngày hôm nay'; }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  /* ── Submit ── */
  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validateForm()) return;
    startTransition(async () => {
      try {
        await createAdminLot({
          productId: combobox.selected!.id,
          lotNumber: `LOT-${Date.now()}`,
          expiryDate,
          currentQuantity: parseInt(quantity, 10),
        });
        setIsSuccess(true);
        setTimeout(() => router.push('/admin/inventory'), 1500);
      } catch (err) {
        setErrors({ general: err instanceof Error ? err.message : 'Không thể tạo lô hàng. Vui lòng thử lại sau.' });
      }
    });
  }

  /* ── Màn hình thành công ── */
  if (isSuccess) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[70vh]">
        <div className="relative max-w-md w-full">
          <div className="absolute -inset-4 bg-emerald-500/20 rounded-3xl blur-2xl animate-pulse" />
          <div className="relative rounded-2xl border border-emerald-500/30 bg-slate-900/80 backdrop-blur-2xl p-10 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Tạo lô hàng thành công!</h2>
            <p className="text-sm text-slate-400">Đang chuyển hướng về trang Quản lý Kho...</p>
            <div className="mt-5"><Loader2 className="w-5 h-5 text-emerald-400 animate-spin mx-auto" /></div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Giao diện chính ── */
  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Breadcrumb & Tiêu đề */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/admin/inventory" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-emerald-400 transition-colors mb-3 group">
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Quay lại Quản lý Kho
          </Link>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <PackagePlus className="h-6 w-6 text-emerald-400" />
            </div>
            Thêm Mới Lô Hàng
          </h1>
          <p className="text-sm text-slate-400 mt-2">Nhập thông tin chi tiết để tạo lô hàng mới trong hệ thống kho</p>
        </div>
      </div>

      {/* Form Container — Kính mờ */}
      <div className="max-w-2xl">
        <div className="relative">
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-emerald-500/20 via-transparent to-teal-500/10 opacity-60" />

          <form onSubmit={handleSubmit} className="relative rounded-2xl border border-white/[0.08] bg-slate-900/70 backdrop-blur-2xl overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <div className="p-6 lg:p-8 space-y-6">
              {/* Lỗi chung */}
              {errors.general && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-400">Lỗi hệ thống</p>
                    <p className="text-sm text-red-400/80 mt-0.5">{errors.general}</p>
                  </div>
                </div>
              )}

              {/* ════════════ Combobox: Sản phẩm ════════════ */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <Beaker className="h-4 w-4 text-emerald-400/70" />
                  Sản phẩm
                  <span className="text-red-400">*</span>
                </label>

                <div ref={combobox.containerRef} className="relative" onKeyDown={combobox.handleKeyDown}>
                  {/* Trigger — hiện sản phẩm đã chọn hoặc placeholder */}
                  <button
                    type="button"
                    onClick={() => { combobox.open(); if (errors.product) setErrors((p) => ({ ...p, product: undefined })); }}
                    disabled={isPending}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left',
                      'bg-white/[0.04] border transition-all duration-200',
                      'focus:outline-none focus:ring-1',
                      errors.product
                        ? 'border-red-500/40 focus:border-red-500/60 focus:ring-red-500/20'
                        : 'border-white/[0.08] focus:border-emerald-500/40 focus:bg-white/[0.06] focus:ring-emerald-500/20 hover:border-white/[0.15]',
                      combobox.isOpen && !errors.product && 'border-emerald-500/40 ring-1 ring-emerald-500/20 bg-white/[0.06]'
                    )}
                  >
                    {combobox.selected ? (
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/20">
                          <Beaker className="h-4 w-4 text-emerald-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-white font-medium truncate">{combobox.selected.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{combobox.selected.sku}</p>
                        </div>
                        <button type="button" onClick={(e) => { e.stopPropagation(); combobox.clear(); }}
                          className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.08] transition-colors shrink-0">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500">Chọn sản phẩm...</span>
                    )}
                    <ChevronDown className={cn('h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200', combobox.isOpen && 'rotate-180', combobox.selected && 'hidden')} />
                  </button>

                  {/* Dropdown — Kính mờ */}
                  {combobox.isOpen && (
                    <div className="absolute z-50 top-full left-0 right-0 mt-2 rounded-xl border border-white/[0.1] bg-slate-900/90 backdrop-blur-2xl shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* Ô tìm kiếm */}
                      <div className="p-2.5 border-b border-white/[0.06]">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                          <input
                            ref={combobox.inputRef}
                            type="text"
                            value={combobox.searchTerm}
                            onChange={(e) => combobox.setSearchTerm(e.target.value)}
                            placeholder="Gõ để tìm sản phẩm..."
                            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder-slate-500 bg-white/[0.04] border border-white/[0.06] focus:outline-none focus:border-emerald-500/30 focus:ring-1 focus:ring-emerald-500/20 transition-all"
                          />
                        </div>
                      </div>

                      {/* Danh sách sản phẩm */}
                      <div className="max-h-[240px] overflow-y-auto overscroll-contain py-1 scrollbar-thin scrollbar-thumb-white/10">
                        {combobox.filtered.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                            <PackagePlus className="h-8 w-8 text-slate-600 mb-2" />
                            <p className="text-sm text-slate-500 font-medium">Không tìm thấy sản phẩm</p>
                            <p className="text-xs text-slate-600 mt-0.5">Thử từ khóa khác hoặc kiểm tra chính tả</p>
                          </div>
                        ) : (
                          combobox.filtered.map((product, index) => {
                            const isHighlighted = index === combobox.highlightIndex;
                            const isSelected = combobox.selected?.id === product.id;
                            return (
                              <button
                                key={product.id}
                                type="button"
                                onClick={() => combobox.selectProduct(product)}
                                className={cn(
                                  'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all duration-150',
                                  isHighlighted && 'bg-emerald-500/10',
                                  isSelected && 'bg-emerald-500/15',
                                  !isHighlighted && !isSelected && 'hover:bg-white/[0.04]'
                                )}
                              >
                                <div className={cn(
                                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                                  isSelected || isHighlighted
                                    ? 'bg-emerald-500/15 border-emerald-500/25'
                                    : 'bg-white/[0.03] border-white/[0.06]'
                                )}>
                                  <Beaker className={cn('h-4 w-4', isSelected || isHighlighted ? 'text-emerald-400' : 'text-slate-500')} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className={cn('text-sm font-medium truncate', isSelected || isHighlighted ? 'text-emerald-300' : 'text-slate-200')}>
                                    {product.name}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[11px] text-slate-500 font-mono">{product.sku}</span>
                                    <span className="text-[10px] text-slate-600">•</span>
                                    <span className="text-[11px] text-slate-500">{product.category}</span>
                                  </div>
                                </div>
                                {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                              </button>
                            );
                          })
                        )}
                      </div>

                      {/* Footer */}
                      <div className="px-3 py-2 border-t border-white/[0.06] bg-white/[0.01]">
                        <p className="text-[11px] text-slate-600">
                          {combobox.filtered.length} sản phẩm tìm thấy — dùng <kbd className="px-1 py-0.5 rounded bg-white/[0.06] text-slate-400 font-mono text-[10px]">↑↓</kbd> để chọn
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {errors.product && (
                  <p className="text-xs text-red-400 flex items-center gap-1.5 mt-1">
                    <AlertCircle className="h-3 w-3" />{errors.product}
                  </p>
                )}
              </div>

              {/* ════════════ Số lượng tồn kho ════════════ */}
              <div className="space-y-2">
                <label htmlFor="quantity" className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <Hash className="h-4 w-4 text-emerald-400/70" />Số lượng tồn kho<span className="text-red-400">*</span>
                </label>
                <div className="relative group">
                  <input id="quantity" type="number" min="1" max="999999" value={quantity}
                    onChange={(e) => { setQuantity(e.target.value); if (errors.quantity) setErrors((p) => ({ ...p, quantity: undefined })); }}
                    placeholder="VD: 500" disabled={isPending}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-500',
                      'bg-white/[0.04] border transition-all duration-200 focus:outline-none focus:ring-1',
                      '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                      errors.quantity ? 'border-red-500/40 focus:border-red-500/60 focus:ring-red-500/20'
                        : 'border-white/[0.08] focus:border-emerald-500/40 focus:bg-white/[0.06] focus:ring-emerald-500/20 hover:border-white/[0.15]'
                    )} />
                  <div className="absolute inset-0 rounded-xl bg-emerald-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                </div>
                {errors.quantity && <p className="text-xs text-red-400 flex items-center gap-1.5 mt-1"><AlertCircle className="h-3 w-3" />{errors.quantity}</p>}
              </div>

              {/* ════════════ Ngày hết hạn ════════════ */}
              <div className="space-y-2">
                <label htmlFor="expiryDate" className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <CalendarDays className="h-4 w-4 text-emerald-400/70" />Ngày hết hạn<span className="text-red-400">*</span>
                </label>
                <div className="relative group">
                  <input id="expiryDate" type="date" value={expiryDate}
                    onChange={(e) => { setExpiryDate(e.target.value); if (errors.expiryDate) setErrors((p) => ({ ...p, expiryDate: undefined })); }}
                    disabled={isPending}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl text-sm text-white',
                      'bg-white/[0.04] border transition-all duration-200 focus:outline-none focus:ring-1 [color-scheme:dark]',
                      errors.expiryDate ? 'border-red-500/40 focus:border-red-500/60 focus:ring-red-500/20'
                        : 'border-white/[0.08] focus:border-emerald-500/40 focus:bg-white/[0.06] focus:ring-emerald-500/20 hover:border-white/[0.15]'
                    )} />
                  <div className="absolute inset-0 rounded-xl bg-emerald-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                </div>
                {errors.expiryDate && <p className="text-xs text-red-400 flex items-center gap-1.5 mt-1"><AlertCircle className="h-3 w-3" />{errors.expiryDate}</p>}
              </div>

              {/* Ghi chú */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <Sparkles className="h-4 w-4 text-emerald-400/60 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500 leading-relaxed">
                  Hệ thống sẽ tự động sinh <span className="text-slate-400 font-semibold">Mã lô hàng (LOT Number)</span> và
                  tính toán <span className="text-slate-400 font-semibold">Mức độ rủi ro hết hạn</span> bằng AI sau khi lưu.
                </p>
              </div>
            </div>

            {/* Thanh hành động */}
            <div className="px-6 lg:px-8 py-5 border-t border-white/[0.06] bg-white/[0.01] flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link href="/admin/inventory"
                className={cn('w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-400',
                  'border border-white/[0.08] hover:bg-white/[0.04] hover:text-white hover:border-white/[0.15] transition-all duration-200 active:scale-[0.98]',
                  isPending && 'pointer-events-none opacity-50')}>
                <ArrowLeft className="h-4 w-4" />Hủy
              </Link>
              <button type="submit" disabled={isPending}
                className={cn('w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white',
                  'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40',
                  'transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none')}>
                {isPending ? (<><Loader2 className="h-4 w-4 animate-spin" />Đang lưu...</>) : (<><PackagePlus className="h-4 w-4" />Lưu lô hàng</>)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
