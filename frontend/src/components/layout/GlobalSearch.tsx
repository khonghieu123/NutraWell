// components/layout/GlobalSearch.tsx
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ========================================================================================
// Thanh Tìm Kiếm Toàn Cục — NutraWell Admin Header
// ========================================================================================
// Giao diện "Modern Scientific Glass" — glassmorphism, nền kính mờ
// Phím tắt: Ctrl+K (Windows) / Cmd+K (Mac) → tự động focus
// Khi Enter → push /admin/search?q=[từ_khóa] → clear input
// Badge hiển thị "Ctrl K" ở cuối input
// ========================================================================================

export default function GlobalSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // ── Lắng nghe phím tắt Ctrl+K / Cmd+K ──
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      // Bấm Escape khi đang focus → blur
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ── Xử lý Submit (Enter) ──
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = query.trim();
      if (!trimmed) return;

      // Chuyển hướng đến trang kết quả tìm kiếm
      router.push(`/admin/search?q=${encodeURIComponent(trimmed)}`);
      setQuery('');
      inputRef.current?.blur();
    },
    [query, router]
  );

  // ── Xóa nhanh nội dung ──
  const handleClear = useCallback(() => {
    setQuery('');
    inputRef.current?.focus();
  }, []);

  return (
    <form onSubmit={handleSubmit} className="relative group">
      {/* ── Viền phát sáng khi focus ── */}
      <div
        className={cn(
          'absolute -inset-[1px] rounded-xl transition-opacity duration-300',
          'bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20',
          isFocused ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* ── Container chính — Glassmorphism ── */}
      <div
        className={cn(
          'relative flex items-center gap-2 rounded-xl transition-all duration-300',
          'bg-white/[0.04] backdrop-blur-xl border',
          isFocused
            ? 'border-emerald-500/30 bg-white/[0.07] shadow-lg shadow-emerald-500/5 w-80'
            : 'border-white/[0.08] hover:border-white/[0.15] hover:bg-white/[0.06] w-72'
        )}
      >
        {/* Icon kính lúp */}
        <Search
          className={cn(
            'absolute left-3.5 h-4 w-4 shrink-0 transition-colors duration-200',
            isFocused ? 'text-emerald-400' : 'text-slate-500'
          )}
        />

        {/* Input */}
        <input
          ref={inputRef}
          id="global-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Tìm kiếm mọi thứ..."
          autoComplete="off"
          className={cn(
            'w-full pl-10 pr-20 py-2.5 rounded-xl text-sm text-white',
            'placeholder-slate-500 bg-transparent',
            'focus:outline-none transition-all'
          )}
        />

        {/* Nút xóa nhanh — chỉ hiện khi có text */}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              'absolute right-16 p-1 rounded-md',
              'text-slate-500 hover:text-white hover:bg-white/[0.08]',
              'transition-all duration-150'
            )}
            tabIndex={-1}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Badge phím tắt — Ctrl K */}
        <kbd
          className={cn(
            'absolute right-3 hidden sm:inline-flex items-center gap-1',
            'h-5 px-1.5 rounded-md font-mono text-[10px]',
            'border transition-colors duration-200',
            isFocused
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400/80'
              : 'bg-white/[0.06] border-white/[0.08] text-slate-500'
          )}
        >
          Ctrl K
        </kbd>
      </div>
    </form>
  );
}
