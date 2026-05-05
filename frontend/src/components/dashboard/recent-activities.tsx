'use client';

import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  Package,
  Zap,
  AlertTriangle,
  UserCheck,
  Activity,
  Clock,
} from 'lucide-react';
import { Activity as ActivityType } from '@/data/dashboard-mock';
import { useRealTimeActivities } from '@/hooks/use-real-time';
import { cn } from '@/lib/utils';

interface RecentActivitiesProps {
  className?: string;
}

const iconMap: Record<string, React.ElementType> = {
  'shopping-cart': ShoppingCart,
  'package': Package,
  'zap': Zap,
  'alert-triangle': AlertTriangle,
  'user-check': UserCheck,
};

const typeColors: Record<string, { bg: string; text: string; border: string }> = {
  order: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  product: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
  campaign: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  alert: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
  customer: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
};

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Vừa xong';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
  return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
}

export function RecentActivities({ className }: RecentActivitiesProps) {
  const { activities, newActivityId } = useRealTimeActivities();
  const listRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className={cn(
        'flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl',
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Hoạt Động Gần Đây</h3>
            <p className="text-xs text-slate-500">Dữ liệu trực tiếp</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs text-slate-500">Thực Tế</span>
        </div>
      </div>

      {/* Activity List */}
      <div ref={listRef} className="flex-1 overflow-y-auto space-y-2 pr-2 -mr-2" style={{ maxHeight: '320px' }}>
        <AnimatePresence initial={false}>
          {activities.map((activity, index) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              isNew={activity.id === newActivityId}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* View All */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 py-2 text-sm font-medium text-white transition-all hover:bg-white/10 hover:border-blue-500/50"
      >
        Xem Tất Cả Hoạt Động
      </motion.button>
    </motion.div>
  );
}

interface ActivityItemProps {
  activity: ActivityType;
  isNew: boolean;
  index: number;
}

function ActivityItem({ activity, isNew, index }: ActivityItemProps) {
  const Icon = iconMap[activity.icon] || Activity;
  const colors = typeColors[activity.type] || typeColors.order;

  return (
    <motion.div
      initial={isNew ? { opacity: 0, x: -50, height: 0 } : { opacity: 1, x: 0, height: 'auto' }}
      animate={{ opacity: 1, x: 0, height: 'auto' }}
      exit={{ opacity: 0, x: 50, height: 0 }}
      transition={{
        duration: 0.4,
        ease: 'easeOut',
        delay: isNew ? 0 : index * 0.05,
      }}
      className={cn(
        'group relative flex items-start gap-3 rounded-xl border p-3 transition-all',
        isNew
          ? `${colors.border} ${colors.bg}`
          : 'border-transparent hover:border-white/10 hover:bg-white/5'
      )}
    >
      {/* New Badge */}
      {isNew && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -left-1 -top-1 rounded-full bg-emerald-500 px-1.5 py-0.5 text-xs font-bold text-white shadow-lg"
        >
          MỚI
        </motion.div>
      )}

      {/* Icon */}
      <div className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
        colors.bg
      )}>
        <Icon className={cn('h-4 w-4', colors.text)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white leading-snug">
          {activity.message}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <Clock className="h-3 w-3 text-slate-500" />
          <span className="text-xs text-slate-500">
            {formatTimeAgo(activity.timestamp)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
