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
'use client';

import { useEffect, useState } from 'react';
import { getSession } from '@/actions/auth';
import { StoreHeaderClient } from './StoreHeaderClient';

export function StoreHeader() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    getSession()
      .then((session) => {
        if (isMounted) setUser(session?.user ?? null);
      })
      .catch(() => {
        if (isMounted) setUser(null);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return <StoreHeaderClient user={user} />;
}
