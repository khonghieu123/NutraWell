'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { motion, AnimatePresence } from 'framer-motion';
import { dropdownVariants } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { ChevronDown, Check } from 'lucide-react';
import { useProductFilters } from '@/hooks/use-product-filters';
import type { SortOption } from '@/types/filter';
import { useState } from 'react';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá: Thấp → Cao' },
  { value: 'price_desc', label: 'Giá: Cao → Thấp' },
  { value: 'name_asc', label: 'Tên: A → Z' },
];

export function SortDropdown() {
  const { sortBy, setSortBy } = useProductFilters();
  const [open, setOpen] = useState(false);

  const currentSort = sortOptions.find((opt) => opt.value === sortBy);

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <Button variant="secondary" className="gap-2">
          Sắp xếp: {currentSort?.label}
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <AnimatePresence>
          {open && (
            <DropdownMenu.Content asChild forceMount>
              <motion.div
                className="glass-lg rounded-button p-2 shadow-lg min-w-[200px] z-50"
                variants={dropdownVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {sortOptions.map((option) => (
                  <DropdownMenu.Item
                    key={option.value}
                    onClick={() => setSortBy(option.value)}
                    className="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer hover:bg-primary/10 outline-none transition-colors"
                  >
                    <span>{option.label}</span>
                    {sortBy === option.value && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </DropdownMenu.Item>
                ))}
              </motion.div>
            </DropdownMenu.Content>
          )}
        </AnimatePresence>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
