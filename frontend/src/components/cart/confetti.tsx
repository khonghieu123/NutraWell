'use client';

import { motion } from 'framer-motion';

export function Confetti() {
  const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    color: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'][
      i % 6
    ],
    initialX: Math.random() * 100,
    initialRotation: Math.random() * 360,
    delay: Math.random() * 0.2,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confettiPieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            backgroundColor: piece.color,
            left: `${piece.initialX}%`,
            top: '-10%',
          }}
          initial={{
            y: 0,
            x: 0,
            rotate: piece.initialRotation,
            opacity: 1,
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, (Math.random() - 0.5) * 200],
            rotate: [piece.initialRotation, piece.initialRotation + 720],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 2.5,
            delay: piece.delay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        />
      ))}
    </div>
  );
}
