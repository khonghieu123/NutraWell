'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AuthInput, PageTransition } from '@/components/auth';
import { Button } from '@/components/ui/button';
import { getSmartValidationHint } from '@/data/auth-mock';
import { ValidationHint } from '@/types/auth';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [emailHint, setEmailHint] = useState<ValidationHint | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setError('');
    setEmailHint(getSmartValidationHint('email', value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setError('Email is required');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email');
      return;
    }

    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsLoading(false);
    setIsSubmitted(true);
  };

  return (
    <PageTransition direction="left">
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-primary/5 via-white to-emerald-50">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.div
                key="form"
                className="bg-white rounded-2xl shadow-xl p-8 space-y-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                {/* Back link */}
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </Link>

                {/* Header */}
                <div>
                  <h1 className="text-2xl font-bold text-text">Forgot password?</h1>
                  <p className="mt-2 text-sm text-text-muted">
                    No worries! Enter your email and we&apos;ll send you reset instructions.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <AuthInput
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={handleEmailChange}
                    placeholder="Enter your email"
                    icon={<Mail className="w-5 h-5" />}
                    error={error}
                    hint={emailHint}
                  />

                  <Button
                    type="submit"
                    className="w-full h-12"
                    isLoading={isLoading}
                    disabled={isLoading}
                  >
                    Send Reset Link
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                className="bg-white rounded-2xl shadow-xl p-8 text-center space-y-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {/* Success icon */}
                <motion.div
                  className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                  >
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                  </motion.div>
                </motion.div>

                {/* Success message */}
                <div>
                  <h2 className="text-2xl font-bold text-text">Check your email</h2>
                  <p className="mt-2 text-text-muted">
                    We&apos;ve sent a password reset link to{' '}
                    <span className="font-medium text-text">{email}</span>
                  </p>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <Button
                    type="button"
                    className="w-full h-12"
                    onClick={() => router.push('/auth/login')}
                  >
                    Back to Login
                  </Button>

                  <button
                    type="button"
                    className="text-sm text-text-muted hover:text-primary transition-colors"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Didn&apos;t receive the email? Try again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </PageTransition>
  );
}
