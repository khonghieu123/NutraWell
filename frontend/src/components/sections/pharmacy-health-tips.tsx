import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export function PharmacyHealthTips() {
  const articles = [
    {
      title: 'Tăng cường sức đề kháng mùa dịch với 5 bước đơn giản',
      category: 'Sức Khỏe',
      date: '10/05/2026',
      image: '/hero-product.png',
      summary: 'Hệ miễn dịch khỏe mạnh là tấm khiên vững chắc bảo vệ cơ thể khỏi các tác nhân ngoại lai gây bệnh. Tìm hiểu ngay cùng chuyên gia y tế.'
    },
    {
      title: 'Những lưu ý quan trọng khi bổ sung Canxi và Vitamin D3',
      category: 'Dinh Dưỡng',
      date: '08/05/2026',
      image: '/hero-product.png',
      summary: 'Uống Canxi thế nào để không bị sỏi thận? Có nhất thiết phải uống kèm Vitamin D3? Giải đáp từ dược sĩ chuyên môn.'
    },
    {
      title: 'Nhận biết sớm dấu hiệu suy giảm hệ miễn dịch ở người trẻ',
      category: 'Cảnh Báo',
      date: '05/05/2026',
      image: '/hero-product.png',
      summary: 'Đừng bỏ qua những dấu hiệu nhỏ nhưng cảnh báo cơ thể bạn đang suy yếu. Thay đổi lối sống ngay từ hôm nay.'
    }
  ];

  return (
    <div className="mb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
            <span className="text-emerald-500">🌿</span>
            Góc Sức Khỏe & Đời Sống
          </h2>
          <p className="text-sm text-gray-500 mt-2">Tin tức y tế, kiến thức chăm sóc sức khỏe hữu ích mỗi ngày.</p>
        </div>
        <Link href="/blog" className="text-primary hover:text-primary-hover font-semibold text-sm hover:underline flex items-center gap-1 bg-primary/5 px-4 py-2 rounded-full">
          Xem tất cả bài viết <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {articles.map((article, i) => (
          <Link href="/blog/detail" key={i} className="group bg-white rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.04)] border border-slate-200 overflow-hidden hover:shadow-[0_15px_30px_rgba(0,0,0,0.06)] transition-all duration-300 transform hover:-translate-y-2 flex flex-col">
            <div className="relative w-full h-48 bg-blue-50/50 overflow-hidden">
              {/* Using hero-product for now as placeholder */}
              <Image 
                src={article.image} 
                alt={article.title}
                fill
                className="object-contain p-4 group-hover:scale-110 transition-transform duration-700 mix-blend-multiply"
              />
              <div className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-md z-10">
                {article.category}
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <span className="text-xs text-gray-400 mb-2">{article.date}</span>
              <h3 className="font-bold text-gray-800 text-lg mb-3 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                {article.title}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed mb-4 flex-1">
                {article.summary}
              </p>
              
              <div className="mt-auto flex items-center gap-2 text-primary text-sm font-semibold group-hover:translate-x-2 transition-transform duration-300">
                Đọc tiếp <span aria-hidden="true">&rarr;</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
