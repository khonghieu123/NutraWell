'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface FloatingParticlesProps {
  count?: number;
  className?: string;
}

interface Particle {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
}

export function FloatingParticles({
  count = 15,
  className,
}: FloatingParticlesProps): React.JSX.Element {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 8 + 4,
        duration: Math.random() * 10 + 15,
        delay: Math.random() * 5,
      })),
    [count]
  );

  return (
    <div className={className}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-primary/10"
          style={{
            left: `${particle.x}%`,
            width: particle.size,
            height: particle.size,
            bottom: 0,
          }}
          animate={{
            y: [0, -400],
            opacity: [0, 0.5, 0],
            scale: [1, 1.2, 0.8],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
