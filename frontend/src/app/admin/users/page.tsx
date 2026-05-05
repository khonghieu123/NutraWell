// app/admin/users/page.tsx
'use client';

import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  UsersRound, ChevronDown, Eye, Ban, CheckCircle2,
  XCircle, ShieldCheck, User, ArrowUpDown, MoreHorizontal,
  Mail, Hash, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import SearchInput from '@/components/ui/SearchInput';

// ========================================================================================
// Trang Quản Lý Tài Khoản — NutraWell Admin
// ========================================================================================
// Giao diện "Modern Scientific Glass" (nền tối, kính mờ trong suốt)
// Tìm kiếm đồng bộ qua URL Search Params (?query=...) + Debounce 300ms
// Bảng dữ liệu: ID | Tên | Email | Phân quyền | Trạng thái | Thao tác
// ========================================================================================

/* ── Kiểu dữ liệu ── */
interface UserAccount {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
  status: 'active' | 'banned';
  createdAt: string;
  avatarInitial: string;
}

/* ── Dữ liệu mẫu ── */
const MOCK_USERS: UserAccount[] = [
  { id: 1, fullName: 'Nguyễn Văn An', email: 'admin@nutrawell.vn', phone: '0901 234 567', role: 'ROLE_ADMIN', status: 'active', createdAt: '2025-01-15', avatarInitial: 'A' },
  { id: 2, fullName: 'Trần Thị Bảo Ngọc', email: 'ngoc.tran@gmail.com', phone: '0912 345 678', role: 'ROLE_USER', status: 'active', createdAt: '2025-03-22', avatarInitial: 'N' },
  { id: 3, fullName: 'Lê Hoàng Minh', email: 'minh.le@outlook.com', phone: '0923 456 789', role: 'ROLE_USER', status: 'banned', createdAt: '2025-05-10', avatarInitial: 'M' },
  { id: 4, fullName: 'Phạm Quốc Đạt', email: 'dat.pham@nutrawell.vn', phone: '0934 567 890', role: 'ROLE_ADMIN', status: 'active', createdAt: '2025-02-08', avatarInitial: 'Đ' },
  { id: 5, fullName: 'Võ Ngọc Hà', email: 'ha.vo@yahoo.com', phone: '0945 678 901', role: 'ROLE_USER', status: 'active', createdAt: '2025-07-14', avatarInitial: 'H' },
  { id: 6, fullName: 'Đỗ Thanh Tùng', email: 'tung.do@gmail.com', phone: '0956 789 012', role: 'ROLE_USER', status: 'active', createdAt: '2025-08-19', avatarInitial: 'T' },
  { id: 7, fullName: 'Huỳnh Thị Mai', email: 'mai.huynh@hotmail.com', phone: '0967 890 123', role: 'ROLE_USER', status: 'banned', createdAt: '2025-06-03', avatarInitial: 'M' },
  { id: 8, fullName: 'Bùi Minh Khoa', email: 'khoa.bui@gmail.com', phone: '0978 901 234', role: 'ROLE_USER', status: 'active', createdAt: '2025-09-28', avatarInitial: 'K' },
];

/* ── Cấu hình phân quyền ── */
const roleConfig = {
  ROLE_ADMIN: {
    label: 'Quản trị viên',
    icon: ShieldCheck,
    bg: 'bg-violet-500/10',
    text: 'text-violet-400',
    border: 'border-violet-500/25',
  },
  ROLE_USER: {
    label: 'Khách hàng',
    icon: User,
    bg: 'bg-sky-500/10',
    text: 'text-sky-400',
    border: 'border-sky-500/25',
  },
};

/* ── Cấu hình trạng thái ── */
const statusConfig = {
  active: {
    label: 'Hoạt động',
    icon: CheckCircle2,
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/25',
    dot: 'bg-emerald-400',
  },
  banned: {
    label: 'Bị khóa',
    icon: XCircle,
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/25',
    dot: 'bg-red-400',
  },
};

/* ── Bộ lọc phân quyền ── */
type RoleFilter = 'all' | 'ROLE_ADMIN' | 'ROLE_USER';
const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'ROLE_ADMIN', label: 'Quản trị viên' },
  { value: 'ROLE_USER', label: 'Khách hàng' },
];

