'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { MainLayout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { isUserLoggedIn } from '@/lib/auth-api';
import { useRouter, usePathname } from 'next/navigation';
import { formatVND } from '@/lib/utils';

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const { addItem } = useCartStore();
  const { isAuthenticated: _isAuthenticated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const handleAddToCart = (item: typeof items[0]) => {
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    addItem({
      id: item.id,
      productId: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
    });
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-transparent">
        <section className="bg-gradient-to-br from-pink-50 to-rose-50 border-b">
          <div className="container mx-auto px-4 py-10">
            <div className="flex items-center gap-3 mb-2">
              <Heart className="w-8 h-8 text-rose-500" />
              <h1 className="text-3xl font-bold text-foreground">Danh Sách Yêu Thích</h1>
            </div>
            <p className="text-muted-foreground">{items.length} sản phẩm đã lưu</p>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="w-20 h-20 mx-auto mb-6 rounded-full bg-rose-100 flex items-center justify-center">
                <Heart className="w-10 h-10 text-rose-300" />
              </motion.div>
              <h2 className="text-xl font-bold text-foreground mb-2">Danh sách yêu thích trống</h2>
              <p className="text-muted-foreground mb-6">Hãy bắt đầu lưu những sản phẩm bạn yêu thích!</p>
              <Link href="/products"><Button>Khám Phá Sản Phẩm</Button></Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="bg-white rounded-2xl border shadow-sm overflow-hidden group"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      <Image src={item.image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      {item.isAISuggested && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-gradient-to-r from-violet-500 to-purple-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> AI Gợi Ý
                        </div>
                      )}
                      {!item.inStock && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <span className="bg-white text-foreground px-4 py-2 rounded-full font-medium text-sm">Hết Hàng</span>
                        </div>
                      )}
                      <button onClick={() => removeItem(item.id)} className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-red-50 transition-colors group/btn">
                        <Trash2 className="w-4 h-4 text-slate-400 group-hover/btn:text-red-500" />
                      </button>
                    </div>

                    <div className="p-4">
                      <Link href={`/products/${item.id}`}>
                        <h3 className="font-medium text-foreground hover:text-primary transition-colors line-clamp-2 mb-2">{item.name}</h3>
                      </Link>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-lg font-bold text-foreground">{formatVND(item.price)}</span>
                        {item.originalPrice && <span className="text-sm text-muted-foreground line-through">{formatVND(item.originalPrice)}</span>}
                      </div>
                      <Button size="sm" className="w-full flex items-center gap-2" disabled={!item.inStock} onClick={() => handleAddToCart(item)}>
                        <ShoppingCart className="w-4 h-4" />
                        {item.inStock ? 'Thêm Vào Giỏ' : 'Hết Hàng'}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
