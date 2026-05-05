'use client';

import { motion } from 'framer-motion';
import { CreditCard, Building2, Smartphone, Wallet } from 'lucide-react';

type PaymentMethod = 'card' | 'bank' | 'mobile' | 'wallet';

interface PaymentOption {
  id: PaymentMethod;
  name: string;
  description: string;
  icon: typeof CreditCard;
}

interface PaymentMethodSelectorProps {
  selected: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
}

const paymentOptions: PaymentOption[] = [
  {
    id: 'card',
    name: 'Credit Card',
    description: 'Visa, Mastercard, Amex',
    icon: CreditCard,
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    description: 'Direct bank payment',
    icon: Building2,
  },
  {
    id: 'mobile',
    name: 'Mobile Pay',
    description: 'Apple Pay, Google Pay',
    icon: Smartphone,
  },
  {
    id: 'wallet',
    name: 'Digital Wallet',
    description: 'PayPal, Venmo',
    icon: Wallet,
  },
];

export function PaymentMethodSelector({ selected, onSelect }: PaymentMethodSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {paymentOptions.map((option, index) => {
        const isSelected = selected === option.id;
        const Icon = option.icon;

        return (
          <motion.button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={`
              relative p-6 rounded-2xl border-2 text-left transition-colors
              ${isSelected
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 bg-white hover:border-gray-300'
              }
            `}
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: isSelected ? 1.02 : 1,
            }}
            transition={{
              opacity: { delay: index * 0.1 },
              y: { delay: index * 0.1 },
              scale: { type: 'spring', stiffness: 300, damping: 20 },
            }}
            whileHover={{ scale: isSelected ? 1.02 : 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Glow effect for active card */}
            <motion.div
              className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: isSelected ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />

            {/* Animated border glow */}
            {isSelected && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(var(--primary-rgb), 0.3), transparent)',
                  backgroundSize: '200% 100%',
                }}
                transition={{
                  background: {
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                  },
                }}
              />
            )}

            {/* Content */}
            <div className="relative z-10">
              <motion.div
                className={`
                  w-12 h-12 rounded-xl flex items-center justify-center mb-4
                  ${isSelected ? 'bg-primary' : 'bg-gray-100'}
                `}
                animate={{
                  scale: isSelected ? [1, 1.1, 1] : 1,
                  rotate: isSelected ? [0, 5, -5, 0] : 0,
                }}
                transition={{ duration: 0.4 }}
              >
                <Icon
                  className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-500'}`}
                />
              </motion.div>

              <motion.h3
                className={`font-semibold ${isSelected ? 'text-primary' : 'text-gray-900'}`}
                animate={{ scale: isSelected ? 1.02 : 1 }}
              >
                {option.name}
              </motion.h3>
              <p className="text-sm text-gray-500 mt-1">{option.description}</p>
            </div>

            {/* Selection indicator */}
            <motion.div
              className="absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center"
              animate={{
                borderColor: isSelected ? 'var(--color-primary)' : '#E5E7EB',
                backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
              }}
            >
              <motion.div
                className="w-2 h-2 bg-white rounded-full"
                initial={{ scale: 0 }}
                animate={{ scale: isSelected ? 1 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </motion.div>

            {/* Shimmer effect on selection */}
            {isSelected && (
              <motion.div
                className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{
                    duration: 1.5,
                    ease: 'easeInOut',
                    repeat: Infinity,
                    repeatDelay: 3,
                  }}
                />
              </motion.div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
