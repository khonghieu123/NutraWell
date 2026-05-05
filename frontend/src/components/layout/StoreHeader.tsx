// src/components/layout/StoreHeader.tsx
// ========================================================================================
// Header Trang Chủ (Storefront) — Đồng bộ trạng thái đăng nhập từ Server
// ========================================================================================
// Đây là Server Component đọc session từ HTTP-Only Cookie (nutrawell-session)
// để xác định trạng thái đăng nhập thực tế trên server-side.
//
// Logic hiển thị:
//   - KHÔNG có session       → Hiện nút "Đăng nhập / Đăng ký"
//   - Có session + ROLE_ADMIN → "Chào, [Tên]" + "Vào trang Quản trị" + "Đăng xuất"
//   - Có session + ROLE_USER  → "Chào, [Tên]" + "Đăng xuất"
// ========================================================================================

import { getSession } from '@/actions/auth';
import { StoreHeaderClient } from './StoreHeaderClient';

/**
 * Server Component: Đọc session cookie trên server rồi truyền xuống Client Component.
 * Đảm bảo trạng thái đăng nhập luôn chính xác, không phụ thuộc vào Zustand/localStorage.
 */
export async function StoreHeader() {
  const session = await getSession();

  return (
    <StoreHeaderClient
      user={session?.user ?? null}
    />
  );
}
