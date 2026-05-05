'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (imageUrl: string) => void;
  className?: string;
}

export function ImageUpload({ currentImage, onImageChange, className }: ImageUploadProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(currentImage || null);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadComplete, setUploadComplete] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const simulateUpload = React.useCallback((file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    setUploadComplete(false);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadComplete(true);
          // Simulate getting a URL back
          const fakeUrl = `https://picsum.photos/seed/${Date.now()}/400/400`;
          onImageChange(fakeUrl);
          setTimeout(() => setUploadComplete(false), 2000);
          return 100;
        }
        return prev + Math.random() * 20;
      });
    }, 200);
  }, [onImageChange]);

  const handleDrop = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        simulateUpload(file);
      }
    },
    [simulateUpload]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      simulateUpload(file);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setUploadProgress(0);
    setUploadComplete(false);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className={cn('relative', className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        id="image-upload"
      />

      <AnimatePresence mode="wait">
        {previewUrl ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative group"
          >
            <motion.img
              src={previewUrl}
              alt="Product preview"
              className="w-full h-48 object-cover rounded-lg"
              layoutId="upload-image"
            />

            {/* Upload Progress Overlay */}
            <AnimatePresence>
              {isUploading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/60 rounded-lg flex flex-col items-center justify-center gap-3"
                >
                  <div className="w-3/4">
                    <Progress value={uploadProgress} size="md" />
                  </div>
                  <span className="text-white text-sm font-medium">
                    Uploading... {Math.round(uploadProgress)}%
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Upload Complete Animation */}
            <AnimatePresence>
              {uploadComplete && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="absolute inset-0 bg-emerald-500/80 rounded-lg flex items-center justify-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.1 }}
                    className="p-3 bg-slate-900/50 rounded-full"
                  >
                    <Check className="w-8 h-8 text-emerald-500" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Remove Button */}
            {!isUploading && !uploadComplete && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={handleRemove}
                className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.label
            key="dropzone"
            htmlFor="image-upload"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={cn(
              'flex flex-col items-center justify-center w-full h-48 rounded-lg border-2 border-dashed cursor-pointer transition-all',
              isDragging
                ? 'border-primary bg-primary/5 scale-[1.02]'
                : 'border-slate-300 hover:border-primary/50 hover:bg-slate-800/50'
            )}
          >
            <motion.div
              animate={isDragging ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <div
                className={cn(
                  'p-3 rounded-full transition-colors',
                  isDragging ? 'bg-cyan-500/20' : 'bg-white/5'
                )}
              >
                {isDragging ? (
                  <Upload className="w-6 h-6 text-cyan-400" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div className="text-center">
                <p
                  className={cn(
                    'text-sm font-medium',
                    isDragging ? 'text-cyan-400' : 'text-slate-300'
                  )}
                >
                  {isDragging ? 'Drop image here' : 'Drop image or click to upload'}
                </p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 10MB</p>
              </div>
            </motion.div>
          </motion.label>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ImagePreviewGalleryProps {
  images: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function ImagePreviewGallery({ images, selectedIndex, onSelect }: ImagePreviewGalleryProps) {
  return (
    <div className="space-y-3">
      {/* Main Image */}
      <motion.div
        layoutId="main-product-image"
        className="relative aspect-square rounded-lg overflow-hidden bg-white/5"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={images[selectedIndex]}
            src={images[selectedIndex]}
            alt="Product"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>
      </motion.div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <motion.button
              key={image}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(index)}
              className={cn(
                'relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors',
                selectedIndex === index
                  ? 'border-primary'
                  : 'border-transparent hover:border-slate-300'
              )}
            >
              <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
              {selectedIndex === index && (
                <motion.div
                  layoutId="selected-thumbnail"
                  className="absolute inset-0 ring-2 ring-primary ring-inset rounded-lg"
                />
              )}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
