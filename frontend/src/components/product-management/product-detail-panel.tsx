'use client';

import * as React from 'react';
import {
  Edit2,
  Save,
  X,
  Package,
  DollarSign,
  Calendar,
  BarChart3,
  ImageIcon,
} from 'lucide-react';
import { cn, formatVND } from '@/lib/utils';
import { ProductManagement } from '@/types/product-management';
import { useProductManagementStore } from '@/store/product-management-store';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface ProductDetailPanelProps {
  product: ProductManagement;
  isExpanded: boolean;
  onToggle: () => void;
}

function getStockColor(stock: number): string {
  if (stock === 0) return 'text-red-400';
  if (stock < 20) return 'text-amber-600';
  return 'text-emerald-400';
}

export function ProductDetailPanel({ product, isExpanded }: ProductDetailPanelProps) {
  const { editingProduct, setEditingProduct, updateProduct } =
    useProductManagementStore();
  const { addToast } = useToast();

  const isEditing = editingProduct === product.id;
  const [editForm, setEditForm] = React.useState({
    name: product.name,
    description: product.description,
    price: product.price,
  });

  const handleStartEdit = () => {
    setEditingProduct(product.id);
    setEditForm({
      name: product.name,
      description: product.description,
      price: product.price,
    });
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
  };

  const handleSave = () => {
    updateProduct(product.id, editForm);
    setEditingProduct(null);
    addToast({
      type: 'success',
      title: 'Đã cập nhật',
      description: `${editForm.name} đã được cập nhật thành công.`,
    });
  };

  if (!isExpanded) return null;

  return (
    <div
      className="border-t border-white/5 overflow-hidden animate-[slideDown_0.3s_ease-in-out]"
    >
      <div className="p-6 bg-slate-800/30">
        <div className="flex gap-6">
          {/* Left: Image */}
          <div className="flex-shrink-0 w-64">
            {product.thumbnailUrl ? (
              <img
                src={product.thumbnailUrl}
                alt={product.name}
                className="w-full h-48 object-cover rounded-lg shadow-sm hover:scale-[1.02] transition-transform"
              />
            ) : (
              <div className="w-full h-48 rounded-lg shadow-sm bg-white/5 flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-slate-300" />
              </div>
            )}

            {/* AI Score */}
            <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-teal-500" />
                <span className="text-sm font-medium text-slate-300">AI Score</span>
              </div>
              <p className={cn(
                'text-2xl font-bold',
                product.aiScore >= 80 ? 'text-emerald-400' : product.aiScore >= 50 ? 'text-amber-600' : 'text-red-400'
              )}>
                {product.aiScore.toFixed(0)}
              </p>
            </div>
          </div>

          {/* Right: Details */}
          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full text-lg font-semibold text-white px-3 py-2 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                ) : (
                  <h3 className="text-lg font-semibold text-white">{product.name}</h3>
                )}
                <p className="text-sm text-slate-400 mt-1">
                  ID: {product.id} | Danh mục: {product.categoryName}
                </p>
              </div>

              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                      <X className="w-4 h-4 mr-1" />
                      Hủy
                    </Button>
                    <Button size="sm" onClick={handleSave}>
                      <Save className="w-4 h-4 mr-1" />
                      Lưu
                    </Button>
                  </>
                ) : (
                  <Button variant="ghost" size="sm" onClick={handleStartEdit}>
                    <Edit2 className="w-4 h-4 mr-1" />
                    Sửa
                  </Button>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Mô tả</label>
              {isEditing ? (
                <textarea
                  value={editForm.description || ''}
                  onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              ) : (
                <div
                  className="text-sm text-slate-400 max-h-32 overflow-y-auto"
                  dangerouslySetInnerHTML={{ __html: product.description || '<span class="italic opacity-50">Không có mô tả</span>' }}
                />
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-slate-900/50 rounded-lg border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xs">Giá</span>
                </div>
                {isEditing ? (
                  <input
                    type="number"
                    value={editForm.price || 0}
                    onChange={(e) => setEditForm((p) => ({ ...p, price: Number(e.target.value) }))}
                    className="w-full text-lg font-semibold px-2 py-1 border border-white/10 rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                ) : (
                  <p className="text-lg font-semibold text-white">{formatVND(product.price)}</p>
                )}
              </div>

              <div className="p-3 bg-slate-900/50 rounded-lg border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Package className="w-4 h-4" />
                  <span className="text-xs">Kho</span>
                </div>
                <p className={cn('text-lg font-semibold', getStockColor(product.stock))}>
                  {product.stock}
                </p>
              </div>

              <div className="p-3 bg-slate-900/50 rounded-lg border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">Ngày tạo</span>
                </div>
                <p className="text-sm font-semibold text-white">
                  {product.createdAt ? new Date(product.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                </p>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-white/10">
              <span>Slug: {product.slug}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
