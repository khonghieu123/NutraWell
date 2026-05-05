'use client';

import { useEffect, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface AnimatedPriceProps {
  value: number;
  className?: string;
  prefix?: string;
  decimals?: number;
}

export function AnimatedPrice({
  value,
  className = '',
  prefix = '$',
  decimals = 2,
}: AnimatedPriceProps) {
  const springValue = useSpring(value, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  const display = useTransform(springValue, (latest) =>
    latest.toFixed(decimals)
  );

  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      springValue.set(value);
      prevValue.current = value;
    }
  }, [value, springValue]);

  return (
    <motion.span
      className={className}
      initial={{ scale: 1 }}
      animate={{ scale: value !== prevValue.current ? [1, 1.1, 1] : 1 }}
      transition={{ duration: 0.3 }}
    >
      {prefix}
      <motion.span>{display}</motion.span>
    </motion.span>
  );
}
