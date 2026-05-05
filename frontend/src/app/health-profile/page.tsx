'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import {
  HealthFormStepper,
  HealthScoreRing,
  AIPlanCards,
  HistoryList,
} from '@/components/health-profile';
import { Button } from '@/components/ui/button';
import { MainLayout } from '@/components/layout';

// Mock data for AI plans
const mockAIPlans = [
  {
    id: '1',
    title: 'Nutrition Optimization',
    description: 'Adjust your daily calorie intake and macronutrient balance',
    icon: 'nutrition' as const,
    priority: 'high' as const,
    recommendation: 'Based on your goals, aim for 2,100 calories daily with 40% carbs, 30% protein, and 30% healthy fats.',
  },
  {
    id: '2',
    title: 'Exercise Routine',
    description: 'Personalized workout plan for your activity level',
    icon: 'exercise' as const,
    priority: 'high' as const,
    recommendation: 'Start with 30 minutes of moderate cardio 3x per week, gradually adding strength training.',
  },
  {
    id: '3',
    title: 'Sleep Quality',
    description: 'Improve your rest and recovery patterns',
    icon: 'sleep' as const,
    priority: 'medium' as const,
    recommendation: 'Aim for 7-8 hours of sleep. Consider a consistent bedtime routine starting at 10 PM.',
  },
  {
    id: '4',
    title: 'Mental Wellness',
    description: 'Strategies for stress management and mindfulness',
    icon: 'mental' as const,
    priority: 'low' as const,
    recommendation: 'Try 10 minutes of daily meditation using guided apps like Headspace or Calm.',
  },
];

// Mock history data
const mockHistory = [
  {
    id: '1',
    date: 'March 20, 2026',
    score: 78,
    previousScore: 72,
    highlights: ['Improved sleep', 'More exercise', 'Better diet'],
  },
  {
    id: '2',
    date: 'March 13, 2026',
    score: 72,
    previousScore: 72,
    highlights: ['Consistent routine', 'Hydration improved'],
  },
  {
    id: '3',
    date: 'March 6, 2026',
    score: 72,
    previousScore: 68,
    highlights: ['Started exercising', 'Cut sugar intake'],
  },
  {
    id: '4',
    date: 'February 28, 2026',
    score: 68,
    previousScore: 65,
    highlights: ['Initial assessment', 'Set health goals'],
  },
];

type ViewState = 'form' | 'results';

export default function HealthProfilePage() {
  const [viewState, setViewState] = useState<ViewState>('form');
  const [isGenerating, setIsGenerating] = useState(false);
  const [healthScore, setHealthScore] = useState(0);

  const handleFormComplete = async () => {
    setViewState('results');
    setIsGenerating(true);

    // Simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsGenerating(false);
    setHealthScore(78);
  };

  const handleRetakeAssessment = () => {
    setViewState('form');
    setHealthScore(0);
  };

  return (
    <MainLayout hideHeader>
      <div className="min-h-screen bg-transparent">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200/50"
      >
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <motion.div
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600" />
              </motion.div>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Health Profile</h1>
              <p className="text-sm text-gray-500">AI-powered health assessment</p>
            </div>
          </div>

          {viewState === 'results' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Button
                variant="outline"
                onClick={handleRetakeAssessment}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retake Assessment
              </Button>
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {viewState === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
              >
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Let&apos;s Build Your Health Profile
                </h2>
                <p className="text-gray-500">
                  Answer a few questions to get your personalized AI health plan
                </p>
              </motion.div>

              <HealthFormStepper onComplete={handleFormComplete} />
            </motion.div>
          )}

          {viewState === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Score & History */}
                <div className="lg:col-span-1 space-y-8">
                  {/* Health Score Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-8 shadow-soft border border-slate-200/50"
                  >
                    {isGenerating ? (
                      <div className="flex flex-col items-center py-8">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent"
                        />
                        <p className="mt-4 text-gray-500">Calculating your health score...</p>
                      </div>
                    ) : (
                      <HealthScoreRing score={healthScore} />
                    )}
                  </motion.div>

                  {/* History */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 shadow-soft border border-slate-200/50"
                  >
                    <HistoryList
                      entries={mockHistory}
                      onEntryClick={(entry) => console.log('Clicked entry:', entry)}
                    />
                  </motion.div>
                </div>

                {/* Right Column - AI Plan */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="lg:col-span-2"
                >
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-slate-200/50">
                    <AIPlanCards plans={mockAIPlans} isLoading={isGenerating} />
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
    </MainLayout>
  );
}
