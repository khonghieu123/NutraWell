'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  ShoppingCart, User, Menu, X, Search, Sparkles, LogOut,
  Loader2, PackageSearch, AlertCircle, Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatVND } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import { logoutAction } from '@/actions/auth';

// ═══════════════════════════════════════════════════════════════
// StoreHeaderClient — Client Component nhận session từ Server
// ═══════════════════════════════════════════════════════════════

interface SessionUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

interface ProductSearchResult {
  id: number; name: string; slug: string; description: string;
  price: number; originalPrice: number | null;
  thumbnailUrl: string | null; categoryName: string; stock: number;
}

interface PageResponse<T> {
  content: T[]; page: number; size: number;
  totalElements: number; totalPages: number; first: boolean; last: boolean;
}

const navLinks = [
  { href: '/', label: 'Trang Chủ' },
  { href: '/products', label: 'Sản Phẩm' },
  { href: '/chat', label: 'Tư Vấn Dược Sĩ AI' },
  { href: '/health-profile', label: 'Hồ Sơ Sức Khỏe AI' },
  { href: '/orders', label: 'Đơn Hàng Của Tôi' },
];

// ── Search Hook ──
function useProductSearch(debounceMs = 300) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) { setResults([]); setError(null); setIsLoading(false); setTotalResults(0); return; }
    setIsLoading(true); setError(null);

    const timer = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const params = new URLSearchParams({ keyword: trimmed, page: '0', size: '8' });
        const res = await fetch(`/api/products/search?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Lỗi máy chủ (${res.status})`);
        const data: PageResponse<ProductSearchResult> = await res.json();
        setResults(data.content || []); setTotalResults(data.totalElements || 0); setError(null);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Không thể tìm kiếm. Vui lòng thử lại.');
        setResults([]); setTotalResults(0);
      } finally { setIsLoading(false); }
    }, debounceMs);

    return () => { clearTimeout(timer); if (abortRef.current) abortRef.current.abort(); };
  }, [query, debounceMs]);

  const clearSearch = useCallback(() => { setQuery(''); setResults([]); setError(null); setTotalResults(0); }, []);
  return { query, setQuery, results, isLoading, error, totalResults, clearSearch };
}

