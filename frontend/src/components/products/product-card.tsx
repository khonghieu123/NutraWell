'use client';

import { motion } from 'framer-motion';
import { productCardHover, fadeInUp } from '@/lib/motion';
import type { Product } from '@/types/product';
import { ProductImage } from './product-image';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatVND, cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onBuyNow }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const inStock = product.stock > 0;

  return (
    <motion.div
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      exit="exit"
      className="group relative"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Link href={`/products/${product.id}`}>
        <div className="group/card bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(16,185,129,0.12)] hover:border-emerald-100 transition-all duration-300 h-full flex flex-col relative">
          
          {/* Image Container */}
          <div className="relative w-full aspect-square bg-slate-50/50 p-4 flex items-center justify-center overflow-hidden">
            <motion.div 
              className="w-full h-full relative group-hover/card:scale-105 transition-transform duration-500"
            >
              <ProductImage
                src={product.thumbnailUrl}
                alt={product.name}
              />
            </motion.div>

            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-2 right-2 bg-rose-500/90 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm z-10 flex items-center gap-0.5">
                <span>-{discountPercentage}%</span>
              </div>
            )}

            {/* Low Stock */}
            {inStock && product.stock < 10 && (
              <div className="absolute bottom-2 left-2 z-10">
                <div className="bg-amber-500/90 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide">
                  Chỉ còn {product.stock}
                </div>
              </div>
            )}

            {/* Out of Stock */}
            {!inStock && (
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-20">
                <div className="bg-white text-slate-800 px-4 py-1.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg">
                  Hết Hàng
                </div>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4 flex-1 flex flex-col">
            {/* Category */}
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 line-clamp-1">
              {product.categoryName}
            </div>

            {/* Product Name */}
            <h3 className="font-semibold text-sm text-slate-800 line-clamp-2 leading-snug min-h-[2.5rem] group-hover/card:text-emerald-600 transition-colors">
              {product.name}
            </h3>

            {/* Bottom Section */}
            <div className="mt-auto pt-3">
              {/* Price */}
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-[17px] font-extrabold text-emerald-600 tracking-tight">
                  {formatVND(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-xs text-slate-400 line-through font-medium">
                    {formatVND(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Action Area */}
              <div className="flex items-center gap-2 w-full mt-1">
                {/* Buy Now Button */}
                <button
                  disabled={!inStock}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onBuyNow?.(product);
                  }}
                  className="flex-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:hover:bg-emerald-600"
                >
                  Mua ngay
                </button>

                {/* Add to Cart Button */}
                <button
                  disabled={!inStock}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onAddToCart?.(product);
                  }}
                  className="w-8 h-8 shrink-0 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:hover:bg-emerald-50 disabled:hover:text-emerald-600"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
