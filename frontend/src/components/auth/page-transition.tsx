'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  direction?: 'left' | 'right';
}

const pageVariants = {
  initial: (direction: string) => ({
    opacity: 0,
    rotateY: direction === 'left' ? -15 : 15,
    x: direction === 'left' ? -100 : 100,
    scale: 0.95,
    transformPerspective: 1200,
  }),
  animate: {
    opacity: 1,
    rotateY: 0,
    x: 0,
    scale: 1,
    transformPerspective: 1200,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction: string) => ({
    opacity: 0,
    rotateY: direction === 'left' ? 15 : -15,
    x: direction === 'left' ? 100 : -100,
    scale: 0.95,
    transformPerspective: 1200,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export function PageTransition({
  children,
  direction = 'right',
}: PageTransitionProps) {
  return (
    <motion.div
      custom={direction}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
    >
      {children}
    </motion.div>
  );
}

interface StepTransitionProps {
  children: ReactNode;
  stepKey: string | number;
  direction?: 'forward' | 'backward';
}

const stepVariants = {
  initial: (direction: string) => ({
    opacity: 0,
    x: direction === 'forward' ? 60 : -60,
    scale: 0.98,
  }),
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction: string) => ({
    opacity: 0,
    x: direction === 'forward' ? -60 : 60,
    scale: 0.98,
    position: 'absolute' as const,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export function StepTransition({
  children,
  stepKey,
  direction = 'forward',
}: StepTransitionProps) {
  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={stepVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

interface FadeScaleTransitionProps {
  children: ReactNode;
  isVisible: boolean;
}

export function FadeScaleTransition({
  children,
  isVisible,
}: FadeScaleTransitionProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
