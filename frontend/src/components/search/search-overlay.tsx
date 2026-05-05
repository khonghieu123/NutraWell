'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { searchBackdropVariants } from '@/lib/motion';
import { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function SearchOverlay({ isOpen, onClose, children }: SearchOverlayProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop with blur and darken */}
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 bg-black/60 z-50"
                  variants={searchBackdropVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                  }}
                  onClick={onClose}
                />
              </Dialog.Overlay>

              {/* Content */}
              <Dialog.Content asChild forceMount>
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 pointer-events-none">
                  <div className="pointer-events-auto w-full max-w-3xl">
                    {children}
                  </div>
                </div>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
