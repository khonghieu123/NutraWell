'use client';

import { motion } from 'framer-motion';
import { Sparkles, Utensils, Dumbbell, Moon, Heart, Brain, TrendingUp } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface AIPlanCard {
  id: string;
  title: string;
  description: string;
  icon: 'nutrition' | 'exercise' | 'sleep' | 'heart' | 'mental' | 'progress';
  priority: 'high' | 'medium' | 'low';
  recommendation: string;
}

interface AIPlanCardsProps {
  plans: AIPlanCard[];
  isLoading?: boolean;
}

const iconMap: Record<string, LucideIcon> = {
  nutrition: Utensils,
  exercise: Dumbbell,
  sleep: Moon,
  heart: Heart,
  mental: Brain,
  progress: TrendingUp,
};

const priorityColors = {
  high: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-700',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  medium: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-700',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  low: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    badge: 'bg-green-100 text-green-700',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
      mass: 0.8,
    },
  },
};

export function AIPlanCards({ plans, isLoading = false }: AIPlanCardsProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <Sparkles className="w-5 h-5 text-primary" />
          </motion.div>
          <span className="text-gray-600">AI is generating your personalized plan...</span>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-6"
      >
        <motion.div
          animate={{
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-teal-500 flex items-center justify-center"
        >
          <Sparkles className="w-5 h-5 text-white" />
        </motion.div>
        <div>
          <h3 className="font-bold text-gray-900">AI Health Plan</h3>
          <p className="text-sm text-gray-500">Personalized recommendations for you</p>
        </div>
      </motion.div>

      {/* Cards Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-4"
      >
        {plans.map((plan) => {
          const Icon = iconMap[plan.icon];
          const colors = priorityColors[plan.priority];

          return (
            <motion.div
              key={plan.id}
              variants={cardVariants}
              whileHover={{
                y: -4,
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                transition: { duration: 0.2 },
              }}
              className={`p-5 rounded-xl border-2 ${colors.bg} ${colors.border} cursor-pointer`}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <motion.div
                  className={`w-12 h-12 rounded-xl ${colors.iconBg} flex items-center justify-center flex-shrink-0`}
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.4 }}
                >
                  <Icon className={`w-6 h-6 ${colors.iconColor}`} />
                </motion.div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{plan.title}</h4>
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.3 }}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors.badge}`}
                    >
                      {plan.priority === 'high' ? 'Priority' : plan.priority === 'medium' ? 'Recommended' : 'Optional'}
                    </motion.span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{plan.description}</p>

                  {/* AI Recommendation */}
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-start gap-2 p-3 bg-white/60 rounded-lg"
                  >
                    <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700">{plan.recommendation}</p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
