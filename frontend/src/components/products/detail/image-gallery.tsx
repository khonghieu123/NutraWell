'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { imageCrossfadeVariants, thumbnailVariants } from '@/lib/motion';
import { ImageMagnifier } from './image-magnifier';
import { cn } from '@/lib/utils';

interface ImageGalleryProps {
  images: string[];
  productName: string;
  className?: string;
}

export function ImageGallery({ images, productName, className }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [containerBounds, setContainerBounds] = useState<DOMRect | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
    if (containerRef.current) {
      setContainerBounds(containerRef.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
    if (containerRef.current) {
      setContainerBounds(containerRef.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
  }, []);

  // Ensure we have at least one image
  const galleryImages = images.length > 0 ? images : ['/placeholder-product.jpg'];

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Image */}
      <div
        ref={containerRef}
        className="relative aspect-square rounded-card overflow-hidden bg-muted cursor-crosshair"
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            className="absolute inset-0"
            variants={imageCrossfadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Image
              src={galleryImages[activeIndex]}
              alt={`${productName} - Image ${activeIndex + 1}`}
              fill
              className="object-cover"
              priority={activeIndex === 0}
            />
          </motion.div>
        </AnimatePresence>

        {/* Magnifier Lens */}
        <AnimatePresence>
          {isHovering && (
            <ImageMagnifier
              imageSrc={galleryImages[activeIndex]}
              isActive={isHovering}
              mousePosition={mousePosition}
              containerBounds={containerBounds}
              zoomLevel={2.5}
              lensSize={150}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Thumbnails */}
      {galleryImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {galleryImages.map((image, index) => (
            <motion.button
              key={index}
              className={cn(
                'relative w-20 h-20 flex-shrink-0 rounded-button overflow-hidden border-2 transition-colors',
                activeIndex === index
                  ? 'border-primary'
                  : 'border-transparent hover:border-primary/50'
              )}
              variants={thumbnailVariants}
              initial="inactive"
              animate={activeIndex === index ? 'active' : 'inactive'}
              whileHover="hover"
              onClick={() => setActiveIndex(index)}
            >
              <Image
                src={image}
                alt={`${productName} thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
