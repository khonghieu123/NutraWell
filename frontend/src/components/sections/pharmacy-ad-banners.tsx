'use client';
import { motion } from 'framer-motion';

export function PharmacyAdBanners() {
  return (
    <>
      <motion.div 
        initial={{ opacity: 0, x: -50, rotateY: 30 }}
        animate={{ opacity: 1, x: 0, rotateY: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
        style={{ perspective: 1000 }}
        className="hidden xl:flex fixed left-2 2xl:left-6 top-1/2 -translate-y-1/2 w-[140px] 2xl:w-[160px] h-[450px] 2xl:h-[500px] bg-white border border-gray-100 rounded-2xl shadow-[0_20px_50px_rgba(37,99,235,0.15)] items-center justify-center text-center p-4 z-40 overflow-hidden group cursor-pointer"
      >
        {/* Subtle 3D shine */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white to-transparent opacity-0 group-hover:opacity-100 -translate-x-full group-hover:translate-x-full transition-all duration-1000 z-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-white opacity-50 group-hover:opacity-100 transition-opacity"></div>
        <div className="relative z-10 flex flex-col items-center gap-4 w-full h-full justify-center">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Banner Phụ Trợ</span>
          <div className="w-full flex-1 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 gap-2">
             <span className="text-2xl">📢</span>
             <span className="text-[10px]">Khu vực dành cho quảng cáo</span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, x: 50, rotateY: -30 }}
        animate={{ opacity: 1, x: 0, rotateY: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
        style={{ perspective: 1000 }}
        className="hidden xl:flex fixed right-2 2xl:right-6 top-1/2 -translate-y-1/2 w-[140px] 2xl:w-[160px] h-[450px] 2xl:h-[500px] bg-white border border-gray-100 rounded-2xl shadow-[0_20px_50px_rgba(37,99,235,0.15)] items-center justify-center text-center p-4 z-40 overflow-hidden group cursor-pointer"
      >
        <motion.div 
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white to-transparent opacity-0 group-hover:opacity-100 -translate-x-full group-hover:translate-x-full transition-all duration-1000 z-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-white opacity-50 group-hover:opacity-100 transition-opacity"></div>
        <div className="relative z-10 flex flex-col items-center gap-4 w-full h-full justify-center">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Banner Phụ Trợ</span>
          <div className="w-full flex-1 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 gap-2">
             <span className="text-2xl">💰</span>
             <span className="text-[10px]">Khu vực dành cho quảng cáo</span>
          </div>
        </div>
      </motion.div>
    </>
  );
}
