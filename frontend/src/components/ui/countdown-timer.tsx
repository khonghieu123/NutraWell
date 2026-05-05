'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  targetDate: Date;
  onExpire?: () => void;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetDate: Date): TimeLeft {
  const difference = targetDate.getTime() - new Date().getTime();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

interface FlipDigitProps {
  value: number;
  label: string;
}

function FlipDigit({ value, label }: FlipDigitProps): React.JSX.Element {
  const formattedValue = value.toString().padStart(2, '0');

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-14 h-16 md:w-16 md:h-20">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={formattedValue}
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={{
              duration: 0.6,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 glass rounded-button flex items-center justify-center text-2xl md:text-3xl font-bold text-text shadow-glass"
            style={{
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
          >
            {formattedValue}
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.span
        className="mt-2 text-xs md:text-sm text-text-muted uppercase tracking-wider"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {label}
      </motion.span>
    </div>
  );
}

export function CountdownTimer({
  targetDate,
  onExpire,
  className,
}: CountdownTimerProps): React.JSX.Element {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft(targetDate);
      setTimeLeft(newTimeLeft);

      if (
        newTimeLeft.days === 0 &&
        newTimeLeft.hours === 0 &&
        newTimeLeft.minutes === 0 &&
        newTimeLeft.seconds === 0
      ) {
        onExpire?.();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onExpire]);

  return (
    <div className={cn('flex items-center gap-3 md:gap-4', className)}>
      <FlipDigit value={timeLeft.days} label="Ngày" />
      <span className="text-xl md:text-2xl text-text-muted font-bold pb-2 md:pb-3">:</span>
      <FlipDigit value={timeLeft.hours} label="Giờ" />
      <span className="text-xl md:text-2xl text-text-muted font-bold pb-2 md:pb-3">:</span>
      <FlipDigit value={timeLeft.minutes} label="Phút" />
      <span className="text-xl md:text-2xl text-text-muted font-bold pb-2 md:pb-3">:</span>
      <FlipDigit value={timeLeft.seconds} label="Giây" />
    </div>
  );
}
