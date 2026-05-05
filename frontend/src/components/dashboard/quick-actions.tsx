'use client';

import { Settings, Plus, Zap, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickActionsProps {
  className?: string;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  variant: 'primary' | 'secondary' | 'accent';
  description: string;
}

const actions: QuickAction[] = [
  {
    id: 'add-product',
    label: 'Thêm Sản Phẩm',
    icon: Plus,
    variant: 'primary',
    description: 'Tạo sản phẩm mới',
  },
  {
    id: 'flash-sale',
    label: 'Tạo Flash Sale',
    icon: Zap,
    variant: 'secondary',
    description: 'Khởi tạo ưu đãi giới hạn',
  },
  {
    id: 'campaign',
    label: 'Gửi Chiến Dịch',
    icon: Send,
    variant: 'accent',
    description: 'Gửi email marketing',
  },
];

const variantStyles = {
  primary: {
    bg: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/30 group-hover:shadow-emerald-500/50',
    glow: 'group-hover:bg-emerald-500/20',
  },
  secondary: {
    bg: 'from-teal-500 to-cyan-600',
    shadow: 'shadow-teal-500/30 group-hover:shadow-teal-500/50',
    glow: 'group-hover:bg-teal-500/20',
  },
  accent: {
    bg: 'from-emerald-400 to-green-600',
    shadow: 'shadow-green-500/30 group-hover:shadow-green-500/50',
    glow: 'group-hover:bg-green-500/20',
  },
};

export function QuickActions({ className }: QuickActionsProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-slate-900/80 to-slate-800/50 p-6 backdrop-blur-xl animate-in slide-in-from-bottom-4 duration-500',
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25">
          <Settings className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Thao Tác Nhanh</h3>
          <p className="text-xs text-slate-400">Các tác vụ phổ biến</p>
        </div>
      </div>

      {/* Thao Tác Grid */}
      <div className="space-y-3">
        {actions.map((action, index) => (
          <QuickActionButton key={action.id} action={action} index={index} />
        ))}
      </div>
    </div>
  );
}

interface QuickActionButtonProps {
  action: QuickAction;
  index: number;
}

function QuickActionButton({ action, index }: QuickActionButtonProps) {
  const styles = variantStyles[action.variant];
  const Icon = action.icon;

  return (
    <button
      className={cn(
        'group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border border-white/5 bg-white/5 p-4 transition-all duration-300',
        'hover:bg-white/10 hover:border-emerald-500/30',
        'active:scale-95 animate-in slide-in-from-left-4 fade-in duration-500 fill-mode-both'
      )}
      style={{ animationDelay: `${200 + index * 100}ms` }}
    >
      {/* Glow Effect */}
      <div
        className={cn(
          'absolute inset-0 opacity-0 transition-opacity duration-300',
          styles.glow
        )}
      />

      {/* Icon */}
      <div
        className={cn(
          'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-110',
          styles.bg,
          styles.shadow
        )}
      >
        <Icon className="h-6 w-6 text-white" />
      </div>

      {/* Content */}
      <div className="relative flex-1 text-left">
        <p className="text-sm font-semibold text-white">
          {action.label}
        </p>
        <p className="text-xs text-slate-400">
          {action.description}
        </p>
      </div>

      {/* Arrow */}
      <div className="relative text-slate-500 transition-all duration-300 group-hover:text-emerald-400 group-hover:translate-x-1">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  );
}
