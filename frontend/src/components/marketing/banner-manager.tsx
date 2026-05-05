'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Crop,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Check,
  X,
  ImageIcon,
  Trash2,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BannerManagerProps {
  onUpdate: (bannerUrl: string, position: { x: number; y: number }) => void;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MOCK_BANNERS = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?w=800&h=400&fit=crop',
    name: 'Summer Sale Banner',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop',
    name: 'New Arrivals',
  },
  {
    id: '3',
    url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=400&fit=crop',
    name: 'Flash Sale',
  },
];

export function BannerManager({ onUpdate }: BannerManagerProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 25, width: 300, height: 150 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [banners, setBanners] = useState(MOCK_BANNERS);

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedImage) {
      onUpdate(selectedImage, position);
    }
  }, [selectedImage, position, onUpdate]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedImage(url);
      setBanners(prev => [...prev, { id: Date.now().toString(), url, name: file.name }]);
    }
  };

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      if (!isCropping) {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
      }
    },
    [isCropping, position]
  );

  const handleDragMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging && !isCropping) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;
        setPosition({ x: newX, y: newY });
      }
    },
    [isDragging, isCropping, dragStart]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCropMove = useCallback(
    (e: React.MouseEvent) => {
      if (isCropping && isDragging) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const x = Math.max(0, Math.min(e.clientX - rect.left - cropArea.width / 2, rect.width - cropArea.width));
          const y = Math.max(0, Math.min(e.clientY - rect.top - cropArea.height / 2, rect.height - cropArea.height));
          setCropArea(prev => ({ ...prev, x, y }));
        }
      }
    },
    [isCropping, isDragging, cropArea.width, cropArea.height]
  );

  const handleCropResize = (corner: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startCrop = { ...cropArea };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      const newCrop = { ...startCrop };

      if (corner.includes('e')) {
        newCrop.width = Math.max(100, startCrop.width + deltaX);
      }
      if (corner.includes('w')) {
        newCrop.x = startCrop.x + deltaX;
        newCrop.width = Math.max(100, startCrop.width - deltaX);
      }
      if (corner.includes('s')) {
        newCrop.height = Math.max(50, startCrop.height + deltaY);
      }
      if (corner.includes('n')) {
        newCrop.y = startCrop.y + deltaY;
        newCrop.height = Math.max(50, startCrop.height - deltaY);
      }

      setCropArea(newCrop);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const applyCrop = () => {
    setIsCropping(false);
  };

  const resetPosition = () => {
    setPosition({ x: 0, y: 0 });
    setZoom(1);
  };

  const deleteBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
    if (selectedImage === banners.find(b => b.id === id)?.url) {
      setSelectedImage(null);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Banner Library */}
      <Card className="col-span-1" hoverable={false}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Banner Library</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {banners.map((banner) => (
            <motion.div
              key={banner.id}
              variants={fadeInUp}
              className={cn(
                'relative group rounded-xl overflow-hidden cursor-pointer border-2 transition-all',
                selectedImage === banner.url
                  ? 'border-emerald-500 shadow-lg shadow-emerald-100'
                  : 'border-transparent hover:border-slate-200'
              )}
              onClick={() => setSelectedImage(banner.url)}
            >
              <img
                src={banner.url}
                alt={banner.name}
                className="w-full h-24 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                  <span className="text-white text-sm font-medium truncate">
                    {banner.name}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteBanner(banner.id);
                    }}
                    className="p-1.5 bg-red-500 rounded-lg text-white hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {selectedImage === banner.url && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center"
                >
                  <Check className="w-4 h-4 text-white" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Editor */}
      <Card className="col-span-2" hoverable={false}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Banner Editor</h3>
          <div className="flex items-center gap-2">
            <Button
              variant={isCropping ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setIsCropping(!isCropping)}
              disabled={!selectedImage}
            >
              <Crop className="w-4 h-4 mr-2" />
              Crop
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
              disabled={!selectedImage}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm text-slate-500 min-w-[3rem] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setZoom(z => Math.min(2, z + 0.1))}
              disabled={!selectedImage}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetPosition}
              disabled={!selectedImage}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Editor Canvas */}
        <div
          ref={containerRef}
          className={cn(
            'relative h-[400px] bg-slate-100 rounded-xl overflow-hidden',
            !selectedImage && 'flex items-center justify-center',
            isDragging && !isCropping && 'cursor-grabbing'
          )}
          onMouseMove={isCropping ? handleCropMove : handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
        >
          {selectedImage ? (
            <>
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                }}
                animate={{
                  x: position.x,
                  y: position.y,
                  scale: zoom,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <img
                  src={selectedImage}
                  alt="Banner"
                  className={cn(
                    'max-w-full max-h-full object-contain select-none',
                    !isCropping && 'cursor-grab'
                  )}
                  onMouseDown={handleDragStart}
                  draggable={false}
                />
              </motion.div>

              {/* Crop Overlay */}
              <AnimatePresence>
                {isCropping && (
                  <>
                    {/* Dark overlay */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-black/50 pointer-events-none"
                      style={{
                        clipPath: `polygon(
                          0 0, 100% 0, 100% 100%, 0 100%, 0 0,
                          ${cropArea.x}px ${cropArea.y}px,
                          ${cropArea.x}px ${cropArea.y + cropArea.height}px,
                          ${cropArea.x + cropArea.width}px ${cropArea.y + cropArea.height}px,
                          ${cropArea.x + cropArea.width}px ${cropArea.y}px,
                          ${cropArea.x}px ${cropArea.y}px
                        )`,
                      }}
                    />

                    {/* Crop box */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="absolute border-2 border-white shadow-lg cursor-move"
                      style={{
                        left: cropArea.x,
                        top: cropArea.y,
                        width: cropArea.width,
                        height: cropArea.height,
                      }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        setIsDragging(true);
                      }}
                    >
                      {/* Grid lines */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/50" />
                        <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/50" />
                        <div className="absolute top-1/3 left-0 right-0 h-px bg-white/50" />
                        <div className="absolute top-2/3 left-0 right-0 h-px bg-white/50" />
                      </div>

                      {/* Resize handles */}
                      {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((corner) => (
                        <div
                          key={corner}
                          className={cn(
                            'absolute w-3 h-3 bg-white border border-slate-300 rounded-sm shadow',
                            corner === 'nw' && '-top-1.5 -left-1.5 cursor-nw-resize',
                            corner === 'n' && '-top-1.5 left-1/2 -translate-x-1/2 cursor-n-resize',
                            corner === 'ne' && '-top-1.5 -right-1.5 cursor-ne-resize',
                            corner === 'e' && 'top-1/2 -right-1.5 -translate-y-1/2 cursor-e-resize',
                            corner === 'se' && '-bottom-1.5 -right-1.5 cursor-se-resize',
                            corner === 's' && '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-s-resize',
                            corner === 'sw' && '-bottom-1.5 -left-1.5 cursor-sw-resize',
                            corner === 'w' && 'top-1/2 -left-1.5 -translate-y-1/2 cursor-w-resize'
                          )}
                          onMouseDown={(e) => handleCropResize(corner, e)}
                        />
                      ))}

                      {/* Dimensions label */}
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                        {Math.round(cropArea.width)} x {Math.round(cropArea.height)}
                      </div>
                    </motion.div>

                    {/* Crop actions */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2"
                    >
                      <Button variant="primary" size="sm" onClick={applyCrop}>
                        <Check className="w-4 h-4 mr-1" />
                        Apply
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsCropping(false)}
                      >
                        <X className="w-4 h-4 mr-1" />
                        Cancel
                      </Button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>

              {/* Drag indicator */}
              {!isCropping && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 text-white text-sm px-3 py-1.5 rounded-full">
                  <Move className="w-4 h-4" />
                  Drag to reposition
                </div>
              )}
            </>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 mb-2">Select a banner from the library</p>
              <p className="text-slate-400 text-sm">or upload a new one</p>
            </div>
          )}
        </div>

        {/* Position Info */}
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-center gap-6 text-sm text-slate-500"
          >
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Position:</span>
              <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">
                X: {Math.round(position.x)}
              </span>
              <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">
                Y: {Math.round(position.y)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Zoom:</span>
              <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">
                {Math.round(zoom * 100)}%
              </span>
            </div>
            <Button variant="ghost" size="sm" className="ml-auto">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </motion.div>
        )}
      </Card>
    </div>
  );
}
