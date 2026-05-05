'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, X, Check, Loader2 } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { Confetti } from './confetti';

export function PromoCodeInput() {
  const [code, setCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const { promoCode, applyPromoCode, removePromoCode } = useCartStore();

  const handleApply = async () => {
    if (!code.trim()) return;

    setIsApplying(true);
    setError('');

    const success = await applyPromoCode(code);

    setIsApplying(false);

    if (success) {
      setCode('');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      setError('Invalid promo code');
    }
  };

  const handleRemove = () => {
    removePromoCode();
    setCode('');
    setError('');
  };

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleApply()}
              placeholder="Enter promo code"
              disabled={!!promoCode || isApplying}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleApply}
            disabled={!code.trim() || !!promoCode || isApplying}
            className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-hover transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isApplying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Applying...</span>
              </>
            ) : (
              'Apply'
            )}
          </motion.button>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-500 text-sm mt-2"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {promoCode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="flex items-center justify-between p-4 bg-green-50 border-2 border-green-200 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-green-900">
                  Code &ldquo;{promoCode.code}&rdquo; applied!
                </p>
                <p className="text-sm text-green-700">
                  You saved{' '}
                  {promoCode.type === 'percentage'
                    ? `${promoCode.discount}%`
                    : `$${promoCode.discount}`}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRemove}
              className="w-8 h-8 rounded-full hover:bg-green-200 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-green-700" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint for demo */}
      {!promoCode && !error && (
        <p className="text-xs text-gray-500">
          Try: SAVE10, SAVE20, or FLAT50
        </p>
      )}
    </div>
  );
}
