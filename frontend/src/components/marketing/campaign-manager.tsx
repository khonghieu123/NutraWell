'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  fetchCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  fetchAdminProducts,
  type Campaign,
  type CampaignRequest,
  type AdminProduct,
} from '@/lib/admin-api';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Save,
  Loader2,
  Calendar,
  Percent,
  Package,
  Tag,
  Clock,
  Eye,
  ChevronDown,
  AlertTriangle,
  Megaphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, staggerContainer } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CampaignManagerProps {
  onSaved?: (message?: string) => void;
  onError?: (message?: string) => void;
}

type FormMode = 'create' | 'edit';

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Đang hoạt động', color: 'bg-emerald-500' },
  { value: 'SCHEDULED', label: 'Đã lên lịch', color: 'bg-blue-500' },
  { value: 'ENDED', label: 'Đã kết thúc', color: 'bg-slate-500' },
  { value: 'PAUSED', label: 'Tạm dừng', color: 'bg-amber-500' },
];

const EMPTY_FORM: CampaignRequest = {
  title: '',
  description: '',
  productId: undefined,
  discount: 10,
  startDate: '',
  endDate: '',
  status: 'SCHEDULED',
  bannerColor: 'from-emerald-500 to-teal-500',
};

export function CampaignManager({ onSaved, onError }: CampaignManagerProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // Form state
  const [formVisible, setFormVisible] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CampaignRequest>(EMPTY_FORM);

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [campaignsData, productsData] = await Promise.all([
        fetchCampaigns({ keyword: searchKeyword || undefined, status: filterStatus || undefined }),
        fetchAdminProducts(),
      ]);
      setCampaigns(campaignsData);
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to load data:', err);
      onError?.('Không thể tải dữ liệu chiến dịch');
    } finally {
      setLoading(false);
    }
  }, [searchKeyword, filterStatus, onError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open create form
  const openCreateForm = () => {
    const now = new Date();
    const start = now.toISOString().slice(0, 16);
    const end = new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
    setFormData({ ...EMPTY_FORM, startDate: start, endDate: end });
    setFormMode('create');
    setEditingId(null);
    setFormVisible(true);
  };

  // Open edit form
  const openEditForm = (campaign: Campaign) => {
    setFormData({
      title: campaign.title,
      description: campaign.description || '',
      productId: campaign.productId ?? undefined,
      productName: campaign.productName || '',
      discount: campaign.discount ?? 10,
      originalPrice: campaign.originalPrice ?? undefined,
      salePrice: campaign.salePrice ?? undefined,
      startDate: campaign.startDate ? campaign.startDate.slice(0, 16) : '',
      endDate: campaign.endDate ? campaign.endDate.slice(0, 16) : '',
      status: campaign.status,
      bannerColor: campaign.bannerColor || 'from-emerald-500 to-teal-500',
      expiryReason: campaign.expiryReason,
    });
    setFormMode('edit');
    setEditingId(campaign.id);
    setFormVisible(true);
  };

  // Save form
  const handleSave = async () => {
    if (!formData.title?.trim()) {
      onError?.('Vui lòng nhập tiêu đề chiến dịch');
      return;
    }

    setSaving(true);
    try {
      const payload: CampaignRequest = {
        ...formData,
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
      };

      if (formMode === 'create') {
        await createCampaign(payload);
        onSaved?.('Tạo chiến dịch thành công!');
      } else if (editingId !== null) {
        await updateCampaign(editingId, payload);
        onSaved?.('Cập nhật chiến dịch thành công!');
      }

      setFormVisible(false);
      setFormData(EMPTY_FORM);
      await loadData();
    } catch (err) {
      console.error('Save error:', err);
      onError?.('Lưu chiến dịch thất bại');
    } finally {
      setSaving(false);
    }
  };

  // Delete campaign
  const handleDelete = async (id: number) => {
    try {
      await deleteCampaign(id);
      setDeleteConfirmId(null);
      onSaved?.('Xóa chiến dịch thành công!');
      await loadData();
    } catch (err) {
      console.error('Delete error:', err);
      onError?.('Xóa chiến dịch thất bại');
    }
  };

  // Get product name
  const getProductName = (productId?: number) => {
    if (!productId) return 'Chưa chọn';
    const product = products.find((p) => p.id === productId);
    return product?.name || `#${productId}`;
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    const opt = STATUS_OPTIONS.find((s) => s.value === status);
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/50 text-slate-200">
        <span className={cn('w-2 h-2 rounded-full', opt?.color || 'bg-slate-500')} />
        {opt?.label || status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card hoverable={false}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm kiếm chiến dịch..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 text-sm placeholder-slate-500"
              />
            </div>
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm cursor-pointer"
              >
                <option value="">Tất cả trạng thái</option>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={openCreateForm}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo Chiến Dịch
          </Button>
        </div>
      </Card>

      {/* Campaign Form (Slide-down) */}
      <AnimatePresence>
        {formVisible && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card hoverable={false} className="border-emerald-500/30">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">
                  {formMode === 'create' ? '🆕 Tạo Chiến Dịch Mới' : '✏️ Chỉnh Sửa Chiến Dịch'}
                </h3>
                <button
                  onClick={() => setFormVisible(false)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left column */}
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Tag className="w-4 h-4 inline mr-1.5" />
                      Tiêu đề chiến dịch *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="Vd: Flash Sale Cuối Tuần"
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      Mô tả
                    </label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Mô tả ngắn về chiến dịch..."
                      rows={3}
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm resize-none"
                    />
                  </div>

                  {/* Product */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Package className="w-4 h-4 inline mr-1.5" />
                      Sản phẩm liên kết
                    </label>
                    <select
                      value={formData.productId || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          productId: e.target.value ? Number(e.target.value) : undefined,
                        }))
                      }
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    >
                      <option value="">-- Chọn sản phẩm (tuỳ chọn) --</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.price.toLocaleString('vi-VN')}₫
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Trạng thái</label>
                    <div className="flex gap-2 flex-wrap">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setFormData((prev) => ({ ...prev, status: opt.value }))}
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all border',
                            formData.status === opt.value
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                              : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-white'
                          )}
                        >
                          <span className={cn('w-2 h-2 rounded-full', opt.color)} />
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right column */}
                <div className="space-y-4">
                  {/* Discount */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Percent className="w-4 h-4 inline mr-1.5" />
                      Phần trăm giảm giá
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="80"
                        value={formData.discount || 0}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, discount: Number(e.target.value) }))
                        }
                        className="flex-1 accent-emerald-500 h-2"
                      />
                      <span className="w-16 text-center font-bold text-emerald-400 text-lg tabular-nums">
                        {formData.discount || 0}%
                      </span>
                    </div>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Calendar className="w-4 h-4 inline mr-1.5" />
                      Ngày bắt đầu
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.startDate || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm [color-scheme:dark]"
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Clock className="w-4 h-4 inline mr-1.5" />
                      Ngày kết thúc
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.endDate || ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, endDate: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm [color-scheme:dark]"
                    />
                  </div>

                  {/* Price fields */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">
                        Giá gốc (₫)
                      </label>
                      <input
                        type="number"
                        value={formData.originalPrice || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            originalPrice: e.target.value ? Number(e.target.value) : undefined,
                          }))
                        }
                        placeholder="350000"
                        className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">
                        Giá sale (₫)
                      </label>
                      <input
                        type="number"
                        value={formData.salePrice || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            salePrice: e.target.value ? Number(e.target.value) : undefined,
                          }))
                        }
                        placeholder="199000"
                        className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-white/10">
                <Button variant="ghost" size="sm" onClick={() => setFormVisible(false)}>
                  Hủy
                </Button>
                <Button variant="primary" size="sm" onClick={handleSave} isLoading={saving} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {formMode === 'create' ? 'Tạo Chiến Dịch' : 'Lưu Thay Đổi'}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Campaign List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span className="ml-3 text-slate-400">Đang tải...</span>
        </div>
      ) : campaigns.length === 0 ? (
        <Card hoverable={false}>
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Megaphone className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium mb-2">Chưa có chiến dịch nào</p>
            <p className="text-sm text-slate-500 mb-6">Hãy tạo chiến dịch marketing đầu tiên của bạn</p>
            <Button variant="primary" size="sm" onClick={openCreateForm}>
              <Plus className="w-4 h-4 mr-2" />
              Tạo Chiến Dịch Đầu Tiên
            </Button>
          </div>
        </Card>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-3"
        >
          {campaigns.map((campaign) => (
            <motion.div key={campaign.id} variants={fadeInUp}>
              <Card
                hoverable
                className="group cursor-default"
              >
                <div className="flex items-start gap-4">
                  {/* Color indicator */}
                  <div
                    className={cn(
                      'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0',
                      campaign.bannerColor || 'from-emerald-500 to-teal-500'
                    )}
                  >
                    <Megaphone className="w-6 h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-semibold text-white text-base">{campaign.title}</h4>
                        {campaign.description && (
                          <p className="text-sm text-slate-400 mt-0.5 line-clamp-1">{campaign.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {getStatusBadge(campaign.status)}
                      </div>
                    </div>

                    {/* Info Row */}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-400">
                      {campaign.discount != null && campaign.discount > 0 && (
                        <span className="flex items-center gap-1 text-emerald-400 font-medium">
                          <Percent className="w-3.5 h-3.5" />
                          Giảm {campaign.discount}%
                        </span>
                      )}
                      {campaign.productId && (
                        <span className="flex items-center gap-1">
                          <Package className="w-3.5 h-3.5" />
                          {getProductName(campaign.productId)}
                        </span>
                      )}
                      {campaign.startDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(campaign.startDate).toLocaleDateString('vi-VN')}
                          {campaign.endDate && (
                            <> → {new Date(campaign.endDate).toLocaleDateString('vi-VN')}</>
                          )}
                        </span>
                      )}
                      {(campaign.impressions > 0 || campaign.conversions > 0) && (
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {campaign.impressions} views · {campaign.conversions} conversions
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={() => openEditForm(campaign)}
                      className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(campaign.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Delete confirmation */}
                <AnimatePresence>
                  {deleteConfirmId === campaign.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-amber-400 text-sm">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Bạn có chắc muốn xóa chiến dịch này?</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirmId(null)}
                          >
                            Hủy
                          </Button>
                          <button
                            onClick={() => handleDelete(campaign.id)}
                            className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                          >
                            Xác nhận xóa
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
