'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { priceDigitVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface AnimatedPriceProps {
  price: number;
  originalPrice?: number;
  className?: string;
}

export function AnimatedPrice({
  price,
  originalPrice,
  className,
}: AnimatedPriceProps) {
  const [displayPrice, setDisplayPrice] = useState(price);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);
  const previousPrice = useRef(price);

  useEffect(() => {
    if (price === previousPrice.current) return;

    setIsAnimating(true);
    const startPrice = previousPrice.current;
    const endPrice = price;
    const duration = 600;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentPrice = startPrice + (endPrice - startPrice) * easeProgress;

      setDisplayPrice(currentPrice);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayPrice(endPrice);
        setIsAnimating(false);
        previousPrice.current = endPrice;
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [price]);

  const formatPrice = (value: number) => {
    return Math.round(value).toLocaleString('vi-VN');
  };

  const priceString = formatPrice(displayPrice);

  return (
    <div className={cn('flex items-baseline gap-3', className)}>
      {/* Current Price */}
      <div className="flex items-baseline">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={isAnimating ? 'animating' : priceString}
            className="text-4xl font-bold text-primary tabular-nums"
            variants={priceDigitVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {priceString}
          </motion.span>
        </AnimatePresence>
        <span className="text-2xl font-bold text-primary">₫</span>
      </div>

      {/* Original Price (strikethrough) */}
      {originalPrice && originalPrice > price && (
        <span className="text-xl text-muted-foreground line-through">
          {Math.round(originalPrice).toLocaleString('vi-VN')}₫
        </span>
      )}

      {/* Discount Badge */}
      {originalPrice && originalPrice > price && (
        <span className="px-2 py-0.5 bg-primary/10 text-primary text-sm font-semibold rounded-full">
          -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
        </span>
      )}
    </div>
  );
}
