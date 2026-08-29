'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring, PanInfo } from 'framer-motion';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { isUserLoggedIn } from '@/lib/auth-api';
import { formatVND } from '@/lib/utils';

interface RecommendedProduct {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
}

interface RecommendationsSliderProps {
  products: RecommendedProduct[];
}

const CARD_WIDTH = 192; // w-48 = 12rem = 192px
const GAP = 16; // gap-4 = 1rem = 16px
const SNAP_UNIT = CARD_WIDTH + GAP;

export function RecommendationsSlider({ products }: RecommendationsSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated: _isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();

  const x = useMotionValue(0);
  const springX = useSpring(x, {
    stiffness: 300,
    damping: 30,
    mass: 0.8,
  });

  const maxScroll = Math.max(0, products.length * SNAP_UNIT - containerWidth);
  const maxIndex = Math.max(0, Math.ceil(maxScroll / SNAP_UNIT));

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const snapToIndex = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, maxIndex));
    setCurrentIndex(clampedIndex);
    x.set(-clampedIndex * SNAP_UNIT);
  }, [maxIndex, x]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = info.velocity.x;
    const offset = info.offset.x;

    // Calculate momentum-based snap
    let targetIndex = currentIndex;

    if (Math.abs(velocity) > 500) {
      // Fast swipe - move multiple cards based on velocity
      const velocitySnap = Math.round(velocity / -500);
      targetIndex = currentIndex + velocitySnap;
    } else if (Math.abs(offset) > SNAP_UNIT / 3) {
      // Slow drag - snap based on offset
      targetIndex = currentIndex + (offset < 0 ? 1 : -1);
    }

    snapToIndex(targetIndex);
  };

  const handleAddToCart = (product: RecommendedProduct) => {
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    
    addItem({
      id: product.id,
      productId: product.productId,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  const goToPrev = () => snapToIndex(currentIndex - 1);
  const goToNext = () => snapToIndex(currentIndex + 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Có thể bạn cũng thích</h2>

        {/* Navigation arrows */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={goToNext}
            disabled={currentIndex >= maxIndex}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      <div className="relative -mx-4 px-4 overflow-hidden" ref={containerRef}>
        <motion.div
          drag="x"
          dragConstraints={{ left: -maxScroll, right: 0 }}
          dragElastic={0.1}
          onDragEnd={handleDragEnd}
          style={{ x: springX }}
          className="flex gap-4 cursor-grab active:cursor-grabbing"
        >
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                default: { type: 'spring', stiffness: 300, damping: 20 },
                opacity: { delay: index * 0.05 },
                scale: { delay: index * 0.05 },
              }}
              className="flex-shrink-0 w-48 bg-white rounded-lg border-2 border-gray-100 overflow-hidden"
              whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative w-full h-48 bg-gray-100">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover pointer-events-none"
                  draggable={false}
                />
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-primary font-bold mt-1">
                    {formatVND(product.price)}
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAddToCart(product)}
                  className="w-full py-2 px-3 bg-primary text-white rounded-lg font-semibold text-sm hover:bg-primary-hover transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Thêm Vào Giỏ
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Pagination dots */}
      {maxIndex > 0 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <motion.button
              key={i}
              onClick={() => snapToIndex(i)}
              className="relative w-2 h-2 rounded-full bg-gray-300"
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.9 }}
            >
              {i === currentIndex && (
                <motion.div
                  layoutId="activeDot"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
