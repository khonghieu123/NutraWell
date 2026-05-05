'use client';

import { motion } from 'framer-motion';
import { productCardHover, fadeInUp } from '@/lib/motion';
import type { Product } from '@/types/product';
import { ProductImage } from './product-image';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatVND } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const inStock = product.stock > 0;

  return (
    <motion.div
      variants={fadeInUp}
      className="group relative"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Link href={`/products/${product.id}`}>
        <motion.div
          className="glass-lg rounded-card overflow-hidden cursor-pointer h-full flex flex-col"
          whileHover="hover"
          initial="initial"
          variants={productCardHover}
        >
          {/* Image Container */}
          <div className="relative overflow-hidden">
            <ProductImage
              src={product.thumbnailUrl}
              alt={product.name}
            />

            {/* Gradient Overlay */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-primary/10 to-emerald-400/10 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />

            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-3 left-3">
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  -{discountPercentage}%
                </span>
              </div>
            )}

            {/* Low Stock */}
            {inStock && product.stock < 10 && (
              <div className="absolute bottom-3 left-3">
                <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                  Chỉ còn {product.stock} sản phẩm
                </div>
              </div>
            )}

            {/* Out of Stock */}
            {!inStock && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <div className="bg-white text-black px-4 py-2 rounded-full font-semibold text-sm">
                  Hết Hàng
                </div>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4 space-y-2 flex-1 flex flex-col">
            {/* Category */}
            <div className="text-xs text-muted-foreground">
              {product.categoryName}
            </div>

            {/* Product Name */}
            <h3 className="font-semibold text-sm line-clamp-2 min-h-[2.5rem] flex-1">
              {product.name}
            </h3>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Stock info */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={`w-1.5 h-1.5 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-500'}`}
              />
              {inStock ? `Kho: ${product.stock}` : 'Hết hàng'}
            </div>

            {/* Add to Cart Button */}
            <Button
              className="w-full mt-auto"
              size="sm"
              disabled={!inStock}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddToCart?.(product);
              }}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {inStock ? 'Thêm Vào Giỏ' : 'Hết Hàng'}
            </Button>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
