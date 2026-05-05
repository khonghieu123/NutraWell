'use client';

import { motion } from 'framer-motion';
import { User, CreditCard, Package, Check } from 'lucide-react';

interface Step {
  id: number;
  name: string;
  icon: 'user' | 'payment' | 'review';
}

interface CheckoutStepperProps {
  steps: Step[];
  currentStep: number;
}

const icons = {
  user: User,
  payment: CreditCard,
  review: Package,
};

export function CheckoutStepper({ steps, currentStep }: CheckoutStepperProps) {
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="relative">
      {/* Progress bar background */}
      <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 mx-12" />

      {/* Animated progress bar fill */}
      <motion.div
        className="absolute top-6 left-0 h-1 bg-gradient-to-r from-primary via-primary to-primary-hover mx-12 origin-left"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress / 100 }}
        transition={{
          type: 'spring',
          stiffness: 100,
          damping: 20,
          mass: 0.5,
        }}
        style={{ transformOrigin: 'left' }}
      />

      {/* Glow effect on progress */}
      <motion.div
        className="absolute top-5 h-3 bg-primary/30 blur-md mx-12 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{
          type: 'spring',
          stiffness: 100,
          damping: 20,
        }}
      />

      {/* Steps */}
      <div className="relative flex justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;
          const Icon = icons[step.icon];

          return (
            <div key={step.id} className="flex flex-col items-center">
              {/* Step circle with morphing icon */}
              <motion.div
                className={`
                  relative w-12 h-12 rounded-full flex items-center justify-center z-10
                  ${isCompleted ? 'bg-primary' : isCurrent ? 'bg-primary' : 'bg-gray-200'}
                `}
                initial={false}
                animate={{
                  scale: isCurrent ? 1.1 : 1,
                  boxShadow: isCurrent
                    ? '0 0 20px rgba(var(--primary-rgb), 0.5)'
                    : '0 0 0px rgba(0, 0, 0, 0)',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {/* Icon morph animation */}
                <motion.div
                  key={isCompleted ? 'check' : 'icon'}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  {isCompleted ? (
                    <Check className="w-6 h-6 text-white" strokeWidth={3} />
                  ) : (
                    <Icon
                      className={`w-5 h-5 ${isCurrent ? 'text-white' : 'text-gray-500'}`}
                    />
                  )}
                </motion.div>

                {/* Pulse ring for current step */}
                {isCurrent && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-primary"
                    animate={{
                      scale: [1, 1.4, 1.4],
                      opacity: [0.8, 0, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                )}
              </motion.div>

              {/* Step label */}
              <motion.span
                className={`mt-3 text-sm font-medium ${
                  isCurrent ? 'text-primary' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                }`}
                animate={{
                  fontWeight: isCurrent ? 600 : 500,
                }}
              >
                {step.name}
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
