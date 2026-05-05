'use client';

import { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { Trash2, Plus, Minus, Package } from 'lucide-react';
import { CartItem as CartItemType } from '@/types/cart';
import { useCartStore } from '@/store/cart-store';
import Image from 'next/image';
import { formatVND } from '@/lib/utils';

interface CartItemProps {
  item: CartItemType;
}

const SWIPE_THRESHOLD = -100;
const DELETE_THRESHOLD = -180;

export function CartItem({ item }: CartItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { removeItem, updateQuantity } = useCartStore();
  const x = useMotionValue(0);

  const deleteButtonOpacity = useTransform(
    x,
    [SWIPE_THRESHOLD, DELETE_THRESHOLD],
    [0, 1]
  );

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < DELETE_THRESHOLD) {
      handleDelete();
    } else if (info.offset.x < SWIPE_THRESHOLD) {
      // Snap to show delete button
      x.set(SWIPE_THRESHOLD);
    } else {
      // Snap back
      x.set(0);
    }
  };

  const handleDelete = () => {
    setIsDeleting(true);
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = item.quantity + delta;
    if (newQuantity > 0) {
      updateQuantity(item.id, newQuantity);
    }
  };

  const showPlaceholder = !item.image || imgError;

  return (
    <motion.div
      className="relative overflow-hidden"
      initial={{ opacity: 1, height: 'auto' }}
      animate={
        isDeleting
          ? {
              opacity: 0,
              height: 0,
              marginBottom: 0,
              transition: { duration: 0.3 },
            }
          : {}
      }
      onAnimationComplete={() => {
        if (isDeleting) {
          removeItem(item.id);
        }
      }}
    >
      {/* Delete button background */}
      <motion.div
        className="absolute inset-y-0 right-0 flex items-center justify-end px-6 bg-red-500"
        style={{ opacity: deleteButtonOpacity }}
      >
        <Trash2 className="w-6 h-6 text-white" />
      </motion.div>

      {/* Swipeable item */}
      <motion.div
        drag="x"
        dragConstraints={{ left: DELETE_THRESHOLD, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="bg-white cursor-grab active:cursor-grabbing"
      >
        <div className="flex gap-4 p-4 border-b">
          {/* Product Image */}
          <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
            {showPlaceholder ? (
              <div className="flex flex-col items-center justify-center w-full h-full">
                <Package className="w-8 h-8 text-gray-300" />
              </div>
            ) : (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                onError={() => setImgError(true)}
              />
            )}
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
            {item.variant && (
              <p className="text-sm text-gray-500 mt-1">{item.variant}</p>
            )}
            <p className="text-xs text-gray-400 mt-0.5">
              Đơn giá: {formatVND(item.price)}
            </p>
            <div className="flex items-center justify-between mt-3">
              {/* Quantity Controls */}
              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleQuantityChange(-1)}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-primary transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </motion.button>
                <span className="w-8 text-center font-semibold">
                  {item.quantity}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleQuantityChange(1)}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-primary transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Delete button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDelete}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                title="Xóa sản phẩm"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Price */}
            <div className="flex justify-end mt-1">
              <p className="font-bold text-lg text-primary">
                {formatVND(item.price * item.quantity)}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
