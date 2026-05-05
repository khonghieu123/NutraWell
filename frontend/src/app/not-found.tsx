'use client';

import { motion } from 'framer-motion';
import { Home, Search } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-lg"
      >
        {/* 404 Number */}
        <motion.h1
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="text-[120px] md:text-[160px] font-black leading-none bg-gradient-to-br from-primary to-emerald-400 bg-clip-text text-transparent"
        >
          404
        </motion.h1>

        <h2 className="text-2xl font-bold text-foreground mb-3 mt-4">
          Không Tìm Thấy Trang
        </h2>
        <p className="text-muted-foreground mb-8">
          Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
            >
              <Home className="w-4 h-4" />
              Về Trang Chủ
            </motion.button>
          </Link>
          <Link href="/products">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-border rounded-xl font-semibold text-foreground hover:bg-accent transition-colors"
            >
              <Search className="w-4 h-4" />
              Tìm Sản Phẩm
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
