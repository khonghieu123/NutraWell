import { MainLayout } from '@/components/layout';
import { PharmacyHero } from '@/components/sections/pharmacy-hero';
import { PharmacyCategories } from '@/components/sections/pharmacy-categories';
import { PharmacyProductGrid } from '@/components/sections/pharmacy-product-grid';
import { PharmacyFeatures } from '@/components/sections/pharmacy-features';
import { PharmacyBrands } from '@/components/sections/pharmacy-brands';
import { PharmacyHealthTips } from '@/components/sections/pharmacy-health-tips';
import { Footer } from '@/components/layout/footer';

export default function HomePage(): React.JSX.Element {
  return (
    <MainLayout hideFooter>
      <main className="bg-transparent min-h-screen pb-16 relative w-full overflow-hidden">
        {/* The global background gradient from globals.css will show through here */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-900/5 to-transparent pointer-events-none"></div>

        <div className="mx-auto flex max-w-[1700px] gap-8 px-4 2xl:px-8 mt-6 relative z-10">
          {/* Trái - Banner Quảng cáo */}
          <aside className="hidden xl:block w-[240px] flex-shrink-0 pt-0 perspective-1000">
            <div className="sticky top-24 h-[550px] rounded-[30px] border border-white/60 bg-gradient-to-b from-emerald-100/50 to-white/60 backdrop-blur-xl flex flex-col items-center justify-center text-center p-6 transition-all hover:bg-white/80 hover:border-emerald-300 shadow-[0_20px_40px_rgba(16,185,129,0.05)] group ring-1 ring-emerald-500/10"
                 style={{ transformStyle: 'preserve-3d', transform: 'rotateY(5deg) translateZ(0px)' }}>
              <div className="w-16 h-16 mb-4 rounded-full bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform" style={{ transform: 'translateZ(20px)' }}>
                <span className="text-2xl">📢</span>
              </div>
              <span className="text-emerald-800 font-bold text-lg mb-2" style={{ transform: 'translateZ(30px)' }}>Khuyến Mãi Tháng 4</span>
              <span className="text-sm text-emerald-600/70 font-medium" style={{ transform: 'translateZ(10px)' }}>Giảm đến 50%</span>
            </div>
          </aside>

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

          {/* Phải - Banner Quảng cáo */}
          <aside className="hidden xl:block w-[240px] flex-shrink-0 pt-0 perspective-1000">
            <div className="sticky top-24 h-[550px] rounded-[30px] border border-white/60 bg-gradient-to-b from-teal-100/50 to-white/60 backdrop-blur-xl flex flex-col items-center justify-center text-center p-6 transition-all hover:bg-white/80 hover:border-teal-300 shadow-[0_20px_40px_rgba(6,182,212,0.05)] group ring-1 ring-teal-500/10"
                 style={{ transformStyle: 'preserve-3d', transform: 'rotateY(-5deg) translateZ(0px)' }}>
              <div className="w-16 h-16 mb-4 rounded-full bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform" style={{ transform: 'translateZ(20px)' }}>
                <span className="text-2xl">🎁</span>
              </div>
              <span className="text-emerald-800 font-bold text-lg mb-2" style={{ transform: 'translateZ(30px)' }}>Quà Tặng Cho Bạn</span>
              <span className="text-sm text-emerald-600/70 font-medium" style={{ transform: 'translateZ(10px)' }}>Cập nhật mỗi ngày</span>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </MainLayout>
  );
}
