'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Clock,
  Percent,
  Package,
  TrendingUp,
  Calendar,
  RefreshCw,
  Check,
  ChevronRight,
  Lightbulb,
  Zap,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp, badgePulseVariants } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AISuggestion {
  id: string;
  type: 'time' | 'discount' | 'products';
  title: string;
  description: string;
  value: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  reasoning: string;
}

const MOCK_SUGGESTIONS: AISuggestion[] = [
  {
    id: '1',
    type: 'time',
    title: 'Optimal Campaign Time',
    description: 'Based on historical data, your customers are most active during these hours',
    value: '14:00 - 18:00',
    confidence: 92,
    impact: 'high',
    reasoning: '78% of your sales occur during afternoon hours. Running campaigns during this period increases engagement by 45%.',
  },
  {
    id: '2',
    type: 'discount',
    title: 'Recommended Discount',
    description: 'Maximizes conversion while maintaining profit margin',
    value: '25%',
    confidence: 88,
    impact: 'high',
    reasoning: 'A 25% discount achieves the optimal balance between conversion rate (32%) and profit margin. Higher discounts show diminishing returns.',
  },
  {
    id: '3',
    type: 'products',
    title: 'Target Products',
    description: 'Products with highest potential for increased sales',
    value: '5 products',
    confidence: 85,
    impact: 'medium',
    reasoning: 'These products have high search volume but low conversion. A campaign could increase their sales by up to 60%.',
  },
];

const MOCK_TARGET_PRODUCTS = [
  { id: '1', name: 'Vitamin C 1000mg', currentSales: 245, potential: '+45%', score: 95 },
  { id: '2', name: 'Omega 3 Fish Oil', currentSales: 189, potential: '+38%', score: 88 },
  { id: '3', name: 'Protein Powder', currentSales: 156, potential: '+52%', score: 92 },
  { id: '4', name: 'Multivitamin', currentSales: 312, potential: '+28%', score: 82 },
  { id: '5', name: 'Calcium + D3', currentSales: 178, potential: '+35%', score: 85 },
];

const CAMPAIGN_TEMPLATES = [
  {
    id: '1',
    name: 'Flash Sale',
    description: 'High-impact, short duration sale',
    duration: '3 hours',
    avgDiscount: '30-40%',
    icon: Zap,
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: '2',
    name: 'Weekend Special',
    description: 'Extended weekend promotion',
    duration: '48 hours',
    avgDiscount: '15-25%',
    icon: Calendar,
    color: 'from-blue-500 to-indigo-500',
  },
  {
    id: '3',
    name: 'VIP Members',
    description: 'Exclusive member-only deals',
    duration: '24 hours',
    avgDiscount: '20-35%',
    icon: Star,
    color: 'from-purple-500 to-violet-500',
  },
];

