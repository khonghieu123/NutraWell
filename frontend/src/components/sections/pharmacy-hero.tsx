'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function PharmacyHero() {
  return (
    <div className="bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-900 mb-6 overflow-hidden relative rounded-[30px] mx-2 mt-2 shadow-lg">
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay"></div>
      <div className="container mx-auto relative z-10">
        <div className="flex flex-col md:flex-row items-center pt-12 pb-16 px-4 gap-8">
          <div className="flex-1 space-y-5 max-w-xl relative z-10">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-400/20 text-emerald-100 border border-emerald-400/30 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase inline-flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 relative"><span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping"></span></span>
              Hệ Thống Nhà Thuốc Chuẩn GPP
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight drop-shadow-md"
            >
              Sức Khỏe Của Bạn, <br />
              <span className="text-emerald-300">Trách Nhiệm Của Chúng Tôi</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-emerald-50 md:text-lg font-medium opacity-90 max-w-lg"
            >
              Cung cấp thuốc kê đơn, thực phẩm chức năng và vật tư y tế chính hãng 100% với giá tốt nhất thị trường.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="pt-4 flex flex-wrap gap-4"
            >
              <Link href="/products" className="bg-white text-emerald-900 px-8 py-4 rounded-xl font-extrabold shadow-[0_10px_30px_rgba(255,255,255,0.2)] hover:shadow-[0_15px_40px_rgba(255,255,255,0.3)] hover:-translate-y-1 hover:bg-emerald-50 transition-all text-center border border-white">
                Mua Thuốc Ngay
              </Link>
              <Link href="/health-profile" className="bg-emerald-800/50 text-white border border-emerald-400/30 backdrop-blur-md px-8 py-4 rounded-xl font-bold hover:bg-emerald-700/50 hover:border-emerald-300 hover:shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all text-center">
                Tư Vấn Online AI
              </Link>
            </motion.div>
          </div>
          
          {/* 3D Floating Hero Container */}
          <div className="flex-1 w-full relative h-[350px] md:h-[400px] perspective-1000" style={{ perspective: 1000 }}>
            <motion.div 
              animate={{ 
                y: [-10, 10, -10],
                rotateX: [2, -2, 2],
                rotateY: [-5, 5, -5]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className="absolute inset-0 max-w-md mx-auto h-full flex items-center justify-center p-4"
            >
              {/* Product Card with 3D layers */}
              <div className="relative w-full h-full bg-gradient-to-br from-emerald-100/90 to-white/90 backdrop-blur-md rounded-[3rem] border-4 border-emerald-300/30 shadow-[0_30px_60px_rgba(0,0,0,0.2)] flex items-center justify-center overflow-hidden">
                {/* 3D Pattern Background */}
                <motion.div 
                  className="absolute inset-0 opacity-20" 
                  style={{ 
                    backgroundImage: 'radial-gradient(#10B981 2px, transparent 2px)', 
                    backgroundSize: '20px 20px',
                    transform: 'translateZ(-20px)'
                  }} 
                />
                
                {/* 3D Shimmer Sweep */}
                <motion.div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0.2) 50%, transparent 55%)',
                    transform: 'translateZ(30px)' // Pops out relative to background
                  }}
                  animate={{ x: ['-200%', '200%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                />

                {/* The main product image */}
                <Image 
                  src="/hero-product.png" 
                  alt="Sản phẩm y tế chính hãng" 
                  fill
                  className="object-contain p-8 drop-shadow-2xl mix-blend-multiply"
                  style={{ transform: 'translateZ(60px) scale(1.1)' }}
                />

                {/* Floating "Approved" 3D badge */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8, type: "spring" }}
                  className="absolute bottom-8 right-6 bg-emerald-500 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-[0_10px_20px_rgba(16,185,129,0.3)] flex items-center gap-2 border border-emerald-400"
                  style={{ transform: 'translateZ(90px)' }}
                >
                  <span className="bg-white text-emerald-500 rounded-full w-4 h-4 flex items-center justify-center text-[10px]">✓</span> Chính hãng 100%
                </motion.div>
              </div>
              
              {/* 3D Floor Shadow */}
              <motion.div 
                className="absolute -bottom-8 w-3/4 h-8 bg-black/10 blur-xl rounded-full"
                animate={{ 
                  scale: [1, 0.9, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{ 
                  duration: 6, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                style={{ transform: 'rotateX(80deg)' }}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
