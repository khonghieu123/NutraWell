'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users, RefreshCw, Pencil, Trash2, Shield, UserCheck, UserX,
  Lock, Unlock, AlertTriangle, X, Search, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  PageHeader, StatCard, Pagination,
  Modal, ConfirmDialog, TableSkeleton,
} from '@/components/admin';
import {
  fetchAdminUsers, updateAdminUser, deleteAdminUser,
  type AdminUser,
} from '@/lib/admin-api';

const ITEMS_PER_PAGE = 10;

// ==================== useDebounce hook ====================

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// ==================== Search Input (with debounce) ====================

function DebouncedSearchInput({
  value,
  onChange,
  placeholder = 'Tìm kiếm...',
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-9 py-2.5 rounded-xl text-sm',
          'bg-slate-800/50 border border-white/10 text-slate-200 placeholder:text-slate-500',
          'focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20',
          'transition-colors duration-200'
        )}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-white transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

// ==================== Empty State ====================

function EmptyState({ search }: { search: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-12 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/50 flex items-center justify-center border border-white/10">
        <Users className="h-8 w-8 text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-1">
        {search ? 'Không tìm thấy kết quả' : 'Chưa có người dùng nào'}
      </h3>
      <p className="text-sm text-slate-400">
        {search
          ? `Không tìm thấy người dùng phù hợp với "${search}".`
          : 'Hệ thống chưa có người dùng nào.'}
      </p>
    </div>
  );
}

// ==================== Error State ====================

function ErrorState({
  error,
  onRetry,
  isRetrying,
}: {
  error: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/5 backdrop-blur-sm p-8 text-center">
      <AlertTriangle className="h-10 w-10 text-red-400 mx-auto mb-3" />
      <h3 className="text-lg font-semibold text-white mb-1">Lỗi tải dữ liệu</h3>
      <p className="text-sm text-slate-400 mb-4">{error}</p>
      <button
        onClick={onRetry}
        disabled={isRetrying}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors text-sm font-medium disabled:opacity-50"
      >
        <RefreshCw className={cn('h-4 w-4', isRetrying && 'animate-spin')} />
        {isRetrying ? 'Đang thử lại...' : 'Thử lại'}
      </button>
    </div>
  );
}

