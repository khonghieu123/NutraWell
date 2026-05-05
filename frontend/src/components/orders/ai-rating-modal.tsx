'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Sparkles, Loader2, ThumbsUp, MessageSquare, Package } from 'lucide-react';
import Image from 'next/image';
import type { Order, OrderItem } from '@/store/order-store';
import { formatVND } from '@/lib/utils';

interface AIRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

interface ItemRating {
  itemId: string;
  rating: number;
  aiSuggestion: string;
  isGenerating: boolean;
}

export function AIRatingModal({ isOpen, onClose, order }: AIRatingModalProps) {
  const [ratings, setRatings] = useState<Record<string, ItemRating>>({});
  const [hoveredStar, setHoveredStar] = useState<{ itemId: string; star: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (order) {
      const initialRatings: Record<string, ItemRating> = {};
      order.items.forEach((item) => {
        initialRatings[item.id] = {
          itemId: item.id,
          rating: 0,
          aiSuggestion: '',
          isGenerating: false,
        };
      });
      setRatings(initialRatings);
    }
  }, [order]);

  const generateAISuggestion = async (item: OrderItem, rating: number) => {
    setRatings((prev) => ({
      ...prev,
      [item.id]: { ...prev[item.id], isGenerating: true },
    }));

    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const suggestions: Record<number, string[]> = {
      5: [
        `Tuyệt vời! ${item.name} vượt ngoài kỳ vọng của tôi.`,
        `Chất lượng hoàn hảo, giao hàng nhanh. Rất khuyên dùng!`,
        `Mua sắm tốt nhất trong năm. Xứng đáng từng đồng!`,
      ],
      4: [
        `${item.name} chất lượng tốt, có thể cải thiện nhỏ nhưng nhìn chung hài lòng.`,
        `Giá cả hợp lý. Sẽ mua lại.`,
        `Sản phẩm tốt, đáp ứng kỳ vọng.`,
      ],
      3: [
        `${item.name} tạm ổn. Chất lượng trung bình so với giá tiền.`,
        `Hoạt động đúng như mong đợi, không có gì đặc biệt.`,
        `Sản phẩm được, có thể cải thiện thêm.`,
      ],
      2: [
        `Dưới kỳ vọng. ${item.name} có thể tốt hơn.`,
        `Chưa hoàn toàn hài lòng về chất lượng.`,
        `Mong đợi nhiều hơn với mức giá này.`,
      ],
      1: [
        `Thất vọng với ${item.name}. Không khuyên dùng.`,
        `Chất lượng kém, không đáp ứng kỳ vọng.`,
        `Sẽ không mua lại.`,
      ],
    };

    const options = suggestions[rating] || suggestions[3];
    const suggestion = options[Math.floor(Math.random() * options.length)];

    setRatings((prev) => ({
      ...prev,
      [item.id]: {
        ...prev[item.id],
        rating,
        aiSuggestion: suggestion,
        isGenerating: false,
      },
    }));
  };

  const handleStarClick = (item: OrderItem, star: number) => {
    setRatings((prev) => ({
      ...prev,
      [item.id]: { ...prev[item.id], rating: star },
    }));
    generateAISuggestion(item, star);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setSubmitted(true);
    setTimeout(() => {
      onClose();
      setSubmitted(false);
    }, 2000);
  };

  const allRated = order?.items.every((item) => ratings[item.id]?.rating > 0);

  return (
    <AnimatePresence>
      {isOpen && order && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        />
      )}
      {isOpen && order && (
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[90vh]"
        >
            {/* Header */}
            <div className="p-6 border-b bg-gradient-to-r from-purple-500 to-indigo-600 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles className="w-6 h-6" />
                  </motion.div>
                  <div>
                    <h2 className="text-xl font-bold">Đánh Giá Bằng AI</h2>
                    <p className="text-white/80 text-sm">
                      Đơn hàng #{order.orderNumber}
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.2 }}
                      className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4"
                    >
                      <ThumbsUp className="w-10 h-10 text-green-600" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Cảm ơn đánh giá của bạn!
                    </h3>
                    <p className="text-gray-500 mt-2">
                      Phản hồi của bạn giúp chúng tôi cải thiện.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div key="form" className="space-y-6">
                    {order.items.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-gray-50 rounded-xl space-y-4"
                      >
                        {/* Item info */}
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg bg-white overflow-hidden flex items-center justify-center">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                width={56}
                                height={56}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-7 h-7 text-gray-300" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">
                              {formatVND(item.price)}
                            </p>
                          </div>
                        </div>

                        {/* Star rating */}
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const isHovered =
                              hoveredStar?.itemId === item.id &&
                              hoveredStar.star >= star;
                            const isRated =
                              ratings[item.id]?.rating >= star;

                            return (
                              <motion.button
                                key={star}
                                type="button"
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.9 }}
                                onMouseEnter={() =>
                                  setHoveredStar({ itemId: item.id, star })
                                }
                                onMouseLeave={() => setHoveredStar(null)}
                                onClick={() => handleStarClick(item, star)}
                                className="p-1"
                              >
                                <Star
                                  className={`w-8 h-8 transition-colors ${
                                    isHovered || isRated
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              </motion.button>
                            );
                          })}
                        </div>

                        {/* AI suggestion */}
                        <AnimatePresence>
                          {(ratings[item.id]?.isGenerating ||
                            ratings[item.id]?.aiSuggestion) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="p-3 bg-white rounded-lg border-2 border-purple-100">
                                <div className="flex items-start gap-2">
                                  <MessageSquare className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                                  {ratings[item.id]?.isGenerating ? (
                                    <div className="flex items-center gap-2 text-purple-600">
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      <span className="text-sm">
                                        AI đang tạo đánh giá...
                                      </span>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-gray-700">
                                      {ratings[item.id]?.aiSuggestion}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {!submitted && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 border-t bg-gray-50"
              >
                <motion.button
                  whileHover={{ scale: allRated ? 1.02 : 1 }}
                  whileTap={{ scale: allRated ? 0.98 : 1 }}
                  onClick={handleSubmit}
                  disabled={!allRated || isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Gửi Đánh Giá AI
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}
          </motion.div>
      )}
    </AnimatePresence>
  );
}
