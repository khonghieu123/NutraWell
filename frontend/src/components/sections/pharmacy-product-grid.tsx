import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

interface PharmacyProductGridProps {
  title: string;
  subtitle?: string;
  type?: 'sale' | 'best-seller' | 'normal';
}

export function PharmacyProductGrid({ title, subtitle, type = 'normal' }: PharmacyProductGridProps) {
  // Mock products list based on pharmacy theme
  const products = [
    { name: 'Panadol Extra Giảm Đau (Đỏ)', price: 120000, oldPrice: 150000, unit: 'Hộp 15 vỉ x 10 viên', image: '/hero-product.png', tag: '-20%' },
    { name: 'Vitamin C 1000mg Tăng Đề Kháng', price: 185000, oldPrice: null, unit: 'Gói 60 viên', image: '/hero-product.png', tag: 'Bán Chạy' },
    { name: 'Nước Muối Sinh Lý Natri Clorid 0.9%', price: 5000, oldPrice: 6500, unit: 'Chai 500ml', image: '/hero-product.png', tag: '-15%' },
    { name: 'Viên Ngậm Dịu Ho Bảo Thanh', price: 35000, oldPrice: null, unit: 'Hộp 100 viên', image: '/hero-product.png', tag: null },
    { name: 'Sữa Bột Ensure Gold Vanilla', price: 780000, oldPrice: 850000, unit: 'Lon 850g', image: '/hero-product.png', tag: '-8%' },
  ];

  return (
    <div className={`rounded-[2.5rem] p-5 md:p-8 mb-8 backdrop-blur-xl ${type === 'sale' ? 'bg-gradient-to-br from-red-100 to-orange-50 border border-red-200/50 shadow-[0_20px_40px_rgba(239,68,68,0.08)] relative overflow-hidden ring-1 ring-red-100' : 'bg-gradient-to-br from-emerald-100 to-teal-50 shadow-[0_8px_30px_rgba(16,185,129,0.04)] border border-emerald-100 relative ring-1 ring-emerald-500/10'}`}>
      {type === 'sale' && <div className="absolute top-0 right-0 w-64 h-64 bg-red-400/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>}
      {type !== 'sale' && <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-[80px] -translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>}
      
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-emerald-900/5 pb-5">
        <div className="relative z-10">
          <h2 className={`text-xl md:text-3xl font-extrabold flex items-center gap-3 tracking-tight ${type === 'sale' ? 'text-red-600' : 'text-slate-800'}`}>
            {type === 'sale' ? (
               <span className="text-red-500 animate-pulse text-2xl drop-shadow-md">⚡</span>
            ) : (
               <span className="w-2.5 h-8 bg-gradient-to-b from-emerald-400 to-teal-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"></span>
            )}
            {title}
          </h2>
          {subtitle && <p className={`text-sm mt-1 mb-2 font-medium ${type === 'sale' ? 'text-red-500/80' : 'text-gray-500'}`}>{subtitle}</p>}
        </div>
        <Link href="/products" className="text-primary hover:text-primary-hover font-semibold text-sm hover:underline flex items-center gap-1 bg-primary/5 px-4 py-2 rounded-full">
          Xem tất cả <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>

      <div className="flex overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 lg:grid-cols-5 gap-5 md:gap-6 snap-x hide-scroll" style={{ perspective: 1200 }}>
        {products.map((product, idx) => (
          <div 
            key={idx} 
            className="min-w-[200px] max-w-[220px] md:min-w-0 md:max-w-none snap-start group flex flex-col rounded-3xl p-1 relative"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* 3D Depth Shadow & Gradient Border on Hover */}
            <div className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-all duration-500 z-0 bg-gradient-to-b ${type === 'sale' ? 'from-red-300 to-orange-300' : 'from-emerald-300 to-teal-300'} blur-[2px]`}></div>
            <div className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0 ${type === 'sale' ? 'shadow-[0_20px_40px_-5px_rgba(239,68,68,0.3)]' : 'shadow-[0_20px_40px_-5px_rgba(16,185,129,0.25)]'}`}></div>
            
            <div className="relative z-10 flex flex-col h-full bg-white rounded-[22px] p-4 transform transition-transform duration-500 group-hover:-translate-y-3 group-hover:scale-[1.03] group-hover:rotate-x-[2deg] group-hover:-rotate-y-[2deg] border border-slate-100 shadow-[0_8px_20px_rgba(0,0,0,0.04)] overflow-hidden">
              {/* Soft reflection line inside card */}
              <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-80 pointer-events-none"></div>

              {product.tag && (
                <div className={`absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-[11px] font-extrabold text-white shadow-md ${product.tag.includes('-') ? 'bg-gradient-to-r from-red-500 to-rose-400' : 'bg-gradient-to-r from-orange-500 to-amber-400'}`}>
                  {product.tag}
                </div>
              )}
              <Link href="/products" className="flex-1 flex flex-col relative z-10">
                <div className="relative w-full aspect-square mb-4 bg-gradient-to-b from-slate-50 to-white rounded-2xl group-hover:from-transparent transition-colors flex items-center justify-center p-2">
                  <Image 
                    src={product.image} 
                    alt={product.name}
                    fill
                    className="object-contain p-2 group-hover:scale-110 group-hover:drop-shadow-[0_20px_20px_rgba(0,0,0,0.15)] transition-all duration-500 mix-blend-multiply"
                    style={{ transform: 'translateZ(30px)' }}
                  />
                </div>
                <h3 className="text-sm md:text-base font-bold text-slate-800 line-clamp-2 leading-relaxed min-h-[46px] group-hover:text-emerald-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-xs font-medium text-slate-500 mt-1.5 mb-3 line-clamp-1">{product.unit}</p>
                
                <div className="mt-auto">
                  <div className="flex flex-col">
                    {product.oldPrice && (
                      <span className="text-xs text-slate-400 line-through decoration-slate-300 font-medium">{product.oldPrice.toLocaleString()} ₫</span>
                    )}
                    <span className="text-emerald-600 font-extrabold text-lg md:text-xl tracking-tight drop-shadow-sm">
                      {product.price.toLocaleString()} <span className="text-sm">₫</span>
                    </span>
                  </div>
                </div>
              </Link>
              
              <button 
                style={{ transform: 'translateZ(25px)' }}
                className={`relative z-20 mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold opacity-100 md:opacity-0 md:-translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-sm ${type === 'sale' ? 'bg-red-50 text-red-600 hover:bg-gradient-to-r hover:from-red-500 hover:to-rose-500 hover:text-white hover:shadow-[0_15px_30px_rgba(239,68,68,0.3)]' : 'bg-emerald-50 text-emerald-700 hover:bg-gradient-to-r hover:from-emerald-400 hover:to-teal-500 hover:text-white hover:shadow-[0_15px_30px_rgba(16,185,129,0.3)]'}`}
              >
                <ShoppingCart className="w-5 h-5 pointer-events-none" /> Chọn Mua
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
