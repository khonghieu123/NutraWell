'use client';

import { useActionState, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Mail, Lock, User, ArrowRight, AlertCircle, Loader2, HeartPulse } from 'lucide-react';
import { registerAction, type AuthActionState } from '@/actions/auth';

const initialState: AuthActionState = { success: false };

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fullNameError = state?.fieldErrors?.fullName?.[0];
  const emailError = state?.fieldErrors?.email?.[0];
  const passwordError = state?.fieldErrors?.password?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="relative bg-white/80 backdrop-blur-xl border border-white/60 p-8 sm:p-10 rounded-3xl shadow-[0_4px_48px_rgba(0,128,128,0.08),0_1px_4px_rgba(0,0,0,0.04)]"
    >
      {/* Top accent bar */}
      <div className="absolute top-0 inset-x-8 h-1 rounded-b-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400" />

      {/* Header with Logo */}
      <div className="text-center mb-9">
        <Link href="/" className="inline-block group">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
            className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/25 mb-5 group-hover:shadow-teal-500/40 group-hover:scale-105 transition-all duration-300"
          >
            <HeartPulse className="w-8 h-8 text-white" />
          </motion.div>
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-slate-800 mb-1.5">
          Tạo Tài Khoản
        </h1>
        <p className="text-slate-500 text-sm">
          Tham gia hệ thống <span className="font-semibold text-teal-600">NutraWell</span>
        </p>
      </div>

      {/* Error Banner */}
      <AnimatePresence>
        {state.error && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 text-red-500" />
              <p className="text-sm font-medium">{state.error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form action={formAction} className="space-y-5">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 ml-0.5">
            Họ và tên
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <User className="h-[18px] w-[18px] text-slate-400" />
            </div>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="block w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 transition-all duration-200"
              placeholder="Nguyễn Văn A"
            />
          </div>
          {fullNameError && <p className="mt-1.5 text-xs text-red-500 ml-0.5">{fullNameError}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 ml-0.5">
            Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Mail className="h-[18px] w-[18px] text-slate-400" />
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="block w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 transition-all duration-200"
              placeholder="nhap@email.com"
            />
          </div>
          {emailError && <p className="mt-1.5 text-xs text-red-500 ml-0.5">{emailError}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 ml-0.5">
            Mật khẩu
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Lock className="h-[18px] w-[18px] text-slate-400" />
            </div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="block w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 transition-all duration-200"
              placeholder="Tối thiểu 8 ký tự"
            />
          </div>
          {passwordError && <p className="mt-1.5 text-xs text-red-500 ml-0.5">{passwordError}</p>}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="relative w-full h-12 mt-1 overflow-hidden rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold text-sm shadow-md shadow-teal-500/20 hover:shadow-lg hover:shadow-teal-500/30 hover:from-teal-600 hover:to-emerald-600 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out" />
          <span className="relative flex items-center justify-center gap-2">
            {isPending ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <span>Đăng Ký</span>
                <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </span>
        </button>
      </form>

      {/* Footer */}
      <div className="mt-7 text-center">
        <p className="text-sm text-slate-500">
          Đã có tài khoản?{' '}
          <Link
            href="/auth/login"
            className="font-semibold text-teal-600 hover:text-teal-700 transition-colors"
          >
            Đăng nhập
          </Link>
        </p>
      </div>

      {/* Terms footer */}
      <div className="mt-5 pt-4 border-t border-slate-100 text-center">
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Bằng việc đăng ký, bạn đồng ý với{' '}
          <span className="text-teal-600 cursor-pointer hover:underline">Điều khoản dịch vụ</span>
          {' '}và{' '}
          <span className="text-teal-600 cursor-pointer hover:underline">Chính sách bảo mật</span>.
          <br />
          <span className="text-slate-300">© 2026 NutraWell Health Technologies</span>
        </p>
      </div>
    </motion.div>
  );
}
