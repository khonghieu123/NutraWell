'use client';

import { RefObject } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stickyBarVariants } from '@/lib/motion';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useInView } from '@/hooks/use-in-view';
import { QuantityStepper } from './quantity-stepper';
import { AddToCartButton } from './add-to-cart-button';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/product';
import { formatVND } from '@/lib/utils';

interface MobileStickyBarProps {
  product: Product;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  onAddToCart?: () => void;
  triggerRef: RefObject<HTMLElement | null>;
  className?: string;
}

export function MobileStickyBar({
  product,
  quantity,
  onQuantityChange,
  onAddToCart,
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
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">
                {product.name}
              </h3>
              <p className="text-lg font-bold text-primary">
                {formatVND(product.price)}
              </p>
            </div>

            <QuantityStepper
              value={quantity}
              onChange={onQuantityChange}
              max={product.stock}
              className="scale-90 origin-right"
            />

            <AddToCartButton
              productId={String(product.id)}
              quantity={quantity}
              onAddToCart={onAddToCart}
              disabled={!inStock}
              className="px-4 py-3 text-sm"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
