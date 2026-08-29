'use client';

import { RefObject } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stickyBarVariants } from '@/lib/motion';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useInView } from '@/hooks/use-in-view';
import { ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/product';
import { formatVND } from '@/lib/utils';

interface MobileStickyBarProps {
  product: Product;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  onAddToCart?: () => void;
  onBuyNow?: () => void;
  triggerRef: RefObject<HTMLElement | null>;
  className?: string;
}

export function MobileStickyBar({
  product,
  quantity,
  onQuantityChange,
  onAddToCart,
  onBuyNow,
  triggerRef,
  className,
}: MobileStickyBarProps) {
  const breakpoint = useBreakpoint();
  const isInView = useInView(triggerRef, { threshold: 0.1, triggerOnce: false });
  const shouldShow = breakpoint === 'mobile' && !isInView;
  const inStock = product.stock > 0;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          className={cn(
            'fixed bottom-0 left-0 right-0 z-40 glass-lg border-t border-border',
            'px-4 py-3 safe-area-bottom',
            className
          )}
          variants={stickyBarVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0 pr-2">
              <h3 className="text-xs font-semibold text-foreground truncate">
                {product.name}
              </h3>
              <p className="text-base font-bold text-emerald-600">
                {formatVND(product.price)}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onAddToCart?.();
                }}
                disabled={!inStock}
                className="flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 disabled:opacity-50"
              >
                <ShoppingCart className="w-5 h-5" />
              </button>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onBuyNow?.();
                }}
                disabled={!inStock}
                className="px-4 h-11 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold text-sm shadow-[0_4px_15px_rgba(244,63,94,0.3)] disabled:opacity-50"
              >
                Mua Ngay
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
