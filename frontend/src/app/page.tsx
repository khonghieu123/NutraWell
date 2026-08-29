'use client';

import { MainLayout } from '@/components/layout';
import { PharmacyHero } from '@/components/sections/pharmacy-hero';
import { PharmacyCategories } from '@/components/sections/pharmacy-categories';
import { PharmacyProductGrid } from '@/components/sections/pharmacy-product-grid';
import { PharmacyFeatures } from '@/components/sections/pharmacy-features';
import { PharmacyBrands } from '@/components/sections/pharmacy-brands';
import { PharmacyHealthTips } from '@/components/sections/pharmacy-health-tips';
import { Footer } from '@/components/layout/footer';
import { motion } from 'framer-motion';
import { Sparkles, Gift, Percent, Clock, ArrowRight, Shield, Truck, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchPublicCampaigns, type PublicCampaign } from '@/lib/campaign-api';

// ==================== Promotion Sidebar ====================

function PromotionSidebar({ side }: { side: 'left' | 'right' }) {
  const [campaigns, setCampaigns] = useState<PublicCampaign[]>([]);
  
  useEffect(() => {
    fetchPublicCampaigns().then(setCampaigns);
  }, []);

  const flashSales = campaigns.filter(c => c.discount && c.discount > 0 && c.status === 'ACTIVE').slice(0, 3);
  const promoCampaigns = campaigns.filter(c => (!c.discount || c.discount === 0) && c.status === 'ACTIVE').slice(0, 3);

  if (side === 'left') {
    return (
      <aside className="hidden xl:block w-[240px] flex-shrink-0 pt-0">
        <div className="sticky top-24 space-y-4">
          {/* Flash Sale Card */}
          {flashSales.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl overflow-hidden border border-emerald-200/60 bg-gradient-to-b from-white to-emerald-50/50 shadow-lg shadow-emerald-100/30"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                  animate={{ x: ['-200%', '200%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
                <div className="flex items-center gap-2 relative z-10">
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span className="text-sm font-bold text-white tracking-wide">FLASH SALE</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 relative z-10">
                  <Clock className="w-3 h-3 text-emerald-200" />
                  <span className="text-xs text-emerald-100 font-medium">Kết thúc trong 02:45:30</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {flashSales.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="bg-white rounded-xl p-3 border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-700 group-hover:text-emerald-700 transition-colors leading-tight">
                        {item.productName || item.title}
                      </span>
                      <span className="text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-md flex-shrink-0">
                        -{item.discount}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.originalPrice && (
                        <span className="text-[11px] text-slate-400 line-through">
                          {item.originalPrice.toLocaleString('vi-VN')}₫
                        </span>
                      )}
                      <span className="text-sm font-bold text-emerald-600">
                        {item.salePrice ? item.salePrice.toLocaleString('vi-VN') : (item.originalPrice ? (item.originalPrice * (1 - (item.discount || 0) / 100)).toLocaleString('vi-VN') : 0)}₫
                      </span>
                    </div>
                  </motion.div>
                ))}

                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 py-2 rounded-lg hover:bg-emerald-50 transition-colors"
                >
                  Xem tất cả
                  <ArrowRight className="w-3 h-3" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm p-4 space-y-3"
          >
            {[
              { icon: Shield, text: 'Chính hãng 100%', color: 'emerald' },
              { icon: Truck, text: 'Giao hàng miễn phí', color: 'blue' },
              { icon: Star, text: 'Đánh giá 4.9/5', color: 'amber' },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    badge.color === 'emerald'
                      ? 'bg-emerald-100 text-emerald-600'
                      : badge.color === 'blue'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-amber-100 text-amber-600'
                  }`}
                >
                  <badge.icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-600">{badge.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </aside>
    );
  }

  // Right sidebar
  return (
    <aside className="hidden xl:block w-[240px] flex-shrink-0 pt-0">
      <div className="sticky top-24 space-y-4">
        {/* Gift / Promo Card */}
        {promoCampaigns.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl overflow-hidden border border-teal-200/60 bg-gradient-to-b from-white to-teal-50/50 shadow-lg shadow-teal-100/30"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-3 relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ['-200%', '200%'] }}
                transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 1.5 }}
              />
              <div className="flex items-center gap-2 relative z-10">
                <Gift className="w-4 h-4 text-teal-200" />
                <span className="text-sm font-bold text-white tracking-wide">ƯU ĐÃI HÔM NAY</span>
              </div>
            </div>

            {/* Promotions */}
            <div className="p-4 space-y-3">
              {promoCampaigns.map((promo, i) => (
                <motion.div
                  key={promo.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-center gap-3 bg-white rounded-xl p-3 border border-slate-100 hover:border-teal-200 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 bg-teal-100 text-teal-500">
                    <Gift className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-700 block truncate" title={promo.title}>{promo.title}</span>
                    <span className="text-[11px] text-slate-400 line-clamp-1" title={promo.description}>{promo.description}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Health Tips Mini Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl border border-indigo-200/40 bg-gradient-to-br from-indigo-50/80 to-violet-50/60 backdrop-blur-sm p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <span className="text-xs font-bold text-indigo-700">Mẹo Sức Khỏe</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
            Uống đủ 2L nước mỗi ngày giúp cải thiện làn da và tăng cường hệ miễn dịch. 💧
          </p>
          <button className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
            Đọc thêm
            <ArrowRight className="w-3 h-3" />
          </button>
        </motion.div>
      </div>
    </aside>
  );
}

// ==================== Main Page ====================

export default function HomePage(): React.JSX.Element {
  return (
    <MainLayout hideFooter>
      <main className="bg-transparent min-h-screen pb-16 relative w-full overflow-hidden">
        {/* The global background gradient from globals.css will show through here */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-900/5 to-transparent pointer-events-none"></div>

        <div className="mx-auto flex max-w-[1700px] gap-6 px-4 2xl:px-8 mt-6 relative z-10">
          {/* Trái - Sidebar Quảng cáo */}
          <PromotionSidebar side="left" />

          {/* Nội dung chính */}
          <div className="flex-1 w-full max-w-[1200px] mx-auto shadow-[0_20px_80px_rgba(16,185,129,0.08)] bg-slate-50/80 backdrop-blur-[40px] rounded-[40px] border border-white/80 ring-1 ring-emerald-100/50 overflow-hidden">
            <div className="pt-0">
              <PharmacyHero />
            </div>

            <div className="px-4 md:px-8 mt-2">
              <PharmacyFeatures />
            </div>
            
            <div className="container mx-auto px-4 md:px-8 space-y-10 mt-10 pb-12">
              <PharmacyCategories />
              
              <PharmacyProductGrid 
                title="Sản Phẩm Khuyến Mãi" 
                subtitle="Flash Sale - Giá Sốc Hôm Nay"
                type="sale"
              />
              
              <PharmacyBrands />

              <PharmacyProductGrid 
                title="Thực Phẩm Chức Năng Bán Chạy" 
                type="best-seller"
              />

              <PharmacyHealthTips />
            </div>
          </div>

          {/* Phải - Sidebar Quảng cáo */}
          <PromotionSidebar side="right" />
        </div>
      </main>
      <Footer />
    </MainLayout>
  );
}
