'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Plus,
  Trash2,
  Clock,
  Percent,
  Package,
  GripVertical,
  Play,
  Pause,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, staggerContainer } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface FlashSaleTimelineProps {
  onUpdate: (data: {
    title: string;
    discount: number;
    startTime: Date;
    endTime: Date;
  }) => void;
}

interface FlashSale {
  id: string;
  title: string;
  discount: number;
  startHour: number;
  endHour: number;
  products: string[];
  color: string;
}

const MOCK_PRODUCTS = [
  { id: '1', name: 'Vitamin C 1000mg', price: 250000 },
  { id: '2', name: 'Omega 3 Fish Oil', price: 350000 },
  { id: '3', name: 'Protein Powder', price: 450000 },
  { id: '4', name: 'Multivitamin', price: 180000 },
  { id: '5', name: 'Calcium + D3', price: 220000 },
];

const COLORS = [
  'from-rose-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-blue-500 to-indigo-500',
  'from-purple-500 to-violet-500',
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function FlashSaleTimeline({ onUpdate }: FlashSaleTimelineProps) {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([
    {
      id: '1',
      title: 'Morning Flash',
      discount: 30,
      startHour: 8,
      endHour: 11,
      products: ['1', '2'],
      color: COLORS[0],
    },
    {
      id: '2',
      title: 'Lunch Deal',
      discount: 25,
      endHour: 14,
      startHour: 12,
      products: ['3', '4'],
      color: COLORS[1],
    },
    {
      id: '3',
      title: 'Evening Special',
      discount: 40,
      startHour: 18,
      endHour: 21,
      products: ['1', '3', '5'],
      color: COLORS[2],
    },
  ]);
  const [selectedSale, setSelectedSale] = useState<FlashSale | null>(null);
  const [isDragging, setIsDragging] = useState<{ id: string; edge: 'start' | 'end' | 'move' } | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(true);

  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        setCurrentTime(new Date());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (selectedSale) {
      const today = new Date();
      const startTime = new Date(today);
      startTime.setHours(selectedSale.startHour, 0, 0, 0);
      const endTime = new Date(today);
      endTime.setHours(selectedSale.endHour, 0, 0, 0);

      onUpdate({
        title: selectedSale.title,
        discount: selectedSale.discount,
        startTime,
        endTime,
      });
    }
  }, [selectedSale, onUpdate]);

  const getHourFromPosition = useCallback((clientX: number) => {
    if (!timelineRef.current) return 0;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = x / rect.width;
    return Math.max(0, Math.min(23, Math.round(percentage * 24)));
  }, []);

  const handleMouseDown = useCallback((id: string, edge: 'start' | 'end' | 'move', e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging({ id, edge });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;

    const hour = getHourFromPosition(e.clientX);

    setFlashSales(prev => prev.map(sale => {
      if (sale.id !== isDragging.id) return sale;

      if (isDragging.edge === 'start') {
        return {
          ...sale,
          startHour: Math.min(hour, sale.endHour - 1),
        };
      } else if (isDragging.edge === 'end') {
        return {
          ...sale,
          endHour: Math.max(hour, sale.startHour + 1),
        };
      } else {
        const duration = sale.endHour - sale.startHour;
        const newStart = Math.max(0, Math.min(hour - Math.floor(duration / 2), 24 - duration));
        return {
          ...sale,
          startHour: newStart,
          endHour: newStart + duration,
        };
      }
    }));
  }, [isDragging, getHourFromPosition]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  const addFlashSale = () => {
    const newSale: FlashSale = {
      id: Date.now().toString(),
      title: 'New Flash Sale',
      discount: 20,
      startHour: 14,
      endHour: 17,
      products: [],
      color: COLORS[flashSales.length % COLORS.length],
    };
    setFlashSales(prev => [...prev, newSale]);
    setSelectedSale(newSale);
  };

  const deleteSale = (id: string) => {
    setFlashSales(prev => prev.filter(s => s.id !== id));
    if (selectedSale?.id === id) {
      setSelectedSale(null);
    }
  };

  const updateSale = (id: string, updates: Partial<FlashSale>) => {
    setFlashSales(prev =>
      prev.map(s => (s.id === id ? { ...s, ...updates } : s))
    );
    if (selectedSale?.id === id) {
      setSelectedSale(prev => (prev ? { ...prev, ...updates } : null));
    }
  };

  const currentHour = currentTime.getHours() + currentTime.getMinutes() / 60;
  const currentPosition = (currentHour / 24) * 100;

  return (
    <div className="space-y-6">
      {/* Timeline Header */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Flash Sale Timeline</h3>
            <p className="text-sm text-slate-500">Drag to adjust time ranges</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-mono font-medium text-slate-700">
                {currentTime.toLocaleTimeString()}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </Button>
            <Button variant="primary" size="sm" onClick={addFlashSale}>
              <Plus className="w-4 h-4 mr-2" />
              Add Flash Sale
            </Button>
          </div>
        </div>

        {/* Timeline */}
        <div
          ref={timelineRef}
          className="relative h-32 bg-slate-50 rounded-xl overflow-hidden select-none"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Hour markers */}
          <div className="absolute inset-x-0 top-0 h-8 flex border-b border-slate-200">
            {HOURS.map(hour => (
              <div
                key={hour}
                className="flex-1 border-r border-slate-100 flex items-center justify-center"
              >
                <span className="text-xs text-slate-400 font-medium">
                  {hour.toString().padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Timeline body */}
          <div className="absolute inset-x-0 top-8 bottom-0">
            {/* Grid lines */}
            {HOURS.map(hour => (
              <div
                key={hour}
                className="absolute top-0 bottom-0 border-r border-slate-100"
                style={{ left: `${(hour / 24) * 100}%` }}
              />
            ))}

            {/* Flash sale bars */}
            {flashSales.map(sale => {
              const left = (sale.startHour / 24) * 100;
              const width = ((sale.endHour - sale.startHour) / 24) * 100;
              const isActive = currentHour >= sale.startHour && currentHour < sale.endHour;
              const isSelected = selectedSale?.id === sale.id;

              return (
                <motion.div
                  key={sale.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={cn(
                    'absolute top-3 h-16 rounded-lg cursor-pointer transition-shadow',
                    `bg-gradient-to-r ${sale.color}`,
                    isSelected && 'ring-2 ring-offset-2 ring-emerald-500',
                    isActive && 'shadow-lg'
                  )}
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                  }}
                  onClick={() => setSelectedSale(sale)}
                >
                  {/* Active pulse animation */}
                  {isActive && (
                    <motion.div
                      className={cn(
                        'absolute inset-0 rounded-lg bg-gradient-to-r',
                        sale.color
                      )}
                      animate={{
                        opacity: [0.5, 0.8, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  {/* Content */}
                  <div className="relative h-full flex items-center px-3 text-white">
                    <GripVertical
                      className="w-4 h-4 opacity-50 cursor-grab active:cursor-grabbing mr-2 flex-shrink-0"
                      onMouseDown={(e) => handleMouseDown(sale.id, 'move', e)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{sale.title}</div>
                      <div className="flex items-center gap-2 text-xs opacity-90">
                        <span className="flex items-center gap-1">
                          <Percent className="w-3 h-3" />
                          {sale.discount}%
                        </span>
                        <span>|</span>
                        <span>
                          {sale.startHour}:00 - {sale.endHour}:00
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Resize handles */}
                  <div
                    className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20"
                    onMouseDown={(e) => handleMouseDown(sale.id, 'start', e)}
                  />
                  <div
                    className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20"
                    onMouseDown={(e) => handleMouseDown(sale.id, 'end', e)}
                  />
                </motion.div>
              );
            })}

            {/* Current time indicator */}
            <motion.div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
              style={{ left: `${currentPosition}%` }}
              animate={{ left: `${currentPosition}%` }}
              transition={{ duration: 0.5 }}
            >
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
              <motion.div
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          </div>
        </div>
      </Card>

      {/* Sale Details */}
      <div className="grid grid-cols-2 gap-6">
        {/* Sale List */}
        <Card hoverable={false}>
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Flash Sales</h3>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-3"
          >
            {flashSales.map(sale => (
              <motion.div
                key={sale.id}
                variants={fadeInUp}
                className={cn(
                  'p-4 rounded-xl border-2 cursor-pointer transition-all',
                  selectedSale?.id === sale.id
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
                onClick={() => setSelectedSale(sale)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center',
                        sale.color
                      )}
                    >
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-800">{sale.title}</h4>
                      <p className="text-sm text-slate-500">
                        {sale.startHour}:00 - {sale.endHour}:00 ({sale.endHour - sale.startHour}h)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-emerald-600">
                      -{sale.discount}%
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSale(sale.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-500">
                    {sale.products.length} products
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </Card>

        {/* Sale Editor */}
        <Card hoverable={false}>
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {selectedSale ? 'Edit Flash Sale' : 'Select a Flash Sale'}
          </h3>

          <AnimatePresence mode="wait">
            {selectedSale ? (
              <motion.div
                key={selectedSale.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Sale Title
                  </label>
                  <input
                    type="text"
                    value={selectedSale.title}
                    onChange={(e) => updateSale(selectedSale.id, { title: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>

                {/* Discount */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Discount Percentage
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="5"
                      max="70"
                      value={selectedSale.discount}
                      onChange={(e) => updateSale(selectedSale.id, { discount: Number(e.target.value) })}
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="w-16 text-center font-bold text-emerald-600 text-lg">
                      {selectedSale.discount}%
                    </span>
                  </div>
                </div>

                {/* Time Range */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Start Time
                    </label>
                    <select
                      value={selectedSale.startHour}
                      onChange={(e) => updateSale(selectedSale.id, { startHour: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {HOURS.filter(h => h < selectedSale.endHour).map((hour) => (
                        <option key={hour} value={hour}>
                          {hour.toString().padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      End Time
                    </label>
                    <select
                      value={selectedSale.endHour}
                      onChange={(e) => updateSale(selectedSale.id, { endHour: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {HOURS.filter(h => h > selectedSale.startHour).map((hour) => (
                        <option key={hour} value={hour}>
                          {hour.toString().padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Products */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Products in this Sale
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {MOCK_PRODUCTS.map((product) => (
                      <label
                        key={product.id}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                          selectedSale.products.includes(product.id)
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={selectedSale.products.includes(product.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              updateSale(selectedSale.id, {
                                products: [...selectedSale.products, product.id],
                              });
                            } else {
                              updateSale(selectedSale.id, {
                                products: selectedSale.products.filter(id => id !== product.id),
                              });
                            }
                          }}
                          className="sr-only"
                        />
                        <div
                          className={cn(
                            'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                            selectedSale.products.includes(product.id)
                              ? 'bg-emerald-500 border-emerald-500'
                              : 'border-slate-300'
                          )}
                        >
                          {selectedSale.products.includes(product.id) && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 12 12">
                              <path d="M10.28 2.28L4 8.56 1.72 6.28a.75.75 0 00-1.06 1.06l3 3a.75.75 0 001.06 0l7-7a.75.75 0 00-1.06-1.06z" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-slate-700">{product.name}</div>
                          <div className="text-sm text-slate-500">
                            {product.price.toLocaleString('vi-VN')}đ
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 text-slate-400"
              >
                <Zap className="w-12 h-12 mb-3" />
                <p>Select a flash sale to edit</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
}
