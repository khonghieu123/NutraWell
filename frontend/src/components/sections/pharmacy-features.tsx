export function PharmacyFeatures() {
  const features = [
    { icon: "🛡️", title: "100% Thuốc Chính Hãng", desc: "Chất lượng đảm bảo" },
    { icon: "👨‍⚕️", title: "Tư Vấn Chuyên Môn", desc: "Dược sĩ tận tâm" },
    { icon: "🚚", title: "Giao Hàng Nhanh", desc: "Trong 2 giờ (Nội thành)" },
    { icon: "🔄", title: "Đổi Trả Dễ Dàng", desc: "Trong vòng 30 ngày" },
  ];

  return (
    <div className="bg-white/60 backdrop-blur-md rounded-[2rem] py-4 px-2 border border-emerald-100/50 shadow-sm mb-6 mt-[-10px] relative z-20">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
          {features.map((feature, idx) => (
            <div key={idx} className="flex items-center gap-3 justify-center md:justify-start group perspective-1000 p-3 rounded-2xl transition-all duration-500 hover:bg-white hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)] transform hover:-translate-y-1 hover:rotate-x-[5deg]">
              {/* 3D Icon wrapper */}
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-100 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-y-[15deg] group-hover:from-emerald-100 group-hover:to-teal-50" style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}>
                <span className="text-2xl inline-block drop-shadow-sm" style={{ transform: 'translateZ(20px)' }}>{feature.icon}</span>
              </div>
              <div className="transition-transform duration-500 group-hover:translate-x-1" style={{ transform: 'translateZ(15px)' }}>
                <h4 className="text-sm font-bold text-gray-800">{feature.title}</h4>
                <p className="text-[11px] text-gray-500 font-medium">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
