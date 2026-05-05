'use client';

import { useState } from 'react';
import { AdminSidebar } from './admin-sidebar';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -left-1/4 -top-1/4 h-1/2 w-1/2 rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute -right-1/4 top-1/4 h-1/2 w-1/2 rounded-full bg-teal-500/5 blur-[120px]" />
        <div className="absolute -bottom-1/4 left-1/4 h-1/2 w-1/2 rounded-full bg-cyan-500/5 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(16, 185, 129, 0.15) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div
        className={cn(
          "min-h-screen relative z-10 transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "ml-[80px]" : "ml-[260px]"
        )}
      >
        {children}
      </div>
    </div>
  );
}
