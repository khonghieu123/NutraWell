'use client';

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children?: React.ReactNode; // action buttons
  className?: string;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        'bg-slate-900/50 border-b border-white/10',
        'sticky top-0 z-20 px-6 py-4 backdrop-blur-md',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="p-2.5 bg-emerald-500/15 rounded-xl border border-emerald-500/20">
            <Icon className="w-6 h-6 text-emerald-400" />
          </div>
        )}
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          {description && (
            <p className="text-sm text-slate-400 mt-0.5">{description}</p>
          )}
        </div>
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </header>
  );
}
