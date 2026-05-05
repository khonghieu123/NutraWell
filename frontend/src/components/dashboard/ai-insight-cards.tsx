'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Brain, Sparkles, AlertTriangle, Package } from 'lucide-react';
import { mockAIInsights, mockLowStockProducts, LowStockProduct } from '@/data/dashboard-mock';
import { cn } from '@/lib/utils';

// AI Dự Báo Bán Hàng Card
export function SalesPredictionCard({ className }: { className?: string }) {
  const { salesPrediction } = mockAIInsights;
  const [animatedConfidence, setAnimatedConfidence] = useState(0);
  const [showPulse, setShowPulse] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        if (current >= salesPrediction.confidence) {
          setAnimatedConfidence(salesPrediction.confidence);
          clearInterval(interval);
        } else {
          setAnimatedConfidence(current);
        }
      }, 20);

      return () => clearInterval(interval);
    }, 500);

    return () => clearTimeout(timer);
  }, [salesPrediction.confidence]);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowPulse(true);
      setTimeout(() => setShowPulse(false), 1000);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Animated Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <AnimatePresence>
              {showPulse && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 rounded-xl bg-cyan-500"
                />
              )}
            </AnimatePresence>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              Dự Báo Bán Hàng
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-500">Dự báo bằng AI</p>
          </div>
        </div>

        {/* Trend Arrow */}
        <motion.div
          animate={{
            y: salesPrediction.trend === 'up' ? [-2, 2, -2] : [2, -2, 2],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className={cn(
            'flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold',
            salesPrediction.trend === 'up'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          )}
        >
          {salesPrediction.trend === 'up' ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          {salesPrediction.trend === 'up' ? '+' : '-'}{Math.abs(salesPrediction.change)}%
        </motion.div>
      </div>

      {/* Predicted Revenue */}
      <div className="relative mb-4">
        <p className="text-xs text-slate-500">Dự Kiến Tháng Tới</p>
        <p className="text-3xl font-bold text-white">
          ${(salesPrediction.predictedRevenue / 1000).toFixed(0)}K
        </p>
      </div>

      {/* AI Summary */}
      <div className="relative mb-4 rounded-xl bg-white/5 p-3">
        <p className="text-sm leading-relaxed text-slate-300">
          {salesPrediction.summary}
        </p>
      </div>

      {/* Confidence Bar */}
      <div className="relative">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs text-slate-500">Độ Tin Cậy của AI</span>
          <span className="text-xs font-bold text-cyan-400">{animatedConfidence}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${animatedConfidence}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/50"
          />
        </div>
      </div>
    </motion.div>
  );
}

// Cảnh Báo Hết Hàng Card
export function LowStockAlertCard({ className, onProductClick }: { className?: string; onProductClick?: (product: LowStockProduct) => void }) {
  const [products] = useState(mockLowStockProducts);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/25">
            <Package className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              Cảnh Báo Sắp Hết Hàng
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            </h3>
            <p className="text-xs text-slate-500">{products.filter(p => p.critical).length} sản phẩm báo động</p>
          </div>
        </div>
      </div>

      {/* Product List */}
      <div className="space-y-3">
        {products.map((product, index) => (
          <motion.button
            key={product.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
            onClick={() => onProductClick?.(product)}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-xl p-2 transition-all hover:bg-white/5',
              product.critical && 'animate-pulse-subtle'
            )}
          >
            {/* Critical Glow */}
            {product.critical && (
              <div className="absolute inset-0 rounded-xl bg-rose-500/10 animate-pulse" />
            )}

            {/* Product Image */}
            <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-slate-800">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.critical && (
                <div className="absolute inset-0 flex items-center justify-center bg-rose-500/80">
                  <AlertTriangle className="h-4 w-4 text-white" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white group-hover:text-cyan-400 transition-colors">
                {product.name}
              </p>
              <p className="text-xs text-slate-500">{product.category}</p>
            </div>

            {/* Stock Level */}
            <div className="text-right">
              <p className={cn(
                'text-sm font-bold',
                product.critical ? 'text-rose-400' : 'text-amber-400'
              )}>
                {product.currentStock}
              </p>
              <p className="text-xs text-slate-500">/ {product.threshold}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* View All Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 py-2 text-sm font-medium text-white transition-all hover:bg-white/10 hover:border-amber-500/50"
      >
        Xem Tất Cả Sản Phẩm Sắp Hết
      </motion.button>
    </motion.div>
  );
}

// Cảm Xúc Khách Hàng Card
export function CustomerSentimentCard({ className }: { className?: string }) {
  const { customerSentiment } = mockAIInsights;
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        if (current >= customerSentiment.score) {
          setAnimatedScore(customerSentiment.score);
          clearInterval(interval);
        } else {
          setAnimatedScore(current);
        }
      }, 25);

      return () => clearInterval(interval);
    }, 600);

    return () => clearTimeout(timer);
  }, [customerSentiment.score]);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 70) return { ring: '#10b981', bg: 'bg-emerald-500/20', text: 'text-emerald-400' };
    if (score >= 50) return { ring: '#f59e0b', bg: 'bg-amber-500/20', text: 'text-amber-400' };
    return { ring: '#ef4444', bg: 'bg-rose-500/20', text: 'text-rose-400' };
  };

  const scoreColors = getScoreColor(animatedScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25 text-2xl">
          {customerSentiment.emoji}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Cảm Xúc Khách Hàng</h3>
          <p className="text-xs text-slate-500">Phản hồi phân tích bởi AI</p>
        </div>
      </div>

      {/* Circular Progress */}
      <div className="relative mx-auto mb-4 h-32 w-32">
        <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
          {/* Background Ring */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-white/10"
          />
          {/* Progress Ring */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={scoreColors.ring}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${scoreColors.ring})` }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-bold text-white"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, duration: 0.3 }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-xs text-slate-500">trên 100</span>
        </div>
      </div>

      {/* Sentiment Breakdown */}
      <div className="mb-4 flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-lg font-bold text-emerald-400">{customerSentiment.positiveCount}</p>
          <p className="text-xs text-slate-500">Tích cực</p>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="text-center">
          <p className="text-lg font-bold text-slate-400">{customerSentiment.neutralCount}</p>
          <p className="text-xs text-slate-500">Trung tính</p>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="text-center">
          <p className="text-lg font-bold text-rose-400">{customerSentiment.negativeCount}</p>
          <p className="text-xs text-slate-500">Tiêu cực</p>
        </div>
      </div>

      {/* AI Summary */}
      <div className="rounded-xl bg-white/5 p-3">
        <p className="text-sm leading-relaxed text-slate-300">
          {customerSentiment.summary}
        </p>
      </div>

      {/* Change Indicator */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <TrendingUp className="h-4 w-4 text-emerald-400" />
        <span className="text-sm text-emerald-400">+{customerSentiment.change}% tuần này</span>
      </div>
    </motion.div>
  );
}
