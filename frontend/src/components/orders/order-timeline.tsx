'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Cog, Truck, CheckCircle } from 'lucide-react';
import type { OrderTimeline as OrderTimelineType } from '@/store/order-store';

interface OrderTimelineProps {
  timeline: OrderTimelineType[];
  currentStatus: OrderTimelineType['status'];
}

const statusIcons = {
  ordered: Package,
  processing: Cog,
  shipped: Truck,
  delivered: CheckCircle,
};

const statusOrder: OrderTimelineType['status'][] = ['ordered', 'processing', 'shipped', 'delivered'];

export function OrderTimeline({ timeline, currentStatus }: OrderTimelineProps) {
  const [animationComplete, setAnimationComplete] = useState(false);
  const currentIndex = statusOrder.indexOf(currentStatus);

  useEffect(() => {
    const timer = setTimeout(() => setAnimationComplete(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative">
      {/* Background line */}
      <div className="absolute top-6 left-6 right-6 h-1 bg-gray-200 rounded-full" />

      {/* Animated progress line */}
      <motion.div
        className="absolute top-6 left-6 h-1 bg-gradient-to-r from-primary via-primary to-green-500 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `calc(${(currentIndex / (statusOrder.length - 1)) * 100}% - 24px)` }}
        transition={{
          duration: 1.5,
          ease: [0.25, 0.46, 0.45, 0.94],
          delay: 0.3,
        }}
      />

      {/* Glow effect on progress line */}
      <motion.div
        className="absolute top-5 left-6 h-3 bg-primary/30 blur-md rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `calc(${(currentIndex / (statusOrder.length - 1)) * 100}% - 24px)` }}
        transition={{
          duration: 1.5,
          ease: [0.25, 0.46, 0.45, 0.94],
          delay: 0.3,
        }}
      />

      {/* Timeline steps */}
      <div className="relative flex justify-between">
        {statusOrder.map((status, index) => {
          const Icon = statusIcons[status];
          const timelineEntry = timeline.find((t) => t.status === status);
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <motion.div
              key={status}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
            >
              {/* Step circle */}
              <motion.div
                className={`
                  relative w-12 h-12 rounded-full flex items-center justify-center z-10
                  ${isCompleted ? 'bg-primary' : 'bg-gray-200'}
                `}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 20,
                  delay: 0.3 + index * 0.15,
                }}
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{
                    scale: animationComplete && isCompleted ? 1 : 0,
                    rotate: 0,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 20,
                    delay: 0.5 + index * 0.15,
                  }}
                >
                  <Icon
                    className={`w-5 h-5 ${isCompleted ? 'text-white' : 'text-gray-400'}`}
                  />
                </motion.div>

                {/* Pulse ring for current step */}
                {isCurrent && (
                  <>
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary"
                      animate={{
                        scale: [1, 1.5, 1.5],
                        opacity: [0.8, 0, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                    />
                    <motion.div
                      className="absolute inset-0 rounded-full bg-primary/20"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </>
                )}

                {/* Completion checkmark */}
                {isCompleted && index < currentIndex && (
                  <motion.div
                    className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 25,
                      delay: 0.8 + index * 0.15,
                    }}
                  >
                    <CheckCircle className="w-3 h-3 text-white" />
                  </motion.div>
                )}
              </motion.div>

              {/* Step label */}
              <motion.div
                className="mt-3 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.15 }}
              >
                <p
                  className={`text-sm font-medium capitalize ${
                    isCompleted ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  {status}
                </p>
                {timelineEntry && (
                  <motion.p
                    className="text-xs text-gray-500 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 + index * 0.15 }}
                  >
                    {timelineEntry.date}
                  </motion.p>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
