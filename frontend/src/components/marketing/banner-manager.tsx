'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  fetchCampaigns,
  updateCampaign,
  createCampaign,
  deleteCampaign,
  type Campaign,
} from '@/lib/admin-api';
import {
  Upload,
  ImageIcon,
  Save,
  Loader2,
  Link2,
  Eye,
  Plus,
  X,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, staggerContainer } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BannerManagerProps {
  onSaved?: (message?: string) => void;
  onError?: (message?: string) => void;
}

interface BannerItem {
  id: string;
  campaignId?: number;
  name: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  order: number;
}

const GRADIENT_OPTIONS = [
  'from-emerald-500 to-teal-500',
  'from-blue-500 to-indigo-500',
  'from-purple-500 to-violet-500',
  'from-rose-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-cyan-500 to-blue-500',
];

export function BannerManager({ onSaved, onError }: BannerManagerProps) {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [_selectedBanner, _setSelectedBanner] = useState<BannerItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load banners from campaigns
  const loadBanners = useCallback(async () => {
    setLoading(true);
    try {
      const campaigns: Campaign[] = await fetchCampaigns();
      const mapped: BannerItem[] = campaigns
        .filter((c) => c.bannerColor || c.status === 'ACTIVE')
        .map((c, i) => ({
          id: c.id.toString(),
          campaignId: c.id,
          name: c.title,
          imageUrl: c.bannerColor || '',
          linkUrl: '',
          isActive: c.status === 'ACTIVE',
          order: i,
        }));
      setBanners(mapped);
    } catch (err) {
      console.error('Failed to load banners:', err);
      onError?.('Không thể tải danh sách banner');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  // Add new banner (local)
  const addNewBanner = () => {
    const newBanner: BannerItem = {
      id: `new-${Date.now()}`,
      name: '',
      imageUrl: '',
      linkUrl: '',
      isActive: true,
      order: banners.length,
    };
    setEditingBanner(newBanner);
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingBanner) {
      const url = URL.createObjectURL(file);
      setEditingBanner({ ...editingBanner, imageUrl: url, name: editingBanner.name || file.name });
    }
  };

  // Save banner to campaign
  const handleSaveBanner = async () => {
    if (!editingBanner) return;

    if (!editingBanner.name?.trim()) {
      onError?.('Vui lòng nhập tên banner');
      return;
    }

    setSaving(true);
    try {
      if (editingBanner.campaignId) {
        // Update existing campaign
        await updateCampaign(editingBanner.campaignId, {
          title: editingBanner.name,
          bannerColor: editingBanner.imageUrl || undefined,
          status: editingBanner.isActive ? 'ACTIVE' : 'SCHEDULED',
        });
        onSaved?.(`Đã cập nhật banner "${editingBanner.name}"`);
      } else {
        // Create new campaign in the database
        await createCampaign({
          title: editingBanner.name,
          bannerColor: editingBanner.imageUrl || 'from-emerald-500 to-teal-500',
          status: editingBanner.isActive ? 'ACTIVE' : 'SCHEDULED',
          description: 'Chiến dịch banner quảng cáo trang chủ',
          startDate: new Date().toISOString().split('T')[0] + 'T00:00:00',
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59',
        });
        onSaved?.(`Đã thêm thành công banner "${editingBanner.name}" vào hệ thống`);
      }

      setEditingBanner(null);
      await loadBanners();
    } catch (err) {
      console.error('Save error:', err);
      onError?.('Lưu banner thất bại');
    } finally {
      setSaving(false);
    }
  };

  // Toggle active
  const toggleActive = async (banner: BannerItem) => {
    if (!banner.campaignId) return;

    try {
      const newStatus = banner.isActive ? 'PAUSED' : 'ACTIVE';
      await updateCampaign(banner.campaignId, { status: newStatus });
      onSaved?.(`Banner "${banner.name}" đã ${newStatus === 'ACTIVE' ? 'bật' : 'tắt'}`);
      await loadBanners();
    } catch (err) {
      onError?.('Không thể cập nhật trạng thái');
    }
  };

  // Delete banner
  const handleDeleteBanner = async (banner: BannerItem) => {
    if (!banner.campaignId) return;
    if (!confirm(`Bạn có chắc chắn muốn xóa banner "${banner.name}" không?`)) return;

    try {
      await deleteCampaign(banner.campaignId);
      onSaved?.(`Đã xóa banner "${banner.name}" thành công`);
      await loadBanners();
    } catch (err) {
      onError?.('Không thể xóa banner');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Quản Lý Banner</h3>
            <p className="text-sm text-slate-400">
              Quản lý banner hiển thị trên trang chủ — mỗi banner liên kết với một chiến dịch
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={addNewBanner}>
            <Plus className="w-4 h-4 mr-2" />
            Thêm Banner
          </Button>
        </div>
      </Card>

      {/* Edit Form */}
      <AnimatePresence>
        {editingBanner && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card hoverable={false} className="border-emerald-500/30">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white">
                  {editingBanner.campaignId ? '✏️ Chỉnh Sửa Banner' : '🆕 Thêm Banner Mới'}
                </h3>
                <button
                  onClick={() => setEditingBanner(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left - Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Tên banner *</label>
                    <input
                      type="text"
                      value={editingBanner.name}
                      onChange={(e) =>
                        setEditingBanner((prev) => (prev ? { ...prev, name: e.target.value } : null))
                      }
                      placeholder="Vd: Banner Khuyến Mãi Tháng 5"
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      <Link2 className="w-4 h-4 inline mr-1.5" />
                      URL hình ảnh
                    </label>
                    <input
                      type="text"
                      value={editingBanner.imageUrl}
                      onChange={(e) =>
                        setEditingBanner((prev) => (prev ? { ...prev, imageUrl: e.target.value } : null))
                      }
                      placeholder="https://example.com/banner.jpg"
                      className="w-full px-4 py-2.5 bg-slate-800/50 text-white border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                      Hoặc tải ảnh lên
                    </label>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-white/10 rounded-xl text-slate-400 hover:border-emerald-500/30 hover:text-emerald-400 transition-colors"
                    >
                      <Upload className="w-5 h-5" />
                      <span className="text-sm">Chọn file ảnh</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Màu gradient</label>
                    <div className="flex gap-2 flex-wrap">
                      {GRADIENT_OPTIONS.map((gradient) => (
                        <button
                          key={gradient}
                          onClick={() =>
                            setEditingBanner((prev) =>
                              prev ? { ...prev, imageUrl: gradient } : null
                            )
                          }
                          className={cn(
                            'w-10 h-10 rounded-lg bg-gradient-to-br border-2 transition-all',
                            gradient,
                            editingBanner.imageUrl === gradient
                              ? 'border-white scale-110'
                              : 'border-transparent hover:scale-105'
                          )}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-sm font-medium text-slate-300">Hiển thị</label>
                    <button
                      onClick={() =>
                        setEditingBanner((prev) =>
                          prev ? { ...prev, isActive: !prev.isActive } : null
                        )
                      }
                      className={cn(
                        'relative w-12 h-6 rounded-full transition-colors',
                        editingBanner.isActive ? 'bg-emerald-500' : 'bg-slate-600'
                      )}
                    >
                      <div
                        className={cn(
                          'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                          editingBanner.isActive ? 'translate-x-6' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                    <span className="text-sm text-slate-400">
                      {editingBanner.isActive ? 'Đang bật' : 'Đã tắt'}
                    </span>
                  </div>
                </div>

                {/* Right - Preview */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Xem trước</label>
                  <div className="relative h-[220px] bg-slate-800/50 border border-white/10 rounded-xl overflow-hidden">
                    {editingBanner.imageUrl ? (
                      editingBanner.imageUrl.startsWith('from-') ? (
                        <div
                          className={cn(
                            'w-full h-full bg-gradient-to-br flex items-center justify-center',
                            editingBanner.imageUrl
                          )}
                        >
                          <div className="text-center text-white">
                            <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-60" />
                            <p className="text-lg font-bold">{editingBanner.name || 'Banner'}</p>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={editingBanner.imageUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-500">
                        <div className="text-center">
                          <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">Chưa có ảnh</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-white/10">
                <Button variant="ghost" size="sm" onClick={() => setEditingBanner(null)}>
                  Hủy
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveBanner}
                  isLoading={saving}
                  disabled={saving}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Lưu Banner
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Banner List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span className="ml-3 text-slate-400">Đang tải...</span>
        </div>
      ) : banners.length === 0 ? (
        <Card hoverable={false}>
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <ImageIcon className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium mb-2">Chưa có banner nào</p>
            <p className="text-sm text-slate-500 mb-6">Tạo chiến dịch trước, sau đó thêm banner</p>
            <Button variant="primary" size="sm" onClick={addNewBanner}>
              <Plus className="w-4 h-4 mr-2" />
              Thêm Banner
            </Button>
          </div>
        </Card>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {banners.map((banner) => (
            <motion.div key={banner.id} variants={fadeInUp}>
              <Card hoverable className="group">
                {/* Banner Preview */}
                <div className="relative h-36 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-card">
                  {banner.imageUrl && banner.imageUrl.startsWith('from-') ? (
                    <div
                      className={cn(
                        'w-full h-full bg-gradient-to-br flex items-center justify-center',
                        banner.imageUrl
                      )}
                    >
                      <span className="text-white font-bold text-lg">{banner.name}</span>
                    </div>
                  ) : banner.imageUrl ? (
                    <img
                      src={banner.imageUrl}
                      alt={banner.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                      <ImageIcon className="w-10 h-10 text-slate-600" />
                    </div>
                  )}

                  {/* Status badge */}
                  <div
                    className={cn(
                      'absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm',
                      banner.isActive
                        ? 'bg-emerald-500/80 text-white'
                        : 'bg-slate-800/80 text-slate-400'
                    )}
                  >
                    {banner.isActive ? 'Đang hiển thị' : 'Đã ẩn'}
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-white truncate">{banner.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Campaign #{banner.campaignId || 'N/A'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleActive(banner)}
                      className={cn(
                        'p-1.5 rounded-lg transition-colors',
                        banner.isActive
                          ? 'text-emerald-400 hover:bg-emerald-500/10'
                          : 'text-slate-400 hover:bg-slate-800'
                      )}
                      title={banner.isActive ? 'Tắt hiển thị' : 'Bật hiển thị'}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        setEditingBanner({
                          ...banner,
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Chỉnh sửa"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBanner(banner)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {previewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8"
            onClick={() => setPreviewUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={previewUrl} alt="Preview" className="w-full rounded-2xl" />
              <button
                onClick={() => setPreviewUrl(null)}
                className="absolute top-4 right-4 p-2 bg-white/10 backdrop-blur rounded-full text-white hover:bg-white/20"
              >
                <X className="w-6 h-6" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
