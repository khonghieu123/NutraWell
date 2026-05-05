'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { Sparkles, ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AIHealthSuggestion } from '@/types/auth';

interface AIHealthSuggestInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: AIHealthSuggestion;
  placeholder?: string;
  className?: string;
}

export function AIHealthSuggestInput({
  label,
  value,
  onChange,
  suggestions,
  placeholder,
  className,
}: AIHealthSuggestInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const filtered = suggestions.suggestions.filter((s) =>
        s.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredSuggestions(filtered);
    } else {
      setFilteredSuggestions(suggestions.suggestions);
    }
  }, [value, suggestions.suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFocus = () => {
    setIsFocused(true);
    setIsAIThinking(true);
    setTimeout(() => {
      setIsAIThinking(false);
      setShowSuggestions(true);
    }, 500);
  };

  const handleSelect = (suggestion: string) => {
    onChange(suggestion);
    setShowSuggestions(false);
  };

  return (
    <div className={cn('w-full space-y-2', className)}>
      <motion.label
        className="flex items-center gap-2 text-sm font-medium text-text"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
      >
        {label}
        <motion.span
          className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Sparkles className="w-3 h-3" />
          AI Suggest
        </motion.span>
      </motion.label>

      <div className="relative">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={handleFocus}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className={cn(
              'w-full px-4 py-3.5 pr-10 rounded-xl',
              'bg-white/80 backdrop-blur-sm border-2',
              'text-text placeholder:text-text-muted/60',
              'transition-all duration-300 ease-out',
              'focus:outline-none',
              isFocused
                ? 'border-primary shadow-[0_0_0_4px_rgba(5,150,105,0.15)]'
                : 'border-gray-200 hover:border-gray-300'
            )}
          />

          <motion.button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-primary transition-colors"
            onClick={() => setShowSuggestions(!showSuggestions)}
            animate={{ rotate: showSuggestions ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.button>

          {/* AI thinking indicator */}
          <AnimatePresence>
            {isAIThinking && (
              <motion.div
                className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <span className="text-sm text-primary">AI analyzing...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Suggestions dropdown */}
        <AnimatePresence>
          {showSuggestions && filteredSuggestions.length > 0 && (
            <motion.div
              ref={dropdownRef}
              className="absolute w-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-2 text-xs text-text-muted border-b border-gray-100 bg-gray-50 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-primary" />
                {suggestions.description}
              </div>
              <div className="max-h-48 overflow-y-auto">
                {filteredSuggestions.map((suggestion, index) => (
                  <motion.button
                    key={suggestion}
                    type="button"
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm hover:bg-primary/5 transition-colors flex items-center justify-between',
                      value === suggestion && 'bg-primary/10 text-primary'
                    )}
                    onClick={() => handleSelect(suggestion)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    whileHover={{ x: 5 }}
                  >
                    <span>{suggestion}</span>
                    {value === suggestion && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface SmartValidationBadgeProps {
  isValidating: boolean;
  isValid: boolean | null;
  message?: string;
}

export function SmartValidationBadge({
  isValidating,
  isValid,
  message,
}: SmartValidationBadgeProps) {
  return (
    <AnimatePresence>
      {(isValidating || isValid !== null) && (
        <motion.div
          className={cn(
            'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full',
            isValidating && 'bg-blue-50 text-blue-600',
            isValid === true && 'bg-emerald-50 text-emerald-600',
            isValid === false && 'bg-red-50 text-red-600'
          )}
          initial={{ opacity: 0, scale: 0.8, x: 10 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.8, x: 10 }}
        >
          {isValidating && (
            <>
              <motion.div
                className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              <span>Checking...</span>
            </>
          )}
          {isValid === true && (
            <>
              <Check className="w-3 h-3" />
              <span>{message || 'Valid'}</span>
            </>
          )}
          {isValid === false && (
            <>
              <span className="w-3 h-3 flex items-center justify-center">✗</span>
              <span>{message || 'Invalid'}</span>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
