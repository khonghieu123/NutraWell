'use client';

import { useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { addToCartVariants, cartIconBounceVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
  productId: string;
  quantity: number;
  disabled?: boolean;
  onAddToCart?: () => void;
  className?: string;
}

export function AddToCartButton({
  productId: _productId,
  quantity,
  disabled = false,
  onAddToCart,
  className,
}: AddToCartButtonProps) {
  const [isAdding, setIsAdding] = useState(false);
  const iconControls = useAnimationControls();

  const handleClick = async () => {
    if (disabled || isAdding) return;

    setIsAdding(true);

    // Trigger icon bounce animation
    await iconControls.start('bounce');

    // Call the onAddToCart callback
    onAddToCart?.();

    // Reset icon to initial state
    await iconControls.start('initial');
    setIsAdding(false);
  };

  return (
    <motion.button
      type="button"
      className={cn(
        'flex items-center justify-center gap-2 px-8 py-4 rounded-button font-semibold text-white transition-colors',
        disabled
          ? 'bg-muted text-muted-foreground cursor-not-allowed'
          : 'bg-primary hover:bg-primary-hover',
        className
      )}
      variants={addToCartVariants}
      initial="initial"
      whileTap={!disabled ? 'tap' : undefined}
      onClick={handleClick}
      disabled={disabled || isAdding}
    >
      <motion.span
        variants={cartIconBounceVariants}
        initial="initial"
        animate={iconControls}
      >
        <ShoppingCart className="w-5 h-5" />
      </motion.span>
      <span>{isAdding ? 'Đang thêm...' : `Thêm Vào Giỏ${quantity > 1 ? ` (${quantity})` : ''}`}</span>
    </motion.button>
  );
}
