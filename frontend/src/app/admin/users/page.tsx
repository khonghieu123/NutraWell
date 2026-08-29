// d:\PTHTTTDT\frontend\src\app\admin\users\page.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  UsersRound, Eye, Ban, CheckCircle2,
  XCircle, ShieldCheck, User,
  Mail, Hash, Loader2, Edit3, Trash2, X, Save, Phone, RefreshCw, AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import SearchInput from '@/components/ui/SearchInput';
import { fetchAdminUsers, updateAdminUser, deleteAdminUser, createAdminUser, type AdminUser, type AdminUserRequest } from '@/lib/admin-api';

function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; maxWidth?: string }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative w-full bg-slate-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200", maxWidth)}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="overflow-y-auto max-h-[85vh] p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

const roleConfig: Record<string, any> = {
  ROLE_ADMIN: { label: 'Quản trị viên', icon: ShieldCheck, bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25' },
  ROLE_USER: { label: 'Khách hàng', icon: User, bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/25' },
};

const statusConfig: Record<string, any> = {
  active: { label: 'Hoạt động', icon: CheckCircle2, bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-400' },
  banned: { label: 'Bị khóa', icon: XCircle, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/25', dot: 'bg-red-400' },
};

function UsersPageContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [roleFilter, setRoleFilter] = useState<'all' | 'ROLE_ADMIN' | 'ROLE_USER'>('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<{role: string, status: string}>({ role: 'ROLE_USER', status: 'active' });
  const [addFormData, setAddFormData] = useState<AdminUserRequest>({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: 'ROLE_USER'
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminUsers(searchQuery);
      setUsers(data);
    } catch (err) {
      setError('Không thể tải danh sách tài khoản');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  // Set up real-time auto refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => { loadUsers(); }, 30000);
    return () => clearInterval(interval);
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => roleFilter === 'all' || u.role === roleFilter);
  }, [users, roleFilter]);

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'ROLE_ADMIN').length;
  const activeCount = users.filter((u) => u.status === 'active').length;
  const bannedCount = users.filter((u) => u.status === 'banned').length;

  const openEditForm = (user: AdminUser) => {
    setFormData({ role: user.role, status: user.status });
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const openDetails = (user: AdminUser) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa vĩnh viễn tài khoản này?')) return;
    try {
      await deleteAdminUser(id);
      loadUsers();
    } catch (err) {
      alert('Không thể xóa tài khoản');
    }
  };

  const handleToggleBan = async (user: AdminUser) => {
    try {
      const newStatus = user.status === 'active' ? 'banned' : 'active';
      await updateAdminUser(user.id, { status: newStatus });
      loadUsers();
    } catch (err) {
      alert('Không thể cập nhật trạng thái');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setIsSubmitting(true);
    try {
      await updateAdminUser(selectedUser.id, formData);
      setIsFormOpen(false);
      loadUsers();
    } catch (err) {
      alert('Đã xảy ra lỗi khi lưu thông tin');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFormData.email || !addFormData.password || !addFormData.fullName) {
      alert('Vui lòng điền đầy đủ email, mật khẩu và họ tên!');
      return;
    }
    setIsSubmitting(true);
    try {
      await createAdminUser(addFormData);
      setIsAddOpen(false);
      setAddFormData({ email: '', password: '', fullName: '', phone: '', role: 'ROLE_USER' });
      loadUsers();
    } catch (err: any) {
      alert(err.message || 'Đã xảy ra lỗi khi tạo tài khoản');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (name?: string) => name ? name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.2)]">
              <UsersRound className="h-8 w-8 text-violet-400" />
            </div>
            Quản Lý Tài Khoản
          </h1>
          <p className="text-base text-slate-400 mt-3">Theo dõi và quản lý người dùng với dữ liệu cập nhật theo thời gian thực.</p>
        </div>
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <button onClick={loadUsers} className="flex items-center justify-center gap-2 px-4 py-3 sm:px-5 rounded-xl bg-slate-800 text-white text-base font-medium border border-white/10 hover:bg-slate-700 transition-all shadow-lg hover:shadow-xl">
            <RefreshCw className={cn("h-5 w-5", loading && "animate-spin")} /> <span className="hidden sm:inline">Làm mới</span>
          </button>
          <button onClick={() => setIsAddOpen(true)} className="flex items-center justify-center gap-2 px-4 py-3 sm:px-5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-base font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]">
            <User className="h-5 w-5" /> Thêm Tài Khoản
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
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
            <div key={stat.label} className={cn('flex items-center gap-5 p-5 rounded-2xl border bg-slate-900/60 backdrop-blur-sm transition-all hover:bg-slate-800/60 shadow-md', c.border)}>
              <div className={cn('p-4 rounded-xl border', c.bg, c.border)}>
                <stat.icon className={cn('h-7 w-7', c.text)} />
              </div>
              <div>
                <p className="text-3xl font-bold text-white">{stat.count}</p>
                <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/40 border border-white/[0.05]">
        <div className="flex-1 max-w-xl">
          <SearchInput placeholder="Tìm theo tên, email..." paramName="query" debounceMs={300} className="w-full text-base py-3" />
        </div>
        <div className="relative">
          <select 
            value={roleFilter} 
            onChange={e => setRoleFilter(e.target.value as any)}
            className="px-5 py-3 rounded-xl bg-slate-800 border border-white/10 text-white text-base focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all cursor-pointer shadow-sm"
          >
            <option value="all">Tất cả phân quyền</option>
            <option value="ROLE_ADMIN">Quản trị viên</option>
            <option value="ROLE_USER">Khách hàng</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-sm overflow-hidden shadow-xl">
        {loading && users.length === 0 ? (
          <div className="p-24 flex justify-center"><Loader2 className="h-10 w-10 text-violet-500 animate-spin" /></div>
        ) : error ? (
          <div className="p-24 text-center text-red-400"><AlertTriangle className="h-12 w-12 mx-auto mb-4" /><p className="text-lg font-medium">{error}</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead>
                <tr className="bg-slate-950/50 border-b border-white/[0.06]">
                  {['ID', 'Tài khoản', 'Liên hệ', 'Phân quyền', 'Trạng thái', 'Thao tác'].map((header) => (
                    <th key={header} className="px-6 py-5 text-left text-sm font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-24 text-center">
                      <UsersRound className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                      <p className="text-xl text-slate-300 font-bold">Không tìm thấy tài khoản nào</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const role = roleConfig[user.role] || roleConfig['ROLE_USER'];
                    const status = statusConfig[user.status] || statusConfig['active'];
                    const RoleIcon = role.icon;
                    const StatusIcon = status.icon;

                    return (
                      <tr key={user.id} className="group hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-6 whitespace-nowrap">
                          <span className="font-mono text-base text-slate-400 font-semibold">#{user.id}</span>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex items-center gap-5">
                            <div className={cn(
                              'flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold shadow-md',
                              user.role === 'ROLE_ADMIN'
                                ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white'
                                : 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white'
                            )}>
                              {getInitials(user.fullName)}
                            </div>
                            <div>
                              <p className="text-lg font-bold text-white">{user.fullName}</p>
                              {user.createdAt && <p className="text-sm text-slate-500 mt-1">Tham gia: {new Date(user.createdAt).toLocaleDateString('vi-VN')}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex flex-col gap-2 text-slate-300">
                            <div className="flex items-center gap-2"><Mail className="h-5 w-5 text-slate-500" /><span className="text-base">{user.email}</span></div>
                            {user.phone && <div className="flex items-center gap-2"><Phone className="h-5 w-5 text-slate-500" /><span className="text-base">{user.phone}</span></div>}
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-sm', role.bg, role.border)}>
                            <RoleIcon className={cn('h-5 w-5', role.text)} />
                            <span className={cn('text-sm font-bold', role.text)}>{role.label}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-sm', status.bg, status.border)}>
                            <span className={cn('h-3 w-3 rounded-full shrink-0', status.dot, user.status === 'banned' && 'animate-pulse')} />
                            <StatusIcon className={cn('h-5 w-5', status.text)} />
                            <span className={cn('text-sm font-bold', status.text)}>{status.label}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <button onClick={() => openDetails(user)} title="Xem chi tiết" className="p-3 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all bg-slate-800/50 hover:bg-cyan-500/20"><Eye className="h-5 w-5" /></button>
                            <button onClick={() => openEditForm(user)} title="Phân quyền/Trạng thái" className="p-3 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all bg-slate-800/50 hover:bg-emerald-500/20"><Edit3 className="h-5 w-5" /></button>
                            <button onClick={() => handleToggleBan(user)} title={user.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa'} className={cn('p-3 rounded-xl transition-all shadow-sm', user.status === 'active' ? 'text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 bg-slate-800/50' : 'text-amber-400 bg-amber-500/10')}><Ban className="h-5 w-5" /></button>
                            <button onClick={() => handleDelete(user.id)} title="Xóa vĩnh viễn" className="p-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all bg-slate-800/50 hover:bg-red-500/20"><Trash2 className="h-5 w-5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isFormOpen} onClose={() => !isSubmitting && setIsFormOpen(false)} title="Cập Nhật Tài Khoản">
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-base font-medium text-slate-300">Phân quyền</label>
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-slate-950/50 border border-white/10 text-white text-base focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none appearance-none cursor-pointer">
                <option value="ROLE_USER">Khách hàng</option>
                <option value="ROLE_ADMIN">Quản trị viên</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-base font-medium text-slate-300">Trạng thái</label>
              <div className="flex items-center gap-6 mt-3">
                <label className="flex items-center gap-3 cursor-pointer group p-3 border border-white/5 rounded-xl flex-1 justify-center bg-slate-950/30 hover:bg-slate-800/50 transition-colors">
                  <input type="radio" name="status" value="active" checked={formData.status === 'active'} onChange={() => setFormData({...formData, status: 'active'})} className="sr-only" />
                  <div className={cn('w-6 h-6 rounded-full border-2 flex items-center justify-center', formData.status === 'active' ? 'border-emerald-500' : 'border-slate-500')}>
                    {formData.status === 'active' && <div className="w-3 h-3 rounded-full bg-emerald-500" />}
                  </div>
                  <span className={cn('text-base font-bold', formData.status === 'active' ? 'text-emerald-400' : 'text-slate-400')}>Hoạt động</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group p-3 border border-white/5 rounded-xl flex-1 justify-center bg-slate-950/30 hover:bg-slate-800/50 transition-colors">
                  <input type="radio" name="status" value="banned" checked={formData.status === 'banned'} onChange={() => setFormData({...formData, status: 'banned'})} className="sr-only" />
                  <div className={cn('w-6 h-6 rounded-full border-2 flex items-center justify-center', formData.status === 'banned' ? 'border-red-500' : 'border-slate-500')}>
                    {formData.status === 'banned' && <div className="w-3 h-3 rounded-full bg-red-500" />}
                  </div>
                  <span className={cn('text-base font-bold', formData.status === 'banned' ? 'text-red-400' : 'text-slate-400')}>Bị khóa</span>
                </label>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-white/10 flex justify-end gap-4 mt-8">
            <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-3 rounded-xl text-slate-300 hover:bg-white/5 font-medium text-base transition-colors">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-8 py-3 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-lg font-bold shadow-lg shadow-violet-500/30 disabled:opacity-50 transition-all hover:-translate-y-1">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6" />} Lưu
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Hồ Sơ Tài Khoản" maxWidth="max-w-md">
        {selectedUser && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center pb-8 border-b border-white/10">
              <div className={cn(
                'flex h-28 w-28 items-center justify-center rounded-full text-5xl font-bold shadow-2xl mb-5',
                selectedUser.role === 'ROLE_ADMIN' ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white' : 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white'
              )}>
                {getInitials(selectedUser.fullName)}
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">{selectedUser.fullName}</h3>
              <p className="text-slate-400 text-lg mb-5">{selectedUser.email}</p>
              
              <div className="flex items-center gap-4">
                <div className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border', (roleConfig[selectedUser.role]||roleConfig['ROLE_USER']).bg, (roleConfig[selectedUser.role]||roleConfig['ROLE_USER']).border)}>
                  <span className={cn('text-sm font-bold uppercase', (roleConfig[selectedUser.role]||roleConfig['ROLE_USER']).text)}>{(roleConfig[selectedUser.role]||roleConfig['ROLE_USER']).label}</span>
                </div>
                <div className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border', (statusConfig[selectedUser.status]||statusConfig['active']).bg, (statusConfig[selectedUser.status]||statusConfig['active']).border)}>
                  <span className={cn('text-sm font-bold uppercase', (statusConfig[selectedUser.status]||statusConfig['active']).text)}>{(statusConfig[selectedUser.status]||statusConfig['active']).label}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-800/50 border border-white/5">
                <div className="flex items-center gap-5">
                  <div className="p-4 rounded-xl bg-slate-900 text-slate-400 shadow-inner"><Hash className="h-6 w-6" /></div>
                  <div><p className="text-sm text-slate-500 mb-1">ID Tài khoản</p><p className="text-lg font-bold text-white font-mono">#{selectedUser.id}</p></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-800/50 border border-white/5">
                <div className="flex items-center gap-5">
                  <div className="p-4 rounded-xl bg-slate-900 text-slate-400 shadow-inner"><Phone className="h-6 w-6" /></div>
                  <div><p className="text-sm text-slate-500 mb-1">Số điện thoại</p><p className="text-lg font-bold text-white">{selectedUser.phone || 'Chưa cập nhật'}</p></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-800/50 border border-white/5">
                <div className="flex items-center gap-5">
                  <div className="p-4 rounded-xl bg-slate-900 text-slate-400 shadow-inner"><CheckCircle2 className="h-6 w-6" /></div>
                  <div><p className="text-sm text-slate-500 mb-1">Ngày tham gia</p><p className="text-lg font-bold text-white">{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString('vi-VN') : '---'}</p></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isAddOpen} onClose={() => !isSubmitting && setIsAddOpen(false)} title="Thêm Tài Khoản Mới">
        <form onSubmit={handleAddSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Họ và Tên <span className="text-red-400">*</span></label>
              <input type="text" value={addFormData.fullName} onChange={e => setAddFormData({...addFormData, fullName: e.target.value})} required className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-white text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" placeholder="Ví dụ: Nguyễn Văn A" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Email <span className="text-red-400">*</span></label>
              <input type="email" value={addFormData.email} onChange={e => setAddFormData({...addFormData, email: e.target.value})} required className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-white text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" placeholder="email@example.com" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Mật khẩu <span className="text-red-400">*</span></label>
              <input type="password" value={addFormData.password} onChange={e => setAddFormData({...addFormData, password: e.target.value})} required className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-white text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" placeholder="Ít nhất 6 ký tự" minLength={6} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Số điện thoại</label>
              <input type="text" value={addFormData.phone} onChange={e => setAddFormData({...addFormData, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-white text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none" placeholder="Ví dụ: 0912345678" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-slate-300">Phân quyền <span className="text-red-400">*</span></label>
              <select value={addFormData.role} onChange={e => setAddFormData({...addFormData, role: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-white/10 text-white text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none appearance-none cursor-pointer">
                <option value="ROLE_USER">Khách hàng (Chỉ mua hàng)</option>
                <option value="ROLE_ADMIN">Quản trị viên (Toàn quyền)</option>
              </select>
            </div>
          </div>
          <div className="pt-5 border-t border-white/10 flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setIsAddOpen(false)} className="px-5 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 font-medium text-sm transition-colors">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-sm font-bold shadow-lg shadow-violet-500/30 disabled:opacity-50 transition-all hover:-translate-y-1">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Tạo tài khoản
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-10 w-10 text-violet-400 animate-spin" /></div>}>
      <UsersPageContent />
    </Suspense>
  );
}
