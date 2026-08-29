'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { fastStaggerContainer } from '@/lib/motion';
import type { Product } from '@/types/product';
import { ProductCard } from './product-card';

interface ProductGridProps {
  products: Product[];
  onAddToCart?: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
}

export function ProductGrid({ products, onAddToCart, onBuyNow }: ProductGridProps) {
  return (
    <motion.div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6"
      variants={fastStaggerContainer}
      initial="initial"
      animate="animate"
    >
      <AnimatePresence mode="popLayout">
        {products.map((product) => (
          <motion.div
            key={product.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
