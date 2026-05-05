'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, X, RefreshCw, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
// Local type since AITag was removed from product-management types
interface AITag {
  id: string;
  label: string;
  confidence: number;
  accepted?: boolean;
}
import { mockAITags } from '@/data/product-management-mock';

interface AITagSuggestionsProps {
  productId: string;
  existingTags: string[];
  onAddTag: (tag: string) => void;
}

export function AITagSuggestions({ existingTags, onAddTag }: AITagSuggestionsProps) {
  const [suggestions, setSuggestions] = React.useState<AITag[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  const loadSuggestions = React.useCallback(() => {
    setIsLoading(true);
    setShowSuggestions(true);

    // Simulate AI tag suggestion loading
    setTimeout(() => {
      const filteredTags = mockAITags.filter(
        (tag) => !existingTags.includes(tag.label)
      );
      setSuggestions(filteredTags.map((t) => ({ ...t, accepted: false })));
      setIsLoading(false);
    }, 800);
  }, [existingTags]);

  const handleAcceptTag = (tag: AITag) => {
    onAddTag(tag.label);
    setSuggestions((prev) =>
      prev.map((t) => (t.id === tag.id ? { ...t, accepted: true } : t))
    );
  };

  const handleDismissTag = (tagId: string) => {
    setSuggestions((prev) => prev.filter((t) => t.id !== tagId));
  };

  return (
    <div className="space-y-2">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={loadSuggestions}
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-cyan-400 bg-primary/5 hover:bg-cyan-500/20 rounded-full transition-colors"
      >
        <Sparkles className="w-3 h-3" />
        AI Suggest Tags
        {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
      </motion.button>

      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-2 p-3 bg-gradient-to-r from-primary/5 to-emerald-50 rounded-lg border border-primary/10">
              <div className="w-full flex items-center gap-2 mb-2">
                <Tag className="w-3 h-3 text-cyan-400" />
                <span className="text-xs font-medium text-slate-400">Suggested Tags</span>
              </div>

              {suggestions.map((tag) => (
                <motion.div
                  key={tag.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={cn(
                    'group flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all',
                    tag.accepted
                      ? 'bg-emerald-500/20 text-emerald-700'
                      : 'bg-slate-900/50 border border-white/10 text-slate-300 hover:border-primary'
                  )}
                >
                  <span>{tag.label}</span>
                  <span className="text-[10px] opacity-60">
                    {Math.round(tag.confidence * 100)}%
                  </span>

                  {tag.accepted ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleAcceptTag(tag)}
                        className="p-0.5 rounded-full hover:bg-emerald-500/20 text-emerald-400"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDismissTag(tag.id)}
                        className="p-0.5 rounded-full hover:bg-red-500/20 text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface AIScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

export function AIScoreBadge({
  score,
  size = 'md',
  showLabel = false,
  animated = true,
}: AIScoreBadgeProps) {
  const getScoreConfig = (s: number) => {
    if (s >= 85) return { color: 'bg-emerald-500/20 text-emerald-700 border-emerald-200', label: 'Excellent', ring: 'ring-emerald-500' };
    if (s >= 70) return { color: 'bg-blue-500/20 text-blue-700 border-blue-200', label: 'Good', ring: 'ring-blue-500' };
    if (s >= 50) return { color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Average', ring: 'ring-amber-500' };
    return { color: 'bg-red-500/20 text-red-700 border-red-200', label: 'Poor', ring: 'ring-red-500' };
  };

  const config = getScoreConfig(score);

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  const Badge = animated ? motion.div : 'div';
  const animationProps = animated
    ? {
        initial: { scale: 0.8, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        transition: { duration: 0.3, type: 'spring' },
      }
    : {};

  return (
    <Badge
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        config.color,
        sizeClasses[size]
      )}
      {...animationProps}
    >
      <Sparkles className={cn(size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-4 h-4')} />
      <span>{score}</span>
      {showLabel && <span className="text-[10px] opacity-70">{config.label}</span>}
    </Badge>
  );
}

interface AIScoreBreakdownProps {
  sales: number;
  reviews: number;
  rating: number;
  stock: number;
  stockLevel: 'high' | 'medium' | 'low';
}

export function AIScoreBreakdown({ sales, reviews, rating, stock, stockLevel }: AIScoreBreakdownProps) {
  const salesScore = Math.min(sales / 50, 30);
  const reviewScore = Math.min(reviews / 10, 25);
  const ratingScore = (rating / 5) * 25;
  const stockScore = stock > 0 ? (stockLevel === 'high' ? 20 : stockLevel === 'medium' ? 15 : 10) : 0;
  const totalScore = Math.round(salesScore + reviewScore + ratingScore + stockScore);

  const factors = [
    { label: 'Sales', value: salesScore, max: 30, raw: sales },
    { label: 'Reviews', value: reviewScore, max: 25, raw: reviews },
    { label: 'Rating', value: ratingScore, max: 25, raw: `${rating}/5` },
    { label: 'Stock', value: stockScore, max: 20, raw: stock },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-300">AI Score Breakdown</span>
        <AIScoreBadge score={totalScore} size="sm" showLabel />
      </div>

      <div className="space-y-2">
        {factors.map((factor, index) => (
          <motion.div
            key={factor.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="space-y-1"
          >
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">{factor.label}</span>
              <span className="text-slate-400">
                {typeof factor.raw === 'number' ? factor.raw.toLocaleString() : factor.raw} ({Math.round(factor.value)}/{factor.max} pts)
              </span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(factor.value / factor.max) * 100}%` }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
