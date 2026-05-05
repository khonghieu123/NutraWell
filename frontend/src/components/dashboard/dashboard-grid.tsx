'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { GripVertical, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
const ReactGridLayout = require('react-grid-layout');
const { Responsive, WidthProvider } = ReactGridLayout;

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

export interface WidgetConfig {
  id: string;
  title: string;
  component: React.ReactNode;
  defaultLayout: {
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
  };
}

interface DashboardGridProps {
  widgets: WidgetConfig[];
  className?: string;
}

interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
}

export function DashboardGrid({ widgets, className }: DashboardGridProps) {
  const [layouts, setLayouts] = useState<{ [key: string]: LayoutItem[] }>({
    lg: widgets.map((w) => ({
      i: w.id,
      x: w.defaultLayout.x,
      y: w.defaultLayout.y,
      w: w.defaultLayout.w,
      h: w.defaultLayout.h,
      minW: w.defaultLayout.minW,
      minH: w.defaultLayout.minH,
      maxW: w.defaultLayout.maxW,
      maxH: w.defaultLayout.maxH,
    })),
    md: widgets.map((w) => ({
      i: w.id,
      x: w.defaultLayout.x % 2 === 0 ? 0 : 1,
      y: w.defaultLayout.y,
      w: Math.min(w.defaultLayout.w, 2),
      h: w.defaultLayout.h,
      minW: w.defaultLayout.minW,
      minH: w.defaultLayout.minH,
    })),
    sm: widgets.map((w) => ({
      i: w.id,
      x: 0,
      y: w.defaultLayout.y,
      w: 1,
      h: w.defaultLayout.h,
      minH: w.defaultLayout.minH,
    })),
  });

  const [maximizedWidget, setMaximizedWidget] = useState<string | null>(null);

  const handleLayoutChange = useCallback(
    (_currentLayout: LayoutItem[], allLayouts: { [key: string]: LayoutItem[] }) => {
      setLayouts(allLayouts);
    },
    []
  );

  const toggleMaximize = useCallback((widgetId: string) => {
    setMaximizedWidget((prev) => (prev === widgetId ? null : widgetId));
  }, []);

  return (
    <div className={cn('relative', className)}>
      {/* Maximized Widget Overlay */}
      {maximizedWidget && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl p-6 overflow-auto"
        >
          <button
            onClick={() => setMaximizedWidget(null)}
            className="absolute right-6 top-6 z-10 rounded-lg bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          >
            <Minimize2 className="h-5 w-5" />
          </button>
          <div className="h-full">
            {widgets.find((w) => w.id === maximizedWidget)?.component}
          </div>
        </motion.div>
      )}

      {/* Grid Layout */}
      <ResponsiveGridLayout
        className="layout"
        layouts={layouts as any}
        breakpoints={{ lg: 1200, md: 996, sm: 768 }}
        cols={{ lg: 4, md: 2, sm: 1 }}
        rowHeight={100}
        onLayoutChange={handleLayoutChange as any}
        isDraggable
        isResizable
        draggableHandle=".drag-handle"
        containerPadding={[0, 0]}
        margin={[16, 16]}
      >
        {widgets.map((widget) => (
          <div
            key={widget.id}
            className="group relative"
          >
            <WidgetWrapper
              widget={widget}
              onMaximize={() => toggleMaximize(widget.id)}
            />
          </div>
        ))}
      </ResponsiveGridLayout>
    </div>
  );
}

interface WidgetWrapperProps {
  widget: WidgetConfig;
  onMaximize: () => void;
}

function WidgetWrapper({ widget, onMaximize }: WidgetWrapperProps) {
  const [showControls, setShowControls] = useState(false);

  return (
    <div
      className="h-full w-full"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Widget Controls */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        className="absolute right-2 top-2 z-10 flex items-center gap-1"
      >
        <button
          onClick={onMaximize}
          className="rounded-lg bg-white/10 p-1.5 text-white/60 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </motion.div>

      {/* Drag Handle */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        className="drag-handle absolute left-2 top-2 z-10 cursor-move rounded-lg bg-white/10 p-1.5 text-white/60 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
      >
        <GripVertical className="h-4 w-4" />
      </motion.div>

      {/* Widget Content */}
      <div className="h-full overflow-hidden">
        {widget.component}
      </div>
    </div>
  );
}
