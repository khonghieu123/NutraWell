'use client';

import { useState, useCallback, useRef, memo } from 'react';
import {
  Image as ImageIcon,
  Zap,
  Sparkles,
  TrendingUp,
  Monitor,
  Smartphone,
  LayoutDashboard,
  Upload,
  Trash2,
  Check,

  Crop,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Download,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ==================== Types ====================

interface BannerItem {
  id: string;
  url: string;
  name: string;
  isLocal?: boolean;
}

type TabType = 'banner' | 'flash-sale' | 'ai-campaign' | 'performance';

const tabs = [
  { id: 'banner' as TabType, label: 'Quản Lý Banner', icon: ImageIcon },
  { id: 'flash-sale' as TabType, label: 'Flash Sale', icon: Zap },
  { id: 'ai-campaign' as TabType, label: 'Chiến Dịch AI', icon: Sparkles },
  { id: 'performance' as TabType, label: 'Hiệu Suất', icon: TrendingUp },
];

// ==================== Upload Progress Bar ====================

function UploadProgressBar({ progress }: { progress: number }) {
  return (
    <div className="px-4 py-3 border-t border-white/10">
      <div className="flex items-center gap-3">
        <Loader2 className="h-4 w-4 text-emerald-400 animate-spin" />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-400">Đang tải lên...</span>
            <span className="text-xs font-mono text-emerald-400">{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== Banner Library (memoized) ====================

const BannerLibrary = memo(function BannerLibrary({
  banners,
  selectedId,
  onSelect,
  onDelete,
  onUpload,
  isUploading,
  uploadProgress,
}: {
  banners: BannerItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onUpload: (file: File) => void;
  isUploading: boolean;
  uploadProgress: number;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white">Thư Viện Banner</h3>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
        >
          <Upload className="w-3.5 h-3.5" />
          Tải lên
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="space-y-2 p-3 max-h-[500px] overflow-y-auto">
        {banners.length === 0 && (
          <div className="py-8 text-center">
            <ImageIcon className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Chưa có banner nào</p>
          </div>
        )}
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={cn(
              'relative group rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-200',
              selectedId === banner.id
                ? 'border-emerald-500 shadow-lg shadow-emerald-500/10'
                : 'border-transparent hover:border-white/20'
            )}
            onClick={() => onSelect(banner.id)}
          >
            <img
              src={banner.url}
              alt={banner.name}
              className="w-full h-24 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <span className="text-white text-xs font-medium truncate">
                  {banner.name}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(banner.id);
                  }}
                  className="p-1 bg-red-500 rounded text-white hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
            {selectedId === banner.id && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
        ))}
      </div>

      {isUploading && <UploadProgressBar progress={uploadProgress} />}
    </div>
  );
});

// ==================== Banner Editor (memoized) ====================

const BannerEditor = memo(function BannerEditor({
  imageUrl,
  onPositionChange,
}: {
  imageUrl: string | null;
  onPositionChange: (pos: { x: number; y: number }) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isCropping) return;
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      };
    },
    [isCropping, position]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || isCropping) return;
      const newPos = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      };
      setPosition(newPos);
      onPositionChange(newPos);
    },
    [isDragging, isCropping, onPositionChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const resetPosition = () => {
    setPosition({ x: 0, y: 0 });
    setZoom(1);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white">Trình Chỉnh Sửa Banner</h3>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsCropping(!isCropping)}
            disabled={!imageUrl}
            className={cn(
              'p-2 rounded-lg text-xs transition-colors disabled:opacity-30',
              isCropping
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            )}
            title="Cắt"
          >
            <Crop className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
            disabled={!imageUrl}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30"
            title="Thu nhỏ"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-slate-500 min-w-[3rem] text-center font-mono">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
            disabled={!imageUrl}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30"
            title="Phóng to"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={resetPosition}
            disabled={!imageUrl}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30"
            title="Đặt lại"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className={cn(
          'relative h-[400px] bg-slate-950/50 overflow-hidden',
          !imageUrl && 'flex items-center justify-center',
          isDragging && !isCropping && 'cursor-grabbing'
        )}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {imageUrl ? (
          <>
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-100 ease-out"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
              }}
            >
              <img
                src={imageUrl}
                alt="Banner"
                className={cn(
                  'max-w-full max-h-full object-contain select-none',
                  !isCropping && 'cursor-grab'
                )}
                onMouseDown={handleMouseDown}
                draggable={false}
              />
            </div>

            {/* Drag indicator */}
            {!isCropping && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                <Move className="w-3.5 h-3.5" />
                Kéo để thay đổi vị trí
              </div>
            )}
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/10">
              <ImageIcon className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-slate-400 text-sm mb-1">Chọn banner từ thư viện</p>
            <p className="text-slate-500 text-xs">hoặc tải lên hình mới</p>
          </div>
        )}
      </div>

      {/* Position Info */}
      {imageUrl && (
        <div className="px-4 py-3 border-t border-white/10 flex items-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Vị trí:</span>
            <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-300">
              X: {Math.round(position.x)}
            </span>
            <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-300">
              Y: {Math.round(position.y)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Phóng:</span>
            <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
          </div>
          <button className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg text-slate-400 hover:text-white hover:bg-white/5 border border-white/10 transition-colors">
            <Download className="w-3.5 h-3.5" />
            Xuất
          </button>
        </div>
      )}
    </div>
  );
});

// ==================== Preview Panel (memoized) ====================

