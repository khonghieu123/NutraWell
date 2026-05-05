'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const footerLinks = {
  shop: [
    { href: '/products', label: 'Tất Cả Sản Phẩm' },
    { href: '/products?category=vitamins', label: 'Vitamin' },
    { href: '/products?category=protein', label: 'Protein' },
    { href: '/products?category=performance', label: 'Hiệu Suất' },
    { href: '/products?category=herbs', label: 'Thảo Dược' },
  ],
  support: [
    { href: '/info/faq', label: 'Câu Hỏi Thường Gặp' },
    { href: '/info/shipping', label: 'Thông Tin Vận Chuyển' },
    { href: '/info/returns', label: 'Đổi Trả' },
    { href: '/info/contact', label: 'Liên Hệ' },
    { href: '/info/track-order', label: 'Theo Dõi Đơn Hàng' },
  ],
  company: [
    { href: '/info/about', label: 'Về Chúng Tôi' },
    { href: '/info/careers', label: 'Tuyển Dụng' },
    { href: '/info/blog', label: 'Blog' },
    { href: '/info/press', label: 'Báo Chí' },
    { href: '/info/partners', label: 'Đối Tác' },
  ],
  legal: [
    { href: '/info/privacy', label: 'Chính Sách Bảo Mật' },
    { href: '/info/terms', label: 'Điều Khoản Dịch Vụ' },
    { href: '/info/cookies', label: 'Chính Sách Cookie' },
  ],
};

const socialLinks = [
  { href: 'https://facebook.com', icon: Facebook, label: 'Facebook' },
  { href: 'https://twitter.com', icon: Twitter, label: 'Twitter' },
  { href: 'https://instagram.com', icon: Instagram, label: 'Instagram' },
  { href: 'https://youtube.com', icon: Youtube, label: 'YouTube' },
];

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* Newsletter Section */}
      <div className="border-b border-slate-800">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold text-white mb-2">
                Đăng ký nhận bản tin
              </h3>
              <p className="text-slate-400">
                Cập nhật sản phẩm mới và ưu đãi độc quyền.
              </p>
            </div>
            <div className="flex w-full max-w-md gap-3">
              <input
                type="email"
                placeholder="Nhập email của bạn"
                className="flex-1 h-12 px-4 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-primary to-emerald-400 text-white font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/25 transition-shadow"
              >
                Đăng Ký
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-400">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">NutraWell</span>
            </Link>
            <p className="text-slate-400 mb-6 max-w-xs">
              Thực phẩm bổ sung cao cấp được AI gợi ý. Hành trình
              sức khỏe tối ưu của bạn bắt đầu từ đây.
            </p>
            <div className="space-y-3">
              <a
                href="mailto:support@nutrawell.com"
                className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4" />
                support@nutrawell.com
              </a>
              <a
                href="tel:+84901234567"
                className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4" />
                +84 (90) 123-4567
              </a>
              <div className="flex items-center gap-3 text-slate-400">
                <MapPin className="h-4 w-4" />
                TP. Hồ Chí Minh, Việt Nam
              </div>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Cửa Hàng</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Hỗ Trợ</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Công Ty</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Pháp Lý</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-400 text-center md:text-left">
              &copy; {new Date().getFullYear()} NutraWell. Tất cả quyền được bảo lưu.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
