'use client';

import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { useEffect } from 'react';
import { Heart, Activity, Shield, Sparkles, Stethoscope, Pill, Syringe } from 'lucide-react';

export function Medical3DRender() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-300, 300], [15, -15]), {
    stiffness: 100,
    damping: 30,
  });
  const rotateY = useSpring(useTransform(mouseX, [-300, 300], [-15, 15]), {
    stiffness: 100,
    damping: 30,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 4;
      const centerY = window.innerHeight / 2;
      mouseX.set(e.clientX - centerX);
      mouseY.set(e.clientY - centerY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const floatingIcons = [
    { Icon: Heart, color: '#ef4444', delay: 0, size: 32, x: -100, y: -50 },
    { Icon: Activity, color: '#10b981', delay: 0.5, size: 28, x: 120, y: -80 },
    { Icon: Shield, color: '#3b82f6', delay: 1, size: 24, x: -80, y: 100 },
    { Icon: Pill, color: '#f59e0b', delay: 1.5, size: 22, x: 100, y: 60 },
    { Icon: Syringe, color: '#8b5cf6', delay: 2, size: 20, x: -120, y: 20 },
    { Icon: Sparkles, color: '#06b6d4', delay: 2.5, size: 18, x: 60, y: -120 },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Gradient background with animated waves */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-emerald-50 to-teal-100">
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 30% 40%, rgba(5, 150, 105, 0.3) 0%, transparent 50%)',
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'radial-gradient(circle at 70% 60%, rgba(16, 185, 129, 0.3) 0%, transparent 50%)',
          }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(#059669 1px, transparent 1px), linear-gradient(90deg, #059669 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Main 3D medical element */}
      <motion.div
        className="relative"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          perspective: 1000,
        }}
      >
        {/* Central medical cross/heart container */}
        <motion.div
          className="relative w-64 h-64 flex items-center justify-center"
          animate={{
            y: [0, -20, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Glowing ring */}
          <motion.div
            className="absolute w-72 h-72 rounded-full border-2 border-primary/30"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute w-80 h-80 rounded-full border border-primary/20"
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute w-56 h-56 rounded-full border-2 border-emerald-400/40"
            animate={{ rotate: 180 }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          />

          {/* Central 3D cube with medical icon */}
          <motion.div
            className="relative w-40 h-40 rounded-3xl bg-gradient-to-br from-white to-gray-50 shadow-2xl flex items-center justify-center"
            style={{
              transformStyle: 'preserve-3d',
              boxShadow:
                '0 25px 50px -12px rgba(5, 150, 105, 0.25), 0 0 60px -15px rgba(5, 150, 105, 0.3)',
            }}
            animate={{
              rotateY: [0, 10, 0, -10, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Glass effect overlay */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/80 to-transparent" />

            {/* Medical stethoscope icon */}
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Stethoscope className="w-20 h-20 text-primary" strokeWidth={1.5} />
            </motion.div>

            {/* Pulse effect */}
            <motion.div
              className="absolute inset-0 rounded-3xl border-4 border-primary/50"
              animate={{
                scale: [1, 1.3, 1.3],
                opacity: [0.5, 0, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          </motion.div>

          {/* DNA helix decoration */}
          <svg
            className="absolute w-full h-full"
            viewBox="0 0 200 200"
            style={{ transform: 'translateZ(-30px)' }}
          >
            <motion.path
              d="M40,100 Q100,40 160,100 Q100,160 40,100"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="2"
              strokeDasharray="200"
              animate={{ strokeDashoffset: [200, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#059669" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.5" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
      </motion.div>

      {/* Floating medical icons */}
      {floatingIcons.map(({ Icon, color, delay, size, x, y }, index) => (
        <motion.div
          key={index}
          className="absolute"
          style={{
            left: `calc(50% + ${x}px)`,
            top: `calc(50% + ${y}px)`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0.3, 0.7, 0.3],
            scale: [0.8, 1, 0.8],
            y: [0, -15, 0],
            x: [0, 5, 0],
          }}
          transition={{
            duration: 4 + index * 0.5,
            repeat: Infinity,
            delay,
            ease: 'easeInOut',
          }}
        >
          <motion.div
            className="p-3 rounded-2xl backdrop-blur-sm"
            style={{
              backgroundColor: `${color}15`,
              boxShadow: `0 8px 32px ${color}30`,
            }}
            whileHover={{ scale: 1.2 }}
          >
            <Icon style={{ color }} size={size} />
          </motion.div>
        </motion.div>
      ))}

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-primary/40"
          style={{
            left: `${15 + (i * 7) % 70}%`,
            top: `${10 + (i * 11) % 80}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3 + (i % 3),
            repeat: Infinity,
            delay: i * 0.3,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Brand text */}
      <motion.div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <motion.h2
          className="text-3xl font-bold bg-gradient-to-r from-primary to-emerald-600 bg-clip-text text-transparent"
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          HealthCare AI
        </motion.h2>
        <p className="text-text-muted mt-2 text-sm">
          Your intelligent health companion
        </p>
      </motion.div>
    </div>
  );
}
