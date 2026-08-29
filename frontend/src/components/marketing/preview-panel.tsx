'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone,
  Monitor,
  RefreshCw,
  ExternalLink,
  Clock,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PreviewPanelProps {
  mode: 'desktop' | 'mobile';
  bannerUrl?: string;
  bannerPosition?: { x: number; y: number };
  flashSale?: {
    title: string;
    discount: number;
    startTime: Date;
    endTime: Date;
  };
}

const MOCK_PRODUCTS = [
  { id: '1', name: 'Vitamin C', price: 250000, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100&h=100&fit=crop' },
  { id: '2', name: 'Omega 3', price: 350000, image: 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=100&h=100&fit=crop' },
  { id: '3', name: 'Protein', price: 450000, image: 'https://images.unsplash.com/photo-1593095948071-74bee2c9de3e?w=100&h=100&fit=crop' },
];

export function PreviewPanel({ mode, bannerUrl, bannerPosition, flashSale }: PreviewPanelProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 300);
    return () => clearTimeout(timer);
  }, [bannerUrl, bannerPosition, flashSale]);

  const isMobile = mode === 'mobile';

  const formatTimeRemaining = () => {
    if (!flashSale) return null;
    const now = currentTime.getTime();
    const end = flashSale.endTime.getTime();
    const diff = end - now;

    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl shadow-emerald-900/20">
      {/* Preview Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-slate-900/80">
        <div className="flex items-center gap-2">
          {isMobile ? (
            <Smartphone className="w-4 h-4 text-slate-400" />
          ) : (
            <Monitor className="w-4 h-4 text-slate-400" />
          )}
          <span className="text-sm font-medium text-white">
            {isMobile ? 'Mobile Preview' : 'Desktop Preview'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <motion.div
            animate={isAnimating ? { rotate: 360 } : {}}
            transition={{ duration: 0.5 }}
          >
            <RefreshCw className={cn(
              'w-4 h-4 text-slate-400',
              isAnimating && 'text-emerald-500'
            )} />
          </motion.div>
          <ExternalLink className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
        </div>
      </div>

      {/* Device Frame */}
      <div className={cn(
        'relative mx-auto bg-slate-950/80 transition-all duration-500 ring-1 ring-white/10',
        isMobile
          ? 'w-[280px] rounded-[2rem] p-2 my-4 shadow-xl shadow-black/50'
          : 'w-full my-4 rounded-xl overflow-hidden'
      )}>
        {/* Mobile notch */}
        {isMobile && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 bg-slate-950/80 rounded-b-xl z-10" />
        )}

        {/* Screen Content */}
        <motion.div
          layout
          className={cn(
            'bg-white overflow-hidden',
            isMobile ? 'rounded-[1.5rem] h-[500px]' : 'h-[600px]'
          )}
        >
          {/* Preview Content */}
          <div className="h-full overflow-y-auto">
            {/* Banner Section */}
            <div className={cn(
              'relative overflow-hidden',
              isMobile ? 'h-32' : 'h-48'
            )}>
              <AnimatePresence mode="wait">
                {bannerUrl ? (
                  <motion.div
                    key={bannerUrl}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0"
                    style={{
                      transform: bannerPosition
                        ? `translate(${bannerPosition.x * 0.1}px, ${bannerPosition.y * 0.1}px)`
                        : undefined,
                    }}
                  >
                    <img
                      src={bannerUrl}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center"
                  >
                    <div className="text-center text-white">
                      <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-80" />
                      <span className="text-sm opacity-80">Banner Preview</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Flash Sale Overlay */}
              <AnimatePresence>
                {flashSale && (
                  <motion.div
                    initial={{ x: 100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 100, opacity: 0 }}
                    className={cn(
                      'absolute right-0 top-1/2 -translate-y-1/2 bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg',
                      isMobile
                        ? 'px-2 py-1 rounded-l-lg text-xs'
                        : 'px-3 py-2 rounded-l-xl text-sm'
                    )}
                  >
                    <div className="flex items-center gap-1">
                      <Zap className={cn(isMobile ? 'w-3 h-3' : 'w-4 h-4')} />
                      <span className="font-bold">-{flashSale.discount}%</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Flash Sale Timer */}
            <AnimatePresence>
              {flashSale && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 text-white overflow-hidden"
                >
                  <div className={cn(
                    'flex items-center justify-between',
                    isMobile ? 'px-3 py-2' : 'px-4 py-3'
                  )}>
                    <div className="flex items-center gap-2">
                      <Zap className={cn(isMobile ? 'w-4 h-4' : 'w-5 h-5')} />
                      <span className={cn('font-semibold', isMobile ? 'text-xs' : 'text-sm')}>
                        {flashSale.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className={cn(isMobile ? 'w-3 h-3' : 'w-4 h-4')} />
                      <motion.span
                        key={formatTimeRemaining()}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                        className={cn('font-mono font-bold', isMobile ? 'text-xs' : 'text-sm')}
                      >
                        {formatTimeRemaining()}
                      </motion.span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Products Grid */}
            <div className={cn('p-3', isMobile ? 'space-y-2' : 'p-4 space-y-3')}>
              <h3 className={cn(
                'font-semibold text-slate-800',
                isMobile ? 'text-sm' : 'text-base'
              )}>
                Featured Products
              </h3>

              <div className={cn(
                'grid gap-2',
                isMobile ? 'grid-cols-2' : 'grid-cols-3'
              )}>
                {MOCK_PRODUCTS.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-lg border border-slate-100 overflow-hidden"
                  >
                    <div className={cn(
                      'bg-slate-100 relative',
                      isMobile ? 'h-16' : 'h-24'
                    )}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      {flashSale && (
                        <div className="absolute top-1 left-1 bg-rose-500 text-white text-[10px] px-1 rounded">
                          -{flashSale.discount}%
                        </div>
                      )}
                    </div>
                    <div className={cn('p-2', isMobile && 'p-1.5')}>
                      <p className={cn(
                        'font-medium text-slate-800 truncate',
                        isMobile ? 'text-[10px]' : 'text-xs'
                      )}>
                        {product.name}
                      </p>
                      <div className="flex items-center gap-1">
                        {flashSale && (
                          <span className={cn(
                            'text-slate-400 line-through',
                            isMobile ? 'text-[9px]' : 'text-[10px]'
                          )}>
                            {product.price.toLocaleString()}đ
                          </span>
                        )}
                        <span className={cn(
                          'font-semibold text-emerald-600',
                          isMobile ? 'text-[10px]' : 'text-xs'
                        )}>
                          {flashSale
                            ? Math.round(product.price * (1 - flashSale.discount / 100)).toLocaleString()
                            : product.price.toLocaleString()}đ
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Navigation Bar (Mobile) */}
            {isMobile && (
              <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-4 py-2 flex items-center justify-around">
                {['Home', 'Search', 'Cart', 'Profile'].map((item) => (
                  <div
                    key={item}
                    className="flex flex-col items-center text-slate-400"
                  >
                    <div className="w-5 h-5 bg-slate-200 rounded" />
                    <span className="text-[8px] mt-0.5">{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Mobile home indicator */}
        {isMobile && (
          <div className="flex justify-center py-1">
            <div className="w-24 h-1 bg-slate-600 rounded-full" />
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="px-4 py-3 border-t border-white/[0.08] bg-slate-900/80 flex items-center justify-center gap-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-2 h-2 bg-emerald-500 rounded-full"
        />
        <span className="text-xs text-slate-400">Live Preview - Updates in real-time</span>
      </div>
    </div>
  );
}
