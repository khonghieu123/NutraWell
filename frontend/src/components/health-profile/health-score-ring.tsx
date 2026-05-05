'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue, useTransform } from 'framer-motion';

interface HealthScoreRingProps {
  score: number;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function HealthScoreRing({
  score,
  maxScore = 100,
  size = 200,
  strokeWidth = 12,
  label = 'Health Score',
}: HealthScoreRingProps) {
  const [isVisible, setIsVisible] = useState(false);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(score / maxScore, 1);

  // Animated values
  const motionProgress = useMotionValue(0);
  const springProgress = useSpring(motionProgress, {
    stiffness: 50,
    damping: 20,
    mass: 1,
  });

  const strokeDashoffset = useTransform(
    springProgress,
    [0, 1],
    [circumference, circumference * (1 - percentage)]
  );

  // Counter animation
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    motionProgress.set(1);

    // Animate the counter
    const duration = 2000;
    const startTime = Date.now();
    const startValue = 0;
    const endValue = score;

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (ease-out cubic)
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(startValue + (endValue - startValue) * eased);

      setDisplayScore(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score, motionProgress]);

  // Color based on score
  const getScoreColor = () => {
    if (score >= 80) return { primary: '#059669', secondary: '#10B981', glow: 'rgba(5, 150, 105, 0.4)' };
    if (score >= 60) return { primary: '#F59E0B', secondary: '#FBBF24', glow: 'rgba(245, 158, 11, 0.4)' };
    return { primary: '#EF4444', secondary: '#F87171', glow: 'rgba(239, 68, 68, 0.4)' };
  };

  const colors = getScoreColor();

  const getScoreLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: isVisible ? 1 : 0, scale: isVisible ? 1 : 0.8 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="flex flex-col items-center"
    >
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 rounded-full blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.5, duration: 1 }}
          style={{ backgroundColor: colors.glow }}
        />

        <svg width={size} height={size} className="transform -rotate-90 relative">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />

          {/* Gradient definition */}
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={colors.secondary} />
            </linearGradient>
          </defs>

          {/* Animated progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.3, stiffness: 200, damping: 15 }}
            className="text-center"
          >
            <motion.span
              className="text-5xl font-bold"
              style={{ color: colors.primary }}
            >
              {displayScore}
            </motion.span>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 }}
              className="text-sm text-gray-500 mt-1"
            >
              / {maxScore}
            </motion.div>
          </motion.div>
        </div>

        {/* Decorative particles */}
        {score >= 60 && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  backgroundColor: colors.secondary,
                  left: '50%',
                  top: '50%',
                }}
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 0,
                  scale: 0,
                }}
                animate={{
                  x: Math.cos((i * Math.PI * 2) / 6) * (size / 2 + 20),
                  y: Math.sin((i * Math.PI * 2) / 6) * (size / 2 + 20),
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  delay: 1.5 + i * 0.1,
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 3,
                }}
              />
            ))}
          </>
        )}
      </div>

      {/* Label and status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-center mt-6"
      >
        <p className="text-gray-500 text-sm">{label}</p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="font-semibold text-lg mt-1"
          style={{ color: colors.primary }}
        >
          {getScoreLabel()}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
