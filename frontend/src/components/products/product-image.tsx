'use client';

import { motion } from 'framer-motion';
import { imageZoomVariants } from '@/lib/motion';
import Image from 'next/image';
import { Package } from 'lucide-react';
import { useState } from 'react';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  width?: number;
  height?: number;
}

export function ProductImage({ src, alt, width: _width = 400, height: _height = 400 }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || src.trim() === '' || hasError;

  return (
    <div className="relative overflow-hidden aspect-square bg-muted/30">
      {showFallback ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-emerald-400/5">
          <div className="text-center space-y-2">
            <Package className="w-12 h-12 text-muted-foreground/40 mx-auto" />
            <p className="text-xs text-muted-foreground/50">Chưa có ảnh</p>
          </div>
        </div>
      ) : (
        <motion.div
          className="w-full h-full relative"
          initial="initial"
          variants={imageZoomVariants}
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            priority={false}
            onError={() => setHasError(true)}
          />
        </motion.div>
      )}
    </div>
  );
}
