'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Clock, Package, Truck, CheckCircle, XCircle, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OrderStatus } from '@/types/order-management';
import { statusColors } from '@/data/order-management-mock';

interface StatusDropdownProps {
  currentStatus: OrderStatus;
  orderId: string;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

const statusOptions: { value: OrderStatus; label: string; icon: typeof Clock }[] = [
  { value: 'pending', label: 'Pending', icon: Clock },
  { value: 'processing', label: 'Processing', icon: Package },
  { value: 'shipped', label: 'Shipped', icon: Truck },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle },
  { value: 'cancelled', label: 'Cancelled', icon: XCircle },
  { value: 'refunded', label: 'Refunded', icon: RefreshCcw },
];

export function StatusDropdown({
  currentStatus,
  orderId,
  onStatusChange,
}: StatusDropdownProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = statusOptions.find(opt => opt.value === currentStatus);
  const CurrentIcon = currentOption?.icon || Clock;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (status: OrderStatus) => {
    if (status !== currentStatus) {
      onStatusChange(orderId, status);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <motion.button
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          statusColors[currentStatus],
          'hover:ring-2 hover:ring-offset-1 hover:ring-slate-300'
        )}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <CurrentIcon className="w-3.5 h-3.5" />
        <span className="capitalize">{currentStatus}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute z-50 top-full left-0 mt-1 w-48 bg-slate-900/50 rounded-lg shadow-lg border border-white/10 py-1 overflow-hidden"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 25,
            }}
          >
            {statusOptions.map((option, idx) => {
              const Icon = option.icon;
              const isSelected = option.value === currentStatus;

              return (
                <motion.button
                  key={option.value}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors',
                    isSelected ? 'bg-cyan-500/20 text-cyan-400' : 'hover:bg-slate-800/50 text-text'
                  )}
                  onClick={() => handleSelect(option.value)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  whileHover={{ x: 4 }}
                >
                  <Icon className={cn(
                    'w-4 h-4',
                    isSelected && 'text-cyan-400'
                  )} />
                  <span className="flex-1 text-left capitalize">{option.label}</span>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    >
                      <Check className="w-4 h-4 text-cyan-400" />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
