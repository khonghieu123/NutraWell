'use client';

import { useState } from 'react';
import {
  Settings as SettingsIcon, Store, Bell, Shield, Palette, Globe, Save, Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SettingsTab = 'general' | 'notifications' | 'security' | 'appearance';

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'Chung', icon: Store },
  { id: 'notifications', label: 'Thông Báo', icon: Bell },
  { id: 'security', label: 'Bảo Mật', icon: Shield },
  { id: 'appearance', label: 'Giao Diện', icon: Palette },
];

const inputClass = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors text-sm';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <SettingsIcon className="w-7 h-7 text-emerald-400" />
              Cài Đặt
            </h1>
            <p className="text-slate-400 mt-1 text-sm">Quản lý cấu hình cửa hàng của bạn</p>
          </div>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Đã Lưu!' : 'Lưu Thay Đổi'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/10 pb-px overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-emerald-500/15 text-emerald-400 border-b-2 border-emerald-500'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Thông Tin Cửa Hàng</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Tên Cửa Hàng</label>
                  <input defaultValue="NutraWell" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email Liên Hệ</label>
                  <input defaultValue="admin@nutrawell.com" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Số Điện Thoại</label>
                  <input defaultValue="+84 123 456 789" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    <Globe className="w-4 h-4 inline mr-1" />Ngôn Ngữ
                  </label>
                  <select defaultValue="vi" className={inputClass}>
                    <option value="vi">Tiếng Việt</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Mô Tả</label>
                <textarea rows={3} defaultValue="Hệ thống thương mại điện tử thực phẩm chức năng tích hợp AI" className={cn(inputClass, 'resize-none')} />
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Tùy Chọn Thông Báo</h3>
              {[
                { label: 'Thông Báo Đơn Hàng Mới', desc: 'Nhận thông báo khi có đơn hàng mới', defaultOn: true },
                { label: 'Cảnh Báo Sắp Hết Hàng', desc: 'Thông báo khi tồn kho dưới ngưỡng', defaultOn: true },
                { label: 'Cảnh Báo Hạn Sử Dụng', desc: 'Thông báo cho sản phẩm sắp hết hạn', defaultOn: true },
                { label: 'Đánh Giá Của Khách', desc: 'Nhận thông báo về đánh giá mới', defaultOn: false },
                { label: 'Phân Tích AI', desc: 'Nhận báo cáo phân tích kinh doanh từ AI', defaultOn: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <div>
                    <p className="font-medium text-slate-200 text-sm">{item.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={item.defaultOn} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 peer-focus:ring-2 peer-focus:ring-emerald-500/25 after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:bg-white" />
                  </label>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Cài Đặt Bảo Mật</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Mật Khẩu Hiện Tại</label>
                  <input type="password" placeholder="••••••••" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Mật Khẩu Mới</label>
                  <input type="password" placeholder="••••••••" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Xác Nhận Mật Khẩu</label>
                  <input type="password" placeholder="••••••••" className={inputClass} />
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <h4 className="font-medium text-slate-200 mb-3 text-sm">Xác Thực Hai Yếu Tố</h4>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">Thêm một lớp bảo mật cho tài khoản</p>
                  <button className="px-3 py-1.5 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition-colors">
                    Bật 2FA
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Giao Diện</h3>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Chủ Đề</label>
                <div className="flex gap-3">
                  {[
                    { key: 'light', label: 'Sáng' },
                    { key: 'dark', label: 'Tối' },
                    { key: 'system', label: 'Hệ Thống' },
                  ].map((t) => (
                    <button
                      key={t.key}
                      className={cn(
                        'px-5 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                        t.key === 'dark'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-white/10 text-slate-400 hover:border-white/20'
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Màu Chính</label>
                <div className="flex gap-3">
                  {['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'].map((c) => (
                    <button
                      key={c}
                      className={cn(
                        'w-10 h-10 rounded-full border-2 shadow-md transition-all',
                        c === '#10b981' ? 'border-white ring-2 ring-emerald-400/50' : 'border-white/20 hover:border-white/40'
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
