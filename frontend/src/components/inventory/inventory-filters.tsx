'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Filter, Calendar, Package, X, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { InventoryFilters, LotStatus } from '@/types/inventory';

interface InventoryFiltersProps {
  filters: InventoryFilters;
  onFiltersChange: (filters: InventoryFilters) => void;
}

const stockLevelOptions: { value: LotStatus; label: string; color: string }[] = [
  { value: 'in-stock', label: 'In Stock', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { value: 'low-stock', label: 'Low Stock', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'out-of-stock', label: 'Out của Stock', color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'reserved', label: 'Reserved', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'expired', label: 'Expired', color: 'bg-slate-100 text-slate-700 border-slate-200' },
];

export function InventoryFiltersPanel({ filters, onFiltersChange }: InventoryFiltersProps) {
  const [localRange, setLocalRange] = React.useState(filters.expiryRange);

  const handleRangeChange = (index: 0 | 1, value: number) => {
    const newRange: [number, number] = [...localRange] as [number, number];
    newRange[index] = value;
    setLocalRange(newRange);
  };

  const handleRangeCommit = () => {
    onFiltersChange({ ...filters, expiryRange: localRange });
  };

  const toggleStockLevel = (status: LotStatus) => {
    const newLevels = filters.stockLevels.includes(status)
      ? filters.stockLevels.filter((s) => s !== status)
      : [...filters.stockLevels, status];
    onFiltersChange({ ...filters, stockLevels: newLevels });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, searchQuery: e.target.value });
  };

  const clearFilters = () => {
    const resetFilters: InventoryFilters = {
      expiryRange: [0, 365],
      stockLevels: [],
      searchQuery: '',
    };
    setLocalRange([0, 365]);
    onFiltersChange(resetFilters);
  };

  const hasActiveFilters =
    filters.expiryRange[0] > 0 ||
    filters.expiryRange[1] < 365 ||
    filters.stockLevels.length > 0 ||
    filters.searchQuery.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-slate-500" />
          <h3 className="font-semibold text-slate-800">Filters</h3>
        </div>
        {hasActiveFilters && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </motion.button>
        )}
      </div>

      <div className="space-y-6">
        {/* Search */}
        <div>
          <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
            Search Products
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by lot number or product..."
              className="w-full px-4 py-2.5 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            {filters.searchQuery && (
              <button
                onClick={() => onFiltersChange({ ...filters, searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 rounded-full transition-colors"
              >
                <X className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* Expiry Range Slider */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Expiry Range
              </label>
            </div>
            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {localRange[0]} - {localRange[1]} days
            </span>
          </div>

          <div className="relative pt-1 pb-3">
            {/* Range Track Background */}
            <div className="relative h-2 bg-slate-200 rounded-full">
              {/* Hoạt Động Range */}
              <div
                className="absolute h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full"
                style={{
                  left: `${(localRange[0] / 365) * 100}%`,
                  right: `${100 - (localRange[1] / 365) * 100}%`,
                }}
              />
            </div>

            {/* Min Slider */}
            <input
              type="range"
              min={0}
              max={365}
              value={localRange[0]}
              onChange={(e) => handleRangeChange(0, Math.min(Number(e.target.value), localRange[1] - 10))}
              onMouseUp={handleRangeCommit}
              onTouchEnd={handleRangeCommit}
              className="absolute top-0 w-full h-2 opacity-0 cursor-pointer"
              style={{ pointerEvents: 'auto' }}
            />

            {/* Max Slider */}
            <input
              type="range"
              min={0}
              max={365}
              value={localRange[1]}
              onChange={(e) => handleRangeChange(1, Math.max(Number(e.target.value), localRange[0] + 10))}
              onMouseUp={handleRangeCommit}
              onTouchEnd={handleRangeCommit}
              className="absolute top-0 w-full h-2 opacity-0 cursor-pointer"
              style={{ pointerEvents: 'auto' }}
            />

            {/* Slider Thumbs */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full shadow-md cursor-pointer"
              style={{ left: `calc(${(localRange[0] / 365) * 100}% - 8px)` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full shadow-md cursor-pointer"
              style={{ left: `calc(${(localRange[1] / 365) * 100}% - 8px)` }}
            />
          </div>

          {/* Range Labels */}
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>0 days</span>
            <span>365 days</span>
          </div>

          {/* Quick Range Buttons */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              { label: 'Critical (<30d)', range: [0, 30] as [number, number] },
              { label: 'High (<90d)', range: [0, 90] as [number, number] },
              { label: 'This Year', range: [0, 365] as [number, number] },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setLocalRange(preset.range);
                  onFiltersChange({ ...filters, expiryRange: preset.range });
                }}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded-full border transition-all',
                  localRange[0] === preset.range[0] && localRange[1] === preset.range[1]
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-primary hover:text-primary'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stock Level Filter */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Package className="w-4 h-4 text-slate-400" />
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Stock Level
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {stockLevelOptions.map((option) => {
              const isSelected = filters.stockLevels.includes(option.value);
              return (
                <motion.button
                  key={option.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleStockLevel(option.value)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-full border transition-all',
                    isSelected ? option.color : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  )}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
