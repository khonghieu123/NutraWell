'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, TrendingUp, TrendingDown, Minus, ChevronRight } from 'lucide-react';

interface HealthHistoryEntry {
  id: string;
  date: string;
  score: number;
  previousScore?: number;
  highlights: string[];
}

interface HistoryListProps {
  entries: HealthHistoryEntry[];
  onEntryClick?: (entry: HealthHistoryEntry) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    x: -50,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 120,
      damping: 20,
      mass: 0.8,
    },
  },
};

export function HistoryList({ entries, onEntryClick }: HistoryListProps) {
  const getScoreChange = (current: number, previous?: number) => {
    if (!previous) return { change: 0, type: 'neutral' as const };
    const change = current - previous;
    return {
      change: Math.abs(change),
      type: change > 0 ? ('up' as const) : change < 0 ? ('down' as const) : ('neutral' as const),
    };
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-amber-100';
    return 'bg-red-100';
  };

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Health History</h3>
            <p className="text-sm text-gray-500">Track your progress over time</p>
          </div>
        </div>
      </motion.div>

      {/* List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        <AnimatePresence>
          {entries.map((entry, index) => {
            const { change, type } = getScoreChange(entry.score, entry.previousScore);

            return (
              <motion.div
                key={entry.id}
                variants={itemVariants}
                whileHover={{
                  scale: 1.02,
                  x: 8,
                  transition: { duration: 0.2 },
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onEntryClick?.(entry)}
                className="relative p-4 bg-white rounded-xl border-2 border-gray-100 cursor-pointer hover:border-primary/30 hover:shadow-md transition-colors overflow-hidden group"
              >
                {/* Left accent bar */}
                <motion.div
                  className="absolute left-0 top-0 bottom-0 w-1 bg-primary"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: index * 0.08 + 0.3, duration: 0.3 }}
                  style={{ transformOrigin: 'top' }}
                />

                <div className="flex items-center gap-4">
                  {/* Score Badge */}
                  <motion.div
                    className={`w-14 h-14 rounded-xl ${getScoreBgColor(entry.score)} flex flex-col items-center justify-center flex-shrink-0`}
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: index * 0.08 + 0.2, type: 'spring' }}
                  >
                    <span className={`text-xl font-bold ${getScoreColor(entry.score)}`}>
                      {entry.score}
                    </span>
                  </motion.div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-900">{entry.date}</p>
                      {type !== 'neutral' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.08 + 0.4 }}
                          className={`flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-medium ${
                            type === 'up'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {type === 'up' ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          <span>{change}</span>
                        </motion.div>
                      )}
                      {type === 'neutral' && entry.previousScore && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.08 + 0.4 }}
                          className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600"
                        >
                          <Minus className="w-3 h-3" />
                          <span>No change</span>
                        </motion.div>
                      )}
                    </div>

                    {/* Highlights */}
                    <div className="flex flex-wrap gap-1.5">
                      {entry.highlights.slice(0, 3).map((highlight, hIndex) => (
                        <motion.span
                          key={hIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.08 + 0.5 + hIndex * 0.05 }}
                          className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-xs"
                        >
                          {highlight}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Arrow */}
                  <motion.div
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    initial={false}
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1, repeat: Infinity, repeatDelay: 1 }}
                  >
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Empty state */}
      {entries.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No health history yet</p>
          <p className="text-sm text-gray-400">Complete your first assessment to start tracking</p>
        </motion.div>
      )}
    </div>
  );
}
