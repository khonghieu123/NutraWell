'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { fetchPublicCampaigns, type PublicCampaign } from '@/lib/campaign-api';
import { Shield, Sparkles, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PharmacyHero() {
  const [campaigns, setCampaigns] = useState<PublicCampaign[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch campaigns from backend
  useEffect(() => {
    fetchPublicCampaigns().then((data) => {
      // Sắp xếp để các chiến dịch có banner hiển thị lên trước
      const activeBanners = data.filter((c) => c.status === 'ACTIVE' && c.bannerColor);
      setCampaigns(activeBanners);
    });
  }, []);

  // Premium default fallback banners if no active campaign is configured in Admin
  const defaultBanners = [
    {
      id: 'default-1',
      title: 'Hệ Thống Y Tế & Thực Phẩm Chức Năng Cát Tường',
      description: 'Chuyên cung cấp dược phẩm, thực phẩm chức năng chính hãng đạt tiêu chuẩn GPP. Hỗ trợ tư vấn sức khỏe ứng dụng AI cá nhân hóa.',
      bannerColor: 'from-emerald-600 via-teal-600 to-emerald-700',
      isDefault: true,
      tag: 'Tiêu Chuẩn Quốc Tế GPP',
      image: '/hero-product.png',
      linkUrl: '/products'
    },
    {
      id: 'default-2',
      title: 'Trợ Lý Sức Khỏe AI — Khám Phá Thể Trạng Riêng Biệt',
      description: 'Phân tích chỉ số cơ thể, đánh giá nguy cơ dị ứng và nhận đề xuất thực phẩm bảo vệ sức khỏe tối ưu từ mô hình trí tuệ nhân tạo.',
      bannerColor: 'from-indigo-600 via-violet-600 to-purple-700',
      isDefault: true,
      tag: 'Cá Nhân Hóa Bằng AI',
      image: '/ai-service.png',
      linkUrl: '/health-profile'
    },
    {
      id: 'default-3',
      title: 'Ưu Đãi Đặc Quyền — Chăm Sóc Sức Khỏe Gia Đình',
      description: 'Đăng ký tài khoản ngay hôm nay để nhận voucher giảm giá lên đến 30% cho lần mua hàng đầu tiên cùng đặc quyền giao hàng siêu tốc.',
      bannerColor: 'from-amber-500 via-orange-600 to-rose-600',
      isDefault: true,
      tag: 'Ưu Đãi Đặc Biệt',
      image: '/promo-banner.png',
      linkUrl: '/products'
    }
  ];

  const slides = campaigns.length > 0 ? campaigns : defaultBanners;

  // Auto-play cycling mechanism
  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isHovered) {
      startTimer();
    } else {
      stopTimer();
    }
    return () => stopTimer();
  }, [isHovered, slides.length]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const activeSlide = slides[currentIndex];
  const isGradient = activeSlide.bannerColor?.startsWith('from-');
  const hasImage = activeSlide.bannerColor && !isGradient;

  // Background Styles
  const bgStyle = hasImage 
    ? { backgroundImage: `url(${activeSlide.bannerColor})`, backgroundSize: 'cover', backgroundPosition: 'center' } 
    : {};
  
  const gradientClass = isGradient 
    ? activeSlide.bannerColor 
    : 'from-emerald-600 via-teal-600 to-emerald-700';

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full overflow-hidden rounded-[36px] min-h-[500px] lg:min-h-[550px] bg-slate-950 shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-white/5 transition-all duration-700 group/hero"
    >
      {/* Dynamic Background Slide Wrapper */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={cn(
            "absolute inset-0 transition-all duration-700",
            !hasImage && `bg-gradient-to-br ${gradientClass}`
          )}
          style={bgStyle}
        >
          {/* Subtle Dark Overlays for custom image/gradient backgrounds to keep text readable */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/60 to-transparent z-0" />
          
          {/* Visual Grid Decorative Elements */}
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none mix-blend-overlay" />
          
          {/* Soft background glows */}
          <div className="absolute top-0 right-0 w-[45%] h-[60%] rounded-full bg-emerald-400/10 blur-[130px] pointer-events-none animate-pulse" />
          <div className="absolute -bottom-10 left-1/3 w-[30%] h-[40%] rounded-full bg-teal-400/10 blur-[120px] pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Slide Content */}
      <div className="container mx-auto relative z-10 min-h-[500px] lg:min-h-[550px] flex items-center px-8 sm:px-12 lg:px-16 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center w-full">
          
          {/* Left Text Column */}
          <div className="md:col-span-7 space-y-6 lg:space-y-7 max-w-[650px] text-left">
            <AnimatePresence mode="wait">
              <motion.span
                key={`tag-${currentIndex}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4 }}
                className="px-4 py-2 rounded-full text-xs font-extrabold tracking-wider uppercase inline-flex items-center gap-2 border border-white/20 bg-white/10 text-emerald-100 shadow-xl backdrop-blur-md"
              >
                <Sparkles className="w-4 h-4 text-emerald-300 animate-spin-slow" />
                {'tag' in activeSlide ? activeSlide.tag : ('isDefault' in activeSlide ? 'Đặc Quyền Cát Tường' : 'Chiến Dịch Tiếp Thị')}
              </motion.span>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.h1
                key={`title-${currentIndex}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="text-[32px] sm:text-[40px] lg:text-[48px] xl:text-[54px] font-black text-white leading-[1.15] tracking-tight drop-shadow-xl"
              >
                {activeSlide.title}
              </motion.h1>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {activeSlide.description && (
                <motion.p
                  key={`desc-${currentIndex}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-slate-200/90 text-base sm:text-lg lg:text-[19px] font-medium leading-relaxed drop-shadow-lg"
                >
                  {activeSlide.description}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="pt-2 flex flex-wrap gap-4"
            >
              <Link
                href={'productId' in activeSlide && activeSlide.productId ? `/products?id=${activeSlide.productId}` : ('linkUrl' in activeSlide ? (activeSlide.linkUrl as string) : '/products')}
                className="bg-white hover:bg-emerald-50 text-emerald-950 px-8 py-4 rounded-2xl font-extrabold shadow-lg shadow-black/20 hover:shadow-emerald-500/10 hover:-translate-y-0.5 transition-all text-center text-sm lg:text-base flex items-center justify-center gap-2 group"
              >
                Khám Phá Ngay
                <ArrowRight className="w-4 h-4 text-emerald-900 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/health-profile"
                className="px-8 py-4 rounded-2xl font-extrabold transition-all text-center border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:-translate-y-0.5 text-sm lg:text-base backdrop-blur-md"
              >
                Tư Vấn Online AI
              </Link>
            </motion.div>
          </div>

          {/* Right Image Column - Modern floating card */}
          <div className="hidden md:col-span-5 md:flex items-center justify-center lg:justify-end relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={`image-${currentIndex}`}
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: -20 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative w-full max-w-[420px]"
              >
                <motion.div
                  animate={{ y: [-6, 6, -6] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative"
                >
                  {/* Decorative glass holder container */}
                  <div className="relative aspect-[16/11] rounded-[28px] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.4)] border border-white/15 bg-white/5 backdrop-blur-md group-hover/hero:border-white/25 transition-all duration-300">
                    <Image
                      src={'image' in activeSlide ? (activeSlide.image as string) : '/hero-product.png'}
                      alt={activeSlide.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-cover opacity-90 transition-transform duration-700 group-hover/hero:scale-105"
                      priority
                      onError={(e) => {
                        // Fallback image source if missing
                        const target = e.target as HTMLImageElement;
                        target.src = '/hero-product.png';
                      }}
                    />
                    {/* Glass gradient overlay blending */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Dynamic Floating Trust Tag */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.4, type: 'spring' }}
                    className="absolute -bottom-6 -left-6 bg-slate-900/90 backdrop-blur-xl p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-3.5 z-20 hover:border-emerald-500/30 transition-colors"
                  >
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
                      <Shield className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="pr-2">
                      <p className="text-[10px] text-emerald-300/70 font-bold uppercase tracking-wider mb-0.5">Cam kết sức khỏe</p>
                      <p className="text-[13px] font-black text-white">100% Chính Hãng GPP</p>
                    </div>
                  </motion.div>

                  {/* Aesthetic backgrounds */}
                  <div 
                    className="absolute -z-10 -top-6 -right-6 w-24 h-24 opacity-30" 
                    style={{ backgroundImage: 'radial-gradient(#34D399 2px, transparent 2px)', backgroundSize: '12px 12px' }} 
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* Manual Sliding Left/Right Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-white/10 bg-black/20 hover:bg-black/40 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover/hero:opacity-100 transition-all duration-300 transform -translate-x-4 group-hover/hero:translate-x-0 z-30"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-white/10 bg-black/20 hover:bg-black/40 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover/hero:opacity-100 transition-all duration-300 transform translate-x-4 group-hover/hero:translate-x-0 z-30"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Bottom Center Indicator Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-30">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "h-2.5 rounded-full transition-all duration-300",
                currentIndex === index 
                  ? "w-8 bg-white" 
                  : "w-2.5 bg-white/40 hover:bg-white/60"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