/* ════════════════════════════════════════════════════════════════ */
/*  Nội dung chính (bọc trong Suspense vì dùng useSearchParams)    */
/* ════════════════════════════════════════════════════════════════ */
function UsersPageContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  /* ── Lọc & tìm kiếm (đồng bộ qua URL) ── */
  const filteredUsers = useMemo(() => {
    return MOCK_USERS.filter((u) => {
      const matchesSearch =
        !searchQuery.trim() ||
        u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [searchQuery, roleFilter]);

  /* ── Thống kê nhanh ── */
  const totalUsers = MOCK_USERS.length;
  const adminCount = MOCK_USERS.filter((u) => u.role === 'ROLE_ADMIN').length;
  const activeCount = MOCK_USERS.filter((u) => u.status === 'active').length;
  const bannedCount = MOCK_USERS.filter((u) => u.status === 'banned').length;

  return (
    <div className="p-6 lg:p-8 space-y-6">

      {/* ══════ Tiêu đề ══════ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
              <UsersRound className="h-6 w-6 text-violet-400" />
            </div>
            Quản Lý Tài Khoản
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Quản lý toàn bộ tài khoản người dùng trong hệ thống NutraWell
          </p>
        </div>
      </div>

      {/* ══════ Thống kê nhanh ══════ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Tổng tài khoản', count: totalUsers, color: 'violet', icon: UsersRound },
          { label: 'Quản trị viên', count: adminCount, color: 'amber', icon: ShieldCheck },
          { label: 'Đang hoạt động', count: activeCount, color: 'emerald', icon: CheckCircle2 },
          { label: 'Đã bị khóa', count: bannedCount, color: 'red', icon: XCircle },
        ].map((stat) => {
          const colorMap: Record<string, { bg: string; text: string; border: string }> = {
            violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
            amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
            emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
            red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
          };
          const c = colorMap[stat.color];
          return (
            <div key={stat.label} className={cn('flex items-center gap-3 p-4 rounded-xl border bg-slate-900/60 backdrop-blur-sm', c.border)}>
              <div className={cn('p-2 rounded-xl border', c.bg, c.border)}>
                <stat.icon className={cn('h-4 w-4', c.text)} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{stat.count}</p>
                <p className="text-[11px] text-slate-400 font-medium">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══════ Thanh công cụ ══════ */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Ô tìm kiếm — dùng SearchInput với URL Params + Debounce */}
        <SearchInput
          placeholder="Tìm theo tên hoặc email..."
          paramName="query"
          debounceMs={300}
          className="flex-1 max-w-md"
        />

        {/* Bộ lọc phân quyền */}
        <div className="relative">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition-all',
              isFilterOpen
                ? 'bg-white/[0.06] border-emerald-500/30 text-white'
                : 'text-slate-400 border-white/[0.08] hover:bg-white/[0.04] hover:text-white'
            )}
          >
            <UsersRound className="h-4 w-4" />
            {ROLE_FILTERS.find((f) => f.value === roleFilter)?.label || 'Phân quyền'}
            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isFilterOpen && 'rotate-180')} />
          </button>

          {/* Dropdown bộ lọc — Kính mờ */}
          {isFilterOpen && (
            <div className="absolute z-50 top-full right-0 mt-2 w-48 rounded-xl border border-white/[0.1] bg-slate-900/90 backdrop-blur-2xl shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {ROLE_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => { setRoleFilter(filter.value); setIsFilterOpen(false); }}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors',
                    roleFilter === filter.value
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
                  )}
                >
                  {roleFilter === filter.value && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  <span className={roleFilter === filter.value ? '' : 'ml-[22px]'}>{filter.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ══════ Bảng dữ liệu ══════ */}
      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['ID', 'Tên khách hàng', 'Email', 'Phân quyền', 'Trạng thái', 'Thao tác'].map((header) => (
                  <th key={header} className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <button className="flex items-center gap-1 hover:text-slate-300 transition-colors">
                      {header}
                      {header !== 'Thao tác' && <ArrowUpDown className="h-3 w-3 opacity-40" />}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <UsersRound className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-400 font-medium">Không tìm thấy tài khoản nào</p>
                    <p className="text-xs text-slate-600 mt-1">Thử thay đổi từ khóa hoặc bộ lọc</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const role = roleConfig[user.role];
                  const status = statusConfig[user.status];
                  const RoleIcon = role.icon;
                  const StatusIcon = status.icon;

                  return (
                    <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                      {/* ID */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Hash className="h-3.5 w-3.5 text-slate-600" />
                          <span className="font-mono text-xs text-slate-400 font-semibold">{user.id}</span>
                        </div>
                      </td>

                      {/* Tên khách hàng */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-md',
                            user.role === 'ROLE_ADMIN'
                              ? 'bg-gradient-to-br from-violet-400 to-purple-600 text-white shadow-violet-500/20'
                              : 'bg-gradient-to-br from-sky-400 to-cyan-600 text-white shadow-sky-500/20'
                          )}>
                            {user.avatarInitial}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{user.fullName}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{user.phone}</p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span className="text-sm truncate max-w-[200px]">{user.email}</span>
                        </div>
                      </td>

                      {/* Phân quyền */}
                      <td className="px-5 py-4">
                        <div className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border backdrop-blur-sm', role.bg, role.border)}>
                          <RoleIcon className={cn('h-3.5 w-3.5', role.text)} />
                          <span className={cn('text-xs font-semibold', role.text)}>{role.label}</span>
                        </div>
                      </td>

                      {/* Trạng thái */}
                      <td className="px-5 py-4">
                        <div className={cn('inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border backdrop-blur-sm', status.bg, status.border)}>
                          <span className={cn('h-2 w-2 rounded-full shrink-0', status.dot, user.status === 'banned' && 'animate-pulse')} />
                          <StatusIcon className={cn('h-3.5 w-3.5', status.text)} />
                          <span className={cn('text-xs font-semibold', status.text)}>{status.label}</span>
                        </div>
                      </td>

                      {/* Thao tác */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            title="Xem chi tiết"
                            className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-all"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            title={user.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            className={cn(
                              'p-2 rounded-lg border border-transparent transition-all',
                              user.status === 'active'
                                ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20'
                                : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/20'
                            )}
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                          <button
                            title="Thêm thao tác"
                            className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-all"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer bảng */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.06] bg-white/[0.01]">
          <p className="text-xs text-slate-500">
            Hiển thị <span className="text-slate-300 font-semibold">{filteredUsers.length}</span> / <span className="text-slate-300 font-semibold">{totalUsers}</span> tài khoản
          </p>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-white hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.08]">
              Trước
            </button>
            <button className="px-3 py-1.5 rounded-lg text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-semibold">
              1
            </button>
            <button className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-white hover:bg-white/[0.04] transition-all border border-transparent hover:border-white/[0.08]">
              Sau
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/*  Export — bọc Suspense cho useSearchParams                      */
/* ════════════════════════════════════════════════════════════════ */
export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-6 w-6 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <UsersPageContent />
    </Suspense>
  );
}
