'use client';

import * as React from 'react';
import { X, Save } from 'lucide-react';
import { useProductManagementStore } from '@/store/product-management-store';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '@/lib/product-api';
// cn removed — unused in this file

interface ProductAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProductAddModal({ isOpen, onClose }: ProductAddModalProps) {
  const { createProduct } = useProductManagementStore();
  const { addToast } = useToast();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const [form, setForm] = React.useState({
    name: '',
    categoryId: 0,
    price: 0,
    originalPrice: 0,
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.categoryId) {
      addToast({
        type: 'error',
        title: 'Lỗi',
        description: 'Tên sản phẩm và danh mục là bắt buộc.',
      });
      return;
    }

    try {
      await createProduct({
        name: form.name,
        categoryId: form.categoryId,
        price: form.price,
        originalPrice: form.originalPrice || undefined,
        description: form.description,
      });

      addToast({
        type: 'success',
        title: 'Đã tạo sản phẩm',
        description: `${form.name} đã được thêm thành công.`,
      });

      setForm({
        name: '',
        categoryId: 0,
        price: 0,
        originalPrice: 0,
        description: '',
      });
      
      onClose();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Lỗi tạo sản phẩm',
        description: 'Đã xảy ra lỗi khi tạo sản phẩm.',
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg bg-slate-900 border border-emerald-500/20 rounded-xl shadow-2xl shadow-emerald-900/20 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 fade-in duration-200"
      >
        <div className="flex items-center justify-between p-6 border-b border-emerald-500/10 bg-slate-800/50">
          <h3 className="text-xl font-bold text-white">Thêm Sản Phẩm Mới</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="add-product-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Tên sản phẩm *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 bg-slate-950 border border-emerald-500/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                placeholder="Nhập tên sản phẩm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Danh mục *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                className="w-full px-4 py-2 bg-slate-950 border border-emerald-500/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
              >
                <option value={0}>Chọn danh mục</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Giá (₫)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-slate-950 border border-emerald-500/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Giá gốc (₫)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-slate-950 border border-emerald-500/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Mô tả
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2 bg-slate-950 border border-emerald-500/20 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 resize-none"
                placeholder="Mô tả sản phẩm..."
              />
            </div>
          </form>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-emerald-500/10 bg-slate-800/50">
          <Button variant="ghost" onClick={onClose} className="hover:bg-white/5">
            Hủy
          </Button>
          <Button type="submit" form="add-product-form" className="bg-emerald-600 hover:bg-emerald-500 text-white">
            <Save className="w-4 h-4 mr-2" />
            Lưu sản phẩm
          </Button>
        </div>
      </div>
    </>
  );
}
