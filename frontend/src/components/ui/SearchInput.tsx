// components/ui/SearchInput.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ========================================================================================
// Component Tìm Kiếm Dùng Chung — NutraWell Admin
// ========================================================================================
// Sử dụng URL Search Params (?query=...) để quản lý state tìm kiếm
// Debounce 300ms — tự động cập nhật URL khi người dùng gõ
// Giao diện "Modern Scientific Glass" — icon kính lúp, nền kính mờ
// Toàn bộ text hiển thị bằng tiếng Việt
// ========================================================================================

interface SearchInputProps {
  /** Placeholder tùy chỉnh (mặc định: "Tìm kiếm...") */
  placeholder?: string;
  /** Tên tham số URL (mặc định: "query") */
  paramName?: string;
  /** Thời gian debounce tính bằng ms (mặc định: 300) */
  debounceMs?: number;
  /** Class CSS bổ sung cho container */
  className?: string;
  /** Hiển thị trạng thái đang tải */
  isLoading?: boolean;
}

export default function SearchInput({
  placeholder = 'Tìm kiếm...',
  paramName = 'query',
  debounceMs = 300,
  className,
  isLoading = false,
}: SearchInputProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  // Đọc giá trị ban đầu từ URL
  const initialValue = searchParams.get(paramName) ?? '';
  const [inputValue, setInputValue] = useState(initialValue);

  // ── Đồng bộ khi URL thay đổi bên ngoài (ví dụ: back/forward browser) ──
  useEffect(() => {
    const urlValue = searchParams.get(paramName) ?? '';
    setInputValue(urlValue);
  }, [searchParams, paramName]);

  // ── Debounce: cập nhật URL sau khi người dùng ngừng gõ ──
  useEffect(() => {
    const handler = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const trimmed = inputValue.trim();

      if (trimmed) {
        params.set(paramName, trimmed);
      } else {
        params.delete(paramName);
      }

      // Luôn reset về trang 1 khi tìm kiếm thay đổi
      params.delete('page');

      const queryString = params.toString();
      const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

      // Dùng replace thay vì push để không tạo nhiều history entry
      router.replace(newUrl, { scroll: false });
    }, debounceMs);

    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputValue, debounceMs]);

  // ── Xóa nội dung tìm kiếm ──
  const handleClear = useCallback(() => {
    setInputValue('');
    // Xóa ngay lập tức, không cần đợi debounce
    const params = new URLSearchParams(searchParams.toString());
    params.delete(paramName);
    params.delete('page');
    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(newUrl, { scroll: false });
  }, [searchParams, paramName, pathname, router]);

  return (
    <div className={cn('relative group', className)}>
      {/* Icon kính lúp */}
      <Search
        className={cn(
          'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200',
          inputValue
            ? 'text-emerald-400'
            : 'text-slate-500 group-focus-within:text-emerald-400'
        )}
      />

      {/* Input chính */}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className={cn(
          'w-full pl-10 py-2.5 rounded-xl text-sm text-white',
          'placeholder-slate-500 bg-white/[0.04] backdrop-blur-sm',
          'border border-white/[0.08] transition-all duration-200',
          'focus:border-emerald-500/30 focus:bg-white/[0.06]',
          'focus:outline-none focus:ring-1 focus:ring-emerald-500/20',
          'hover:border-white/[0.15]',
          inputValue ? 'pr-16' : 'pr-4'
        )}
      />

      {/* Trạng thái đang tải */}
      {isLoading && inputValue && (
        <div className="absolute right-10 top-1/2 -translate-y-1/2">
          <Loader2 className="h-3.5 w-3.5 text-emerald-400/70 animate-spin" />
        </div>
      )}

      {/* Nút xóa + Số ký tự */}
      {inputValue && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          <span className="text-[10px] text-slate-600 font-mono tabular-nums">
            {inputValue.length}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              'p-1 rounded-md transition-all duration-150',
              'text-slate-500 hover:text-white hover:bg-white/[0.08]'
            )}
            title="Xóa tìm kiếm"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
