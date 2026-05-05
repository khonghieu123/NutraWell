import Link from 'next/link';
import { Pill, Activity, Stethoscope, Droplet, HeartPulse, Sparkles, Baby, Apple } from 'lucide-react';

export function PharmacyCategories() {
  const categories = [
    { icon: Pill, label: 'Thuốc Kê Đơn', color: 'text-blue-500', bg: 'bg-blue-100' },
    { icon: Sparkles, label: 'Thực Phẩm CN', color: 'text-orange-500', bg: 'bg-orange-100' },
    { icon: Droplet, label: 'Chăm Sóc Cá Nhân', color: 'text-teal-500', bg: 'bg-teal-100' },
    { icon: Stethoscope, label: 'Thiết Bị Y Tế', color: 'text-indigo-500', bg: 'bg-indigo-100' },
    { icon: HeartPulse, label: 'Bệnh Mạn Tính', color: 'text-red-500', bg: 'bg-red-100' },
    { icon: Baby, label: 'Mẹ & Bé', color: 'text-pink-500', bg: 'bg-pink-100' },
    { icon: Apple, label: 'Dinh Dưỡng', color: 'text-green-500', bg: 'bg-green-100' },
    { icon: Activity, label: 'Tủ Thuốc Gia Đình', color: 'text-purple-500', bg: 'bg-purple-100' },
  ];

  return (
    <div className="backdrop-blur-xl bg-gradient-to-br from-emerald-100 to-teal-50 shadow-[0_8px_30px_rgba(16,185,129,0.06)] border border-emerald-100 ring-1 ring-emerald-500/10 rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
      <h2 className="text-xl md:text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-3 relative z-10 tracking-tight">
        <span className="w-2.5 h-8 bg-gradient-to-b from-emerald-400 to-teal-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"></span>
        Danh Mục Phổ Biến
      </h2>
      <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-8 gap-4 lg:gap-6 relative z-10">
        {categories.map((cat, i) => {
          const Icon = cat.icon;
          return (
            <Link href="/products" key={i} className="flex flex-col items-center group" style={{ perspective: 1000 }}>
              <div 
                className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center ${cat.bg} ${cat.color} mb-3 group-hover:-translate-y-2 transition-all duration-500 shadow-md border-2 border-white`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* 3D Background Shadow */}
                <div className={`absolute inset-0 ${cat.bg} rounded-2xl opacity-0 group-hover:opacity-60 blur-md transition-opacity duration-500`} style={{ transform: 'translateZ(-10px)' }}></div>
                
                {/* 3D Floating Block */}
                <div className={`absolute inset-0 ${cat.bg} rounded-2xl group-hover:rotate-x-[15deg] group-hover:-rotate-y-[15deg] transition-transform duration-500 shadow-sm group-hover:shadow-[5px_15px_30px_rgba(0,0,0,0.1)]`} style={{ transformStyle: 'preserve-3d' }}></div>

                {/* 3D Icon popping out */}
                <Icon className="w-7 h-7 md:w-8 md:h-8 relative z-10 transition-transform duration-500 group-hover:scale-110" style={{ transform: 'translateZ(25px)' }} />
              </div>
              <span className="text-xs md:text-sm font-semibold text-gray-700 text-center leading-tight group-hover:text-primary transition-colors">
                {cat.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