export default function CustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounced search — prevents API-hammering on each keystroke
  const debouncedSearch = useDebounce(searchInput, 300);

  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Track which user is being toggled (for inline spinner)
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    await loadData();
    setIsRetrying(false);
  }, [loadData]);

  // Stats
  const totalUsers = users.length;
  const admins = users.filter((u) => u.role === 'ROLE_ADMIN').length;
  const activeUsers = users.filter((u) => u.status === 'ACTIVE').length;
  const inactiveUsers = users.filter((u) => u.status !== 'ACTIVE').length;

  // Filter & pagination — uses debounced value
  const filtered = useMemo(() => {
    if (!debouncedSearch.trim()) return users;
    const q = debouncedSearch.toLowerCase();
    return users.filter(
      (u) =>
        u.fullName?.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q)
    );
  }, [users, debouncedSearch]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filtered, currentPage]
  );

  // Reset page when search changes
  useEffect(() => { setCurrentPage(1); }, [debouncedSearch]);

  // CRUD
  const handleUpdateUser = async (role: string, status: string) => {
    if (!editUser) return;
    setIsSaving(true);
    try {
      await updateAdminUser(editUser.id, { role, status });
      setEditUser(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi cập nhật');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAdminUser(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi vô hiệu hóa');
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle Lock/Unlock with inline spinner
  const handleToggleLock = async (user: AdminUser) => {
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setTogglingUserId(user.id);
    try {
      await updateAdminUser(user.id, { status: newStatus });
      // Optimistic update — update local state immediately
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, status: newStatus } : u
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi khi thay đổi trạng thái');
    } finally {
      setTogglingUserId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Quản Lý Người Dùng" description="Quản trị tài khoản và phân quyền" icon={Users}>
        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <RefreshCw className={cn('h-4 w-4', (isLoading || isRetrying) && 'animate-spin')} /> Làm mới
        </button>
      </PageHeader>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Tổng người dùng" value={isLoading ? '...' : totalUsers} icon={Users} accent="cyan" />
          <StatCard title="Quản trị viên" value={isLoading ? '...' : admins} icon={Shield} accent="emerald" />
          <StatCard title="Đang hoạt động" value={isLoading ? '...' : activeUsers} icon={UserCheck} accent="teal" />
          <StatCard title="Không hoạt động" value={isLoading ? '...' : inactiveUsers} icon={UserX} accent={inactiveUsers > 0 ? 'red' : 'emerald'} />
        </div>

        {/* Search — debounced */}
        <DebouncedSearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Tìm theo tên, email hoặc SĐT..."
          className="max-w-md"
        />

        {isLoading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={handleRetry} isRetrying={isRetrying} />
        ) : filtered.length === 0 ? (
          <EmptyState search={debouncedSearch} />
        ) : (
          <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-800/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Người dùng</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">SĐT</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Vai trò</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Trạng thái</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Ngày tạo</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginated.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-medium shrink-0">
                            {(user.fullName || user.email).charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-200 truncate">{user.fullName || '—'}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{user.phone || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-400">
                        {user.createdAt?.split('T')[0] || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {/* Lock/Unlock button with inline spinner */}
                          <button
                            onClick={() => handleToggleLock(user)}
                            disabled={togglingUserId === user.id}
                            className={cn(
                              'p-2 rounded-lg transition-colors disabled:opacity-50',
                              user.status === 'ACTIVE'
                                ? 'text-amber-400 hover:bg-amber-500/10'
                                : 'text-emerald-400 hover:bg-emerald-500/10'
                            )}
                            title={user.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                          >
                            {togglingUserId === user.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : user.status === 'ACTIVE' ? (
                              <Lock className="h-4 w-4" />
                            ) : (
                              <Unlock className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setEditUser(user)}
                            className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(user)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Vô hiệu hóa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      <UserEditModal user={editUser} onClose={() => setEditUser(null)} onSave={handleUpdateUser} isSaving={isSaving} />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Vô hiệu hóa người dùng"
        message={`Bạn có chắc muốn vô hiệu hóa tài khoản "${deleteTarget?.fullName || deleteTarget?.email}"?`}
        confirmText="Vô hiệu hóa"
        isLoading={isDeleting}
      />
    </div>
  );
}

// ==================== User Edit Modal ====================

function UserEditModal({ user, onClose, onSave, isSaving }: {
  user: AdminUser | null; onClose: () => void;
  onSave: (role: string, status: string) => Promise<void>; isSaving: boolean;
}) {
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (user) { setRole(user.role); setStatus(user.status); }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await onSave(role, status); } catch { /* parent */ }
  };

  const inputClass = 'w-full px-3 py-2.5 rounded-xl text-sm bg-slate-800/50 border border-white/10 text-slate-200 focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors';

  return (
    <Modal isOpen={!!user} onClose={onClose} title="Chỉnh sửa người dùng" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="text-sm text-slate-400 mb-3">
            <span className="text-slate-200 font-medium">{user?.fullName}</span> — {user?.email}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Vai trò</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
            <option value="ROLE_USER">Người dùng</option>
            <option value="ROLE_ADMIN">Quản trị viên</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Trạng thái</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            <option value="ACTIVE">Hoạt động</option>
            <option value="INACTIVE">Không hoạt động</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors disabled:opacity-50">Hủy</button>
          <button type="submit" disabled={isSaving} className="px-5 py-2 text-sm font-medium rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors disabled:opacity-50">
            {isSaving ? 'Đang lưu...' : 'Cập nhật'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ==================== Badges ====================

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === 'ROLE_ADMIN';
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border',
      isAdmin ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    )}>
      <Shield className="h-3 w-3" />
      {isAdmin ? 'Admin' : 'User'}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const active = status === 'ACTIVE';
  return (
    <span className={cn('px-2 py-0.5 text-xs font-medium rounded-full border',
      active ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'
    )}>
      {active ? 'Hoạt động' : 'Không hoạt động'}
    </span>
  );
}