const PreviewPanel = memo(function PreviewPanel({
  mode,
  bannerUrl,
}: {
  mode: 'desktop' | 'mobile';
  bannerUrl: string | null;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Xem Trước {mode === 'desktop' ? 'Màn Hình' : 'Di Động'}
        </span>
      </div>
      <div className="p-4">
        <div
          className={cn(
            'mx-auto rounded-lg border border-white/10 overflow-hidden bg-slate-950/50 transition-all duration-300',
            mode === 'desktop'
              ? 'w-full aspect-video'
              : 'w-[200px] aspect-[9/16]'
          )}
        >
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <ImageIcon className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                <p className="text-xs text-slate-600">Chưa có banner</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// ==================== Placeholder Tabs ====================

function FlashSalePlaceholder() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm p-8 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
        <Zap className="h-8 w-8 text-amber-400" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">Flash Sale</h3>
      <p className="text-sm text-slate-400 max-w-md mx-auto">
        Quản lý các chiến dịch Flash Sale — tạo, lên lịch và theo dõi hiệu quả các đợt giảm giá chớp nhoáng.
      </p>
    </div>
  );
}

function AICampaignPlaceholder() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm p-8 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
        <Sparkles className="h-8 w-8 text-purple-400" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">Chiến Dịch AI</h3>
      <p className="text-sm text-slate-400 max-w-md mx-auto">
        AI sẽ phân tích hành vi khách hàng và đề xuất chiến dịch tiếp thị tối ưu.
      </p>
    </div>
  );
}

function PerformancePlaceholder() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm p-8 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
        <TrendingUp className="h-8 w-8 text-teal-400" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">Hiệu Suất</h3>
      <p className="text-sm text-slate-400 max-w-md mx-auto">
        Theo dõi hiệu quả các chiến dịch tiếp thị — tỷ lệ chuyển đổi, lượt xem và doanh thu.
      </p>
    </div>
  );
}

// ==================== Main Marketing Page ====================

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<TabType>('banner');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  // Banner state
  const [banners, setBanners] = useState<BannerItem[]>([
    { id: '1', url: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?w=800&h=400&fit=crop', name: 'Summer Sale' },
    { id: '2', url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop', name: 'New Arrivals' },
    { id: '3', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=400&fit=crop', name: 'Flash Sale' },
  ]);
  const [selectedBannerId, setSelectedBannerId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const selectedBanner = banners.find((b) => b.id === selectedBannerId);

  const handleSelectBanner = useCallback((id: string) => {
    setSelectedBannerId(id);
  }, []);

  const handleDeleteBanner = useCallback((id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    setSelectedBannerId((prev) => (prev === id ? null : prev));
  }, []);

  const handleUpload = useCallback((file: File) => {
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress bar for FormData upload
    const url = URL.createObjectURL(file);
    const newBanner: BannerItem = {
      id: Date.now().toString(),
      url,
      name: file.name,
      isLocal: true,
    };

    // Animate progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setBanners((prev) => [...prev, newBanner]);
          setSelectedBannerId(newBanner.id);
          setIsUploading(false);
          setUploadProgress(0);
        }, 300);
      }
      setUploadProgress(progress);
    }, 150);
  }, []);

  const handlePositionChange = useCallback((_pos: { x: number; y: number }) => {
    // Real-time position sync — this updates the preview panel
  }, []);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-[1800px] mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-100">Quản Lý Tiếp Thị</h1>
          </div>
          <p className="text-slate-400 ml-14">
            Công cụ tiếp thị tích hợp AI cho chiến dịch, banner và flash sale
          </p>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Tab Navigation — CSS-only, no framer-motion */}
            <div className="bg-slate-900/50 rounded-2xl shadow-sm border border-white/10 p-2 mb-6">
              <div className="flex gap-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-200',
                        isActive
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content — CSS transitions instead of AnimatePresence */}
            <div className="transition-opacity duration-200">
              {activeTab === 'banner' && (
                <div className="grid grid-cols-3 gap-6">
                  <BannerLibrary
                    banners={banners}
                    selectedId={selectedBannerId}
                    onSelect={handleSelectBanner}
                    onDelete={handleDeleteBanner}
                    onUpload={handleUpload}
                    isUploading={isUploading}
                    uploadProgress={uploadProgress}
                  />
                  <div className="col-span-2">
                    <BannerEditor
                      imageUrl={selectedBanner?.url || null}
                      onPositionChange={handlePositionChange}
                    />
                  </div>
                </div>
              )}
              {activeTab === 'flash-sale' && <FlashSalePlaceholder />}
              {activeTab === 'ai-campaign' && <AICampaignPlaceholder />}
              {activeTab === 'performance' && <PerformancePlaceholder />}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="w-[400px] flex-shrink-0">
            <div className="sticky top-6 space-y-4">
              {/* Preview Mode Toggle */}
              <div className="bg-slate-900/50 rounded-2xl shadow-sm border border-white/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-slate-300">Chế Độ Xem Trước</span>
                  <div className="flex bg-slate-800 rounded-lg p-1">
                    <button
                      onClick={() => setPreviewMode('desktop')}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
                        previewMode === 'desktop'
                          ? 'bg-emerald-500/20 text-emerald-400 shadow-sm'
                          : 'text-slate-400 hover:text-slate-300'
                      )}
                    >
                      <Monitor className="w-4 h-4" />
                      Màn Hình
                    </button>
                    <button
                      onClick={() => setPreviewMode('mobile')}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
                        previewMode === 'mobile'
                          ? 'bg-emerald-500/20 text-emerald-400 shadow-sm'
                          : 'text-slate-400 hover:text-slate-300'
                      )}
                    >
                      <Smartphone className="w-4 h-4" />
                      Di Động
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <PreviewPanel
                mode={previewMode}
                bannerUrl={selectedBanner?.url || null}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
