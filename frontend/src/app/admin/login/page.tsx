// app/admin/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Command,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Fingerprint,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isFocused, setIsFocused] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'Email không được để trống';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Vui lòng nhập email hợp lệ';
    }

    if (!password) {
      newErrors.password = 'Mật khẩu không được để trống';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    clearError();
    const success = await login(email, password);

    if (success) {
      // Kiểm tra quyền admin trước khi chuyển hướng
      const authState = useAuthStore.getState();
      if (authState.user?.role === 'ROLE_ADMIN' || authState.user?.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        // Người dùng không có quyền admin
        useAuthStore.getState().logout();
        setFormErrors({ email: 'Tài khoản không có quyền quản trị viên' });
      }
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setFormErrors((prev) => ({ ...prev, email: undefined }));
    clearError();
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setFormErrors((prev) => ({ ...prev, password: undefined }));
    clearError();
  };

  return (
    <div className="min-h-screen bg-slate-950 relative flex items-center justify-center overflow-hidden">
      {/* ── Ambient Background ── */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-0 left-1/4 h-[600px] w-[600px] rounded-full bg-emerald-500/[0.08] blur-[180px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] rounded-full bg-teal-500/[0.06] blur-[160px] animate-pulse [animation-delay:3s]" />
        <div className="absolute top-1/2 left-0 h-[400px] w-[400px] rounded-full bg-cyan-500/[0.05] blur-[140px] animate-pulse [animation-delay:6s]" />

        {/* Hexagonal grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(16, 185, 129, 0.3) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Scan line effect */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(16, 185, 129, 0.1) 2px, rgba(16, 185, 129, 0.1) 4px)`,
          }}
        />
      </div>

      {/* ── Main Card ── */}
      <div className="relative z-10 w-full max-w-[460px] mx-4">
        {/* Glow behind card */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-cyan-500/20 blur-xl opacity-60" />

        <div className="relative bg-slate-900/70 backdrop-blur-2xl rounded-3xl border border-white/[0.08] shadow-2xl shadow-emerald-900/20 overflow-hidden">
          {/* Decorative top strip */}
          <div className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />

          <div className="p-10">
            {/* ── Header ── */}
            <div className="text-center mb-10">
              {/* Logo */}
              <div className="inline-flex relative mb-6">
                <div className="absolute inset-0 animate-pulse rounded-2xl bg-emerald-500/30 blur-2xl scale-150" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-xl shadow-emerald-500/30 ring-1 ring-white/20">
                  <Command className="h-8 w-8 text-white" />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-white tracking-tight">
                Chào Mừng Trở Lại
              </h1>
              <p className="text-sm text-slate-400 mt-2 max-w-[280px] mx-auto leading-relaxed">
                Đăng nhập vào Bảng Điều Khiển Quản Trị NutraWell để quản lý hệ thống
              </p>

              {/* Security badge */}
              <div className="inline-flex items-center gap-1.5 mt-4 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-[11px] font-medium text-emerald-400 uppercase tracking-wider">
                  Mã Hóa SSL 256-bit
                </span>
              </div>
            </div>

            {/* ── Thông báo lỗi ── */}
            {(error || formErrors.email || formErrors.password) && (
              <div className="mb-5 flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-400">
                  {error || formErrors.email || formErrors.password}
                </div>
              </div>
            )}

            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="h-3 w-3" />
                  Địa Chỉ Email
                </label>
                <div
                  className={cn(
                    'relative group rounded-xl border transition-all duration-300',
                    formErrors.email
                      ? 'border-red-500/40 bg-red-500/[0.04]'
                      : isFocused === 'email'
                      ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/10 bg-white/[0.06]'
                      : 'border-white/[0.08] bg-white/[0.03] hover:border-white/[0.15]'
                  )}
                >
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={handleEmailChange}
                    onFocus={() => setIsFocused('email')}
                    onBlur={() => setIsFocused(null)}
                    placeholder="admin@nutrawell.com"
                    autoComplete="off"
                    className="w-full px-4 py-3.5 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
                    disabled={isLoading}
                  />
                  {isFocused === 'email' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Sparkles className="h-4 w-4 text-emerald-400/60 animate-pulse" />
                    </div>
                  )}
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="h-3 w-3" />
                  Mật Khẩu
                </label>
                <div
                  className={cn(
                    'relative group rounded-xl border transition-all duration-300',
                    formErrors.password
                      ? 'border-red-500/40 bg-red-500/[0.04]'
                      : isFocused === 'password'
                      ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/10 bg-white/[0.06]'
                      : 'border-white/[0.08] bg-white/[0.03] hover:border-white/[0.15]'
                  )}
                >
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={handlePasswordChange}
                    onFocus={() => setIsFocused('password')}
                    onBlur={() => setIsFocused(null)}
                    placeholder="••••••••••"
                    autoComplete="new-password"
                    className="w-full px-4 py-3.5 pr-12 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-white/[0.04] transition-all"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      id="remember-me"
                    />
                    <div className="h-4 w-4 rounded-[5px] border border-white/[0.15] bg-white/[0.04] peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-all flex items-center justify-center">
                      <svg
                        className="h-2.5 w-2.5 text-white opacity-0 peer-checked:opacity-100"
                        viewBox="0 0 12 12"
                        fill="none"
                      >
                        <path
                          d="M2 6L5 9L10 3"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                    Ghi nhớ thiết bị này
                  </span>
                </label>
                <button
                  type="button"
                  className="text-xs text-emerald-400/80 hover:text-emerald-300 transition-colors font-medium"
                >
                  Quên mật khẩu?
                </button>
              </div>

              {/* Submit Button */}
              <button
                id="login-submit"
                type="submit"
                disabled={isLoading}
                className="group relative w-full py-3.5 rounded-xl font-semibold text-sm text-white overflow-hidden transition-all duration-300 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {/* Button background */}
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 transition-all group-hover:from-emerald-400 group-hover:to-teal-400" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-emerald-400 to-cyan-400" />

                {/* Shimmer effect */}
                {!isLoading && (
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                )}

                {/* Shadow */}
                <div className="absolute inset-x-4 -bottom-2 h-6 bg-emerald-500/40 blur-xl rounded-full group-hover:bg-emerald-400/50 transition-colors" />

                <span className="relative flex items-center justify-center gap-2">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang xác thực...
                    </>
                  ) : (
                    <>
                      Đăng Nhập Quản Trị
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
              </button>

              {/* Biometric Option */}
              <button
                type="button"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-white/[0.08] text-slate-400 hover:text-white hover:bg-white/[0.04] hover:border-white/[0.15] transition-all text-sm disabled:opacity-50"
              >
                <Fingerprint className="h-4 w-4 text-emerald-400/70" />
                <span className="font-medium">Đăng nhập bằng sinh trắc học</span>
              </button>
            </form>

            {/* ── Footer ── */}
            <div className="mt-8 pt-6 border-t border-white/[0.06] text-center">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Được bảo vệ bởi hệ thống bảo mật cấp doanh nghiệp.
                <br />
                <span className="text-slate-600">
                  © 2026 NutraWell Health Technologies
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom floating badge */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/50 backdrop-blur-xl border border-white/[0.06]">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
            <span className="text-[11px] text-slate-400 font-medium">
              Trạng thái hệ thống: Tất cả dịch vụ hoạt động bình thường
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