export function AICampaignSuggestion() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(MOCK_SUGGESTIONS);
  const [selectedSuggestion, setSelectedSuggestion] = useState<AISuggestion | null>(null);
  const [appliedSuggestions, setAppliedSuggestions] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const regenerateSuggestions = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setSuggestions(MOCK_SUGGESTIONS.map(s => ({
        ...s,
        confidence: Math.min(99, s.confidence + Math.floor(Math.random() * 10) - 5),
      })));
      setIsGenerating(false);
    }, 2000);
  };

  const applySuggestion = (id: string) => {
    if (!appliedSuggestions.includes(id)) {
      setAppliedSuggestions(prev => [...prev, id]);
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-emerald-400 bg-emerald-500/10';
      case 'medium': return 'text-amber-400 bg-amber-500/10';
      case 'low': return 'text-slate-400 bg-slate-800/50';
      default: return 'text-slate-400 bg-slate-800/50';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'time': return Clock;
      case 'discount': return Percent;
      case 'products': return Package;
      default: return Lightbulb;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with AI Badge */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              variants={badgePulseVariants}
              animate="animate"
              className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Sparkles className="w-7 h-7 text-white" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-white">AI Campaign Suggestions</h3>
              <p className="text-slate-400">
                Powered by machine learning analysis of your sales data
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={regenerateSuggestions}
            disabled={isGenerating}
          >
            <RefreshCw className={cn('w-4 h-4 mr-2', isGenerating && 'animate-spin')} />
            {isGenerating ? 'Analyzing...' : 'Regenerate'}
          </Button>
        </div>
      </Card>

      {/* Campaign Templates */}
      <div>
        <h4 className="text-lg font-semibold text-white mb-4">Campaign Templates</h4>
        <div className="grid grid-cols-3 gap-4">
          {CAMPAIGN_TEMPLATES.map((template) => {
            const Icon = template.icon;
            const isSelected = selectedTemplate === template.id;

            return (
              <motion.div
                key={template.id}
                variants={fadeInUp}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedTemplate(template.id)}
                className={cn(
                  'relative p-5 rounded-2xl cursor-pointer transition-all border-2',
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/20'
                    : 'border-white/10 bg-slate-900/50 hover:border-white/20'
                )}
              >
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4',
                    template.color
                  )}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h5 className="font-semibold text-white mb-1">{template.name}</h5>
                <p className="text-sm text-slate-400 mb-3">{template.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-400">
                    <Clock className="w-4 h-4 inline mr-1" />
                    {template.duration}
                  </span>
                  <span className="text-emerald-600 font-medium">
                    {template.avgDiscount} off
                  </span>
                </div>
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 right-3 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* AI Suggestions Grid */}
      <div className="grid grid-cols-3 gap-4">
        {suggestions.map((suggestion, index) => {
          const Icon = getTypeIcon(suggestion.type);
          const isApplied = appliedSuggestions.includes(suggestion.id);

          return (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                hoverable
                className={cn(
                  'h-full cursor-pointer transition-all',
                  isApplied && 'ring-2 ring-emerald-500'
                )}
                onClick={() => setSelectedSuggestion(suggestion)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    suggestion.type === 'time' && 'bg-blue-500/10 text-blue-400',
                    suggestion.type === 'discount' && 'bg-emerald-500/10 text-emerald-400',
                    suggestion.type === 'products' && 'bg-purple-500/10 text-purple-400'
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={cn(
                    'px-2 py-1 rounded-lg text-xs font-medium',
                    getImpactColor(suggestion.impact)
                  )}>
                    {suggestion.impact} impact
                  </span>
                </div>

                <h4 className="font-semibold text-white mb-1">{suggestion.title}</h4>
                <p className="text-sm text-slate-400 mb-4">{suggestion.description}</p>

                <div className="bg-slate-800/50 border border-white/5 rounded-lg p-3 mb-4">
                  <div className="text-2xl font-bold text-white">{suggestion.value}</div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-emerald-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${suggestion.confidence}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                      />
                    </div>
                    <span className="text-sm text-slate-400">{suggestion.confidence}%</span>
                  </div>
                  <Button
                    variant={isApplied ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      applySuggestion(suggestion.id);
                    }}
                    disabled={isApplied}
                  >
                    {isApplied ? (
                      <>
                        <Check className="w-4 h-4 mr-1" />
                        Applied
                      </>
                    ) : (
                      'Apply'
                    )}
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Target Products */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-lg font-semibold text-white">AI-Recommended Target Products</h4>
            <p className="text-sm text-slate-400">Products with highest campaign potential</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <TrendingUp className="w-4 h-4" />
            <span>Avg. potential: +40%</span>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10">
          <table className="w-full">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Product</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-slate-300">Current Sales</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-slate-300">AI Score</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-slate-300">Potential</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-slate-300">Action</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_TARGET_PRODUCTS.map((product, index) => (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-t border-white/5 hover:bg-slate-800/30"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-slate-500" />
                      </div>
                      <span className="font-medium text-white">{product.name}</span>
                    </div>
                  </td>
                  <td className="text-center py-3 px-4 text-slate-400">
                    {product.currentSales} units
                  </td>
                  <td className="text-center py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                          className={cn(
                            'h-full rounded-full',
                            product.score >= 90 ? 'bg-emerald-500' : product.score >= 80 ? 'bg-amber-500' : 'bg-slate-500'
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${product.score}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                        />
                      </div>
                      <span className="text-sm font-medium text-slate-400">{product.score}</span>
                    </div>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className="text-emerald-600 font-semibold">{product.potential}</span>
                  </td>
                  <td className="text-right py-3 px-4">
                    <Button variant="ghost" size="sm">
                      Add to Campaign
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Suggestion Detail Modal */}
      <AnimatePresence>
        {selectedSuggestion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
            onClick={() => setSelectedSuggestion(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-4 mb-6">
                <div className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center',
                  selectedSuggestion.type === 'time' && 'bg-blue-500/10 text-blue-400',
                  selectedSuggestion.type === 'discount' && 'bg-emerald-500/10 text-emerald-400',
                  selectedSuggestion.type === 'products' && 'bg-purple-500/10 text-purple-400'
                )}>
                  {(() => {
                    const Icon = getTypeIcon(selectedSuggestion.type);
                    return <Icon className="w-6 h-6" />;
                  })()}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white">{selectedSuggestion.title}</h3>
                  <p className="text-slate-400">{selectedSuggestion.description}</p>
                </div>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 mb-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-emerald-400 mb-2">
                    {selectedSuggestion.value}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
                    <span>Confidence:</span>
                    <span className="font-semibold text-emerald-400">{selectedSuggestion.confidence}%</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  AI Reasoning
                </h4>
                <p className="text-slate-400 leading-relaxed">{selectedSuggestion.reasoning}</p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    applySuggestion(selectedSuggestion.id);
                    setSelectedSuggestion(null);
                  }}
                  disabled={appliedSuggestions.includes(selectedSuggestion.id)}
                >
                  {appliedSuggestions.includes(selectedSuggestion.id) ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Already Applied
                    </>
                  ) : (
                    'Apply Suggestion'
                  )}
                </Button>
                <Button variant="ghost" onClick={() => setSelectedSuggestion(null)}>
                  Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
