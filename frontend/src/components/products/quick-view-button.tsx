'use client';

import { motion } from 'framer-motion';
import { quickViewSlideVariants } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';

interface QuickViewButtonProps {
  onClick?: () => void;
}

export function QuickViewButton({ onClick }: QuickViewButtonProps) {
  return (
    <motion.div
      className="w-full"
      initial="hidden"
      variants={quickViewSlideVariants}
    >
      <Button
        className="w-full"
        variant="secondary"
        size="sm"
        onClick={(e) => {
          e.stopPropagation(); // Prevent card click
          onClick?.();
        }}
      >
        <Eye className="w-4 h-4 mr-2" />
        Quick View
      </Button>
    </motion.div>
  );
}
