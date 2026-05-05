import React from 'react';
import { Award, ShieldCheck, HeartHandshake, CheckCircle } from 'lucide-react';

export function PharmacyBrands() {
  const brands = [
    { name: 'PharmaCore', icon: <Award className="w-8 h-8 text-blue-500" /> },
    { name: 'MediLife', icon: <ShieldCheck className="w-8 h-8 text-emerald-500" /> },
    { name: 'NutriCare', icon: <HeartHandshake className="w-8 h-8 text-rose-500" /> },
    { name: 'BioTech', icon: <CheckCircle className="w-8 h-8 text-indigo-500" /> },
    { name: 'HealthPlus', icon: <Award className="w-8 h-8 text-teal-500" /> },
    { name: 'VitaGreen', icon: <ShieldCheck className="w-8 h-8 text-green-500" /> },
  ];

  return (
    <div className="backdrop-blur-xl bg-gradient-to-br from-emerald-50 to-teal-50 shadow-[0_8px_30px_rgba(16,185,129,0.04)] border border-emerald-100 ring-1 ring-emerald-500/5 rounded-[2.5rem] p-6 md:p-8 mb-8 mt-12 relative overflow-hidden">
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-400/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>
      
      <div className="text-center mb-10 relative z-10">
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">ĐỐI TÁC Y TẾ UY TÍN</h2>
        <p className="text-slate-500 font-medium">Chúng tôi hợp tác với các tập đoàn Dược phẩm hàng đầu để mang đến sản phẩm chất lượng nhất.</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 relative z-10">
        {brands.map((brand, i) => (
          <div key={i} className="flex flex-col items-center justify-center p-6 border border-slate-100 ring-1 ring-slate-900/5 rounded-[22px] shadow-[0_8px_20px_rgba(0,0,0,0.04)] hover:ring-emerald-200 hover:shadow-[0_20px_40px_-5px_rgba(16,185,129,0.15)] transition-all duration-300 group cursor-pointer bg-white transform hover:-translate-y-2">
            <div className="group-hover:scale-110 transition-transform duration-500 mb-4 drop-shadow-[0_10px_10px_rgba(0,0,0,0.05)]">
              {brand.icon}
            </div>
            <span className="font-bold text-slate-700 group-hover:text-emerald-600 transition-colors text-sm">{brand.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