// ── Search Dropdown ──
function SearchDropdown({ results, isLoading, error, totalResults, query, onSelect, onViewAll }: {
  results: ProductSearchResult[]; isLoading: boolean; error: string | null;
  totalResults: number; query: string; onSelect: () => void; onViewAll: () => void;
}) {
  if (isLoading) return (
    <div className="flex items-center justify-center gap-3 py-10">
      <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
      <span className="text-sm text-gray-500 font-medium">Đang tìm kiếm...</span>
    </div>
  );
  if (error) return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
      <AlertCircle className="w-8 h-8 text-red-400" />
      <p className="text-sm text-red-500 font-medium">{error}</p>
      <p className="text-xs text-gray-400">Vui lòng kiểm tra kết nối và thử lại</p>
    </div>
  );
  if (results.length === 0) return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
      <PackageSearch className="w-8 h-8 text-gray-300" />
      <p className="text-sm text-gray-500 font-medium">Không tìm thấy sản phẩm cho &ldquo;{query}&rdquo;</p>
      <p className="text-xs text-gray-400">Thử từ khóa khác hoặc kiểm tra chính tả</p>
    </div>
  );

  return (
    <>
      <div className="max-h-[380px] overflow-y-auto overscroll-contain">
        {results.map((product) => (
          <Link key={product.id} href={`/products/${product.slug || product.id}`} onClick={onSelect}
            className="flex items-center gap-3 px-4 py-3 hover:bg-emerald-50/80 transition-all duration-200 border-b border-gray-50 last:border-b-0 group">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 ring-1 ring-gray-200/50 group-hover:ring-emerald-300 transition-all">
              {product.thumbnailUrl ? (
                <Image src={product.thumbnailUrl} alt={product.name} fill sizes="48px" className="object-cover group-hover:scale-110 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400"><PackageSearch className="w-5 h-5" /></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-emerald-700 transition-colors">{product.name}</p>
              <p className="text-xs text-gray-400 truncate mt-0.5">{product.categoryName}</p>
            </div>
            <div className="flex flex-col items-end flex-shrink-0">
              <span className="text-sm font-bold text-emerald-600">{formatVND(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-gray-400 line-through">{formatVND(product.originalPrice)}</span>
              )}
            </div>
          </Link>
        ))}
      </div>
      {totalResults > results.length && (
        <button onClick={onViewAll} className="w-full py-3 text-sm font-semibold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50/60 transition-all border-t border-gray-100 flex items-center justify-center gap-1.5">
          <Search className="w-3.5 h-3.5" />Xem tất cả {totalResults} kết quả
        </button>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// Main Header Component
// ═══════════════════════════════════════════════════════════════

export function StoreHeaderClient({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { items } = useCartStore();
  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { query: searchQuery, setQuery: setSearchQuery, results: searchResults, isLoading: isSearching, error: searchError, totalResults, clearSearch } = useProductSearch(300);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const showDropdown = isSearchFocused && searchQuery.trim().length > 0;

  const isAdmin = user?.role === 'ROLE_ADMIN';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) setIsSearchFocused(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => { setIsSearchFocused(false); setMobileMenuOpen(false); }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) { router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`); setIsSearchFocused(false); setMobileMenuOpen(false); }
  };
  const handleSelectResult = () => { setIsSearchFocused(false); clearSearch(); };
  const handleViewAll = () => { if (searchQuery.trim()) router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`); setIsSearchFocused(false); };

  async function handleLogout() {
    setIsLoggingOut(true);
    // Xóa localStorage auth cho Zustand store
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-token');
      localStorage.removeItem('auth');
    }
    await logoutAction();
  }

  return (
    <>
      {/* ═══════ Top Bar ═══════ */}
      <div className="hidden lg:flex w-full bg-emerald-900 text-white/90 text-xs py-1.5 font-medium border-b border-emerald-800/50">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">✅ 100% Thuốc chính hãng</span>
            <span className="flex items-center gap-1">🚚 Miễn phí vận chuyển từ 300k</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/stores" className="hover:text-white transition-colors">Hệ thống 1200+ Nhà thuốc</Link>
            <Link href="/health-profile" className="hover:text-white transition-colors">Tư vấn sức khoẻ AI</Link>
          </div>
        </div>
      </div>

      {/* ═══════ Main Header ═══════ */}
      <header className="sticky top-0 z-50 w-full border-b border-white/60 shadow-[0_4px_24px_rgba(16,185,129,0.08)]"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(240,253,250,0.65) 100%)', backdropFilter: 'blur(20px) saturate(140%)', WebkitBackdropFilter: 'blur(20px) saturate(140%)' }}>
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-200">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="hidden text-xl font-bold sm:block tracking-tight">
                <span className="text-emerald-700">Nutra</span><span className="text-teal-600">Well</span>
              </span>
            </Link>

            {/* Center: Nav + Search */}
            <div className="hidden lg:flex flex-1 items-center justify-between mx-6 xl:mx-10 gap-5">
              <nav className="flex items-center gap-0.5 flex-shrink-0">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}
                    className={cn('px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap',
                      pathname === link.href ? 'text-emerald-700 bg-emerald-100/70 shadow-sm' : 'text-gray-700 hover:text-emerald-700 hover:bg-emerald-50/80'
                    )}>{link.label}</Link>
                ))}
              </nav>

              {/* Search */}
              <div ref={searchContainerRef} className="relative flex-1 max-w-xl">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => setIsSearchFocused(true)}
                    placeholder="Tìm tên thuốc, triệu chứng, hoặc sản phẩm..."
                    className={cn('w-full h-11 pl-5 pr-12 rounded-full border-2 text-sm font-medium transition-all duration-200 bg-white/60 text-gray-800 placeholder:text-gray-400',
                      isSearchFocused ? 'border-emerald-400 bg-white shadow-[0_0_0_3px_rgba(16,185,129,0.12)]' : 'border-gray-200/80 hover:border-emerald-300 hover:bg-white/80'
                    )} />
                  <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-emerald-500 text-white rounded-full hover:bg-emerald-600 active:scale-95 transition-all shadow-sm">
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  </button>
                </form>
                <div className={cn('absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden transition-all duration-200 origin-top',
                  showDropdown ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none'
                )} style={{ zIndex: 9999 }}>
                  <SearchDropdown results={searchResults} isLoading={isSearching} error={searchError} totalResults={totalResults} query={searchQuery} onSelect={handleSelectResult} onViewAll={handleViewAll} />
                </div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3 sm:gap-5 flex-shrink-0">
              <div className="hidden lg:flex flex-col items-end mr-1">
                <span className="text-xs text-gray-500 font-medium">Tư vấn Dược sĩ</span>
                <span className="text-sm font-bold text-emerald-700">1800 6928</span>
              </div>

              {/* Cart */}
              <Link href="/cart" aria-label="Giỏ hàng">
                <div className="relative flex items-center gap-2 text-gray-600 hover:text-emerald-700 transition-all p-2 rounded-full hover:bg-emerald-50/80 active:scale-95 duration-200">
                  <div className="relative">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-2 -right-2 flex items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm min-w-[18px] h-[18px]">
                        {cartItemCount > 99 ? '99+' : cartItemCount}
                      </span>
                    )}
                  </div>
                  <span className="hidden xl:block text-sm font-semibold pr-1">Giỏ hàng</span>
                </div>
              </Link>

              {/* ═══════ User — Session-aware ═══════ */}
              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 rounded-lg text-gray-700 hover:text-emerald-700 transition-all active:scale-95 duration-200">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="hidden lg:flex flex-col items-start leading-tight">
                      <span className="text-xs text-gray-400 font-medium">
                        {isAdmin ? 'Quản trị viên' : 'Tài khoản'}
                      </span>
                      <span className="text-sm font-semibold text-gray-800 line-clamp-1 max-w-[100px]">{user.fullName}</span>
                    </div>
                  </button>

                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    {/* Lời chào */}
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800">Chào, {user.fullName}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
                    </div>

                    <Link href="/orders" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">
                      Đơn Hàng Của Tôi
                    </Link>
                    <Link href="/health-profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">
                      Hồ Sơ Sức Khỏe
                    </Link>

                    {/* ROLE_ADMIN: Nút vào trang Quản trị */}
                    {isAdmin && (
                      <Link href="/admin/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-emerald-600 font-semibold hover:bg-emerald-50 transition-colors">
                        <Shield className="w-4 h-4" />
                        Vào trang Quản trị
                      </Link>
                    )}

                    <hr className="my-1 border-gray-100" />

                    {/* Nút Đăng xuất */}
                    <button onClick={handleLogout} disabled={isLoggingOut}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 transition-colors disabled:opacity-50">
                      {isLoggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                      {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                    </button>
                  </div>
                </div>
              ) : (
                /* KHÔNG có session → Hiện nút Đăng nhập / Đăng ký */
                <Link href="/auth/login">
                  <div className="flex items-center gap-2 text-gray-600 hover:text-emerald-700 transition-all active:scale-95 duration-200">
                    <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="hidden lg:flex flex-col items-start leading-tight">
                      <span className="text-xs text-gray-400 font-medium">Đăng Nhập</span>
                      <span className="text-sm font-semibold text-gray-700">Đăng Ký</span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Mobile Menu */}
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 transition-all active:scale-95 duration-200"
                aria-label="Mở menu">
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="lg:hidden pb-3">
            <div className="relative">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => setIsSearchFocused(true)}
                  placeholder="Tìm tên thuốc, triệu chứng..."
                  className="w-full h-10 pl-4 pr-10 rounded-full border border-gray-200 bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all text-sm text-gray-800 placeholder:text-gray-400" />
                <button type="submit" className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-emerald-600 rounded-full hover:bg-emerald-50 transition-colors">
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
              </form>
              {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden" style={{ zIndex: 9999 }}>
                  <SearchDropdown results={searchResults} isLoading={isSearching} error={searchError} totalResults={totalResults} query={searchQuery} onSelect={handleSelectResult} onViewAll={handleViewAll} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <div className={cn('lg:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-gray-100/80',
          mobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0')}>
          <nav className="container mx-auto px-4 py-4 space-y-1.5 bg-white/60">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}
                className={cn('block px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200',
                  pathname === link.href ? 'bg-emerald-100/80 text-emerald-700' : 'text-gray-600 hover:bg-emerald-50/60 hover:text-emerald-700'
                )}>{link.label}</Link>
            ))}

            <div className="pt-3 border-t border-gray-100">
              {user ? (
                <>
                  <div className="px-4 py-2 mb-2">
                    <p className="text-sm font-semibold text-gray-800">Chào, {user.fullName}</p>
                  </div>
                  {isAdmin && (
                    <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-semibold text-emerald-600 hover:bg-emerald-50/60 transition-colors flex items-center gap-2">
                      <Shield className="w-4 h-4" /> Vào trang Quản trị
                    </Link>
                  )}
                  <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                    className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-center text-red-500 hover:bg-red-50 transition-colors flex items-center justify-center gap-2">
                    <LogOut className="w-4 h-4" /> Đăng xuất
                  </button>
                </>
              ) : (
                <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 rounded-xl text-sm font-semibold text-center bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 transition-all shadow-sm">
                  Đăng Nhập / Đăng Ký
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
