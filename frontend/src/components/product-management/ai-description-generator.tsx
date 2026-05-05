'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Copy, Check, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { mockAIDescriptions } from '@/data/product-management-mock';

interface AIDescriptionGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  currentDescription: string;
  onAccept: (description: string) => void;
}

export function AIDescriptionGenerator({
  isOpen,
  onClose,
  productName,
  currentDescription,
  onAccept,
}: AIDescriptionGeneratorProps) {
  const [generatedText, setGeneratedText] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [editedText, setEditedText] = React.useState('');
  const [copied, setCopied] = React.useState(false);

  const generateDescription = React.useCallback(() => {
    setIsGenerating(true);
    setGeneratedText('');
    setEditedText('');

    // Simulate AI streaming text generation
    const description = mockAIDescriptions[Math.floor(Math.random() * mockAIDescriptions.length)];
    let charIndex = 0;

    const interval = setInterval(() => {
      if (charIndex < description.length) {
        setGeneratedText(description.substring(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(interval);
        setIsGenerating(false);
        setEditedText(description);
      }
    }, 20);

    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      generateDescription();
    }
  }, [isOpen, generateDescription]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editedText || generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAccept = () => {
    onAccept(editedText || generatedText);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl bg-slate-900/50 rounded-xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-primary/10 to-emerald-100 border-b border-primary/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">AI Description Generator</h3>
                  <p className="text-sm text-slate-400">for {productName}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-slate-900/50/50 transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Current Description */}
              {currentDescription && (
                <div className="p-4 bg-slate-800/50 rounded-lg border border-white/10">
                  <p className="text-xs font-medium text-slate-400 mb-2">Current Description</p>
                  <p className="text-sm text-slate-300">{currentDescription}</p>
                </div>
              )}

              {/* AI Generated */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-slate-400 flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    AI Generated
                    {isGenerating && (
                      <span className="flex gap-1">
                        <motion.span
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="w-1.5 h-1.5 bg-primary rounded-full"
                        />
                        <motion.span
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                          className="w-1.5 h-1.5 bg-primary rounded-full"
                        />
                        <motion.span
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                          className="w-1.5 h-1.5 bg-primary rounded-full"
                        />
                      </span>
                    )}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={generateDescription}
                      disabled={isGenerating}
                      className="p-1.5 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={cn('w-4 h-4 text-slate-400', isGenerating && 'animate-spin')} />
                    </button>
                    <button
                      onClick={handleCopy}
                      disabled={isGenerating}
                      className="p-1.5 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[120px] p-4 bg-slate-900/50 rounded-lg border-2 border-primary/20">
                  {isGenerating ? (
                    <p className="text-sm text-slate-300">
                      {generatedText}
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="inline-block w-2 h-4 bg-primary ml-0.5 -mb-0.5"
                      />
                    </p>
                  ) : (
                    <textarea
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="w-full min-h-[100px] text-sm text-slate-300 resize-none focus:outline-none"
                      placeholder="AI generated description will appear here..."
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-800/50 border-t border-white/10">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleAccept} disabled={isGenerating || !editedText}>
                <Sparkles className="w-4 h-4 mr-2" />
                Apply Description
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
