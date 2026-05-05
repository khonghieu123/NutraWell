'use client';

import { motion } from 'framer-motion';
import { magnifierLensVariants } from '@/lib/motion';

interface ImageMagnifierProps {
  imageSrc: string;
  isActive: boolean;
  mousePosition: { x: number; y: number };
  containerBounds: DOMRect | null;
  zoomLevel?: number;
  lensSize?: number;
}

export function ImageMagnifier({
  imageSrc,
  isActive,
  mousePosition,
  containerBounds,
  zoomLevel = 2.5,
  lensSize = 150,
}: ImageMagnifierProps) {
  if (!isActive || !containerBounds) return null;

  // Calculate relative position within the container
  const relativeX = mousePosition.x - containerBounds.left;
  const relativeY = mousePosition.y - containerBounds.top;

  // Calculate background position for zoom effect
  const bgPosX = (relativeX / containerBounds.width) * 100;
  const bgPosY = (relativeY / containerBounds.height) * 100;

  // Position the lens centered on cursor
  const lensX = relativeX - lensSize / 2;
  const lensY = relativeY - lensSize / 2;

  return (
    <motion.div
      className="absolute pointer-events-none z-20 rounded-full overflow-hidden border-4 border-white/80 shadow-large"
      style={{
        width: lensSize,
        height: lensSize,
        left: lensX,
        top: lensY,
        backgroundImage: `url(${imageSrc})`,
        backgroundSize: `${containerBounds.width * zoomLevel}px ${containerBounds.height * zoomLevel}px`,
        backgroundPosition: `${bgPosX}% ${bgPosY}%`,
        backgroundRepeat: 'no-repeat',
      }}
      variants={magnifierLensVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    />
  );
}
