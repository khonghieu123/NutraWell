import { StoreHeader } from './StoreHeader';
import { Footer } from './footer';

interface MainLayoutProps {
  children: React.ReactNode;
  hideHeader?: boolean;
  hideFooter?: boolean;
}

/**
 * Layout chính cho trang Storefront.
 * Sử dụng StoreHeader (Server Component) để đọc session từ HTTP-Only Cookie,
 * đảm bảo trạng thái đăng nhập luôn đồng bộ chính xác.
 */
export async function MainLayout({
  children,
  hideHeader = false,
  hideFooter = false,
}: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {!hideHeader && <StoreHeader />}
      <main className="flex-1 pt-2">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
}
