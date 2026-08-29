'use client';

import { use, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Package, Loader2, CheckCircle, ShoppingCart, Star, ThumbsUp, UserCircle, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  ImageGallery,
  AnimatedPrice,
  QuantityStepper,
  AddToCartButton,
  ProductAccordion,
  MobileStickyBar,
} from '@/components/products/detail';
import { MainLayout } from '@/components/layout';
import { PharmacyProductGrid } from '@/components/sections/pharmacy-product-grid';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { fetchProductById, fetchProductBySlug } from '@/lib/product-api';
import { isUserLoggedIn } from '@/lib/auth-api';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  const [quantity, setQuantity] = useState(1);
  const [toastVisible, setToastVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated: _isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const isNumeric = /^\d+$/.test(id);
  const productId = isNumeric ? parseInt(id, 10) : null;

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => {
      if (isNumeric && productId !== null) {
        return fetchProductById(productId);
      }
      return fetchProductBySlug(id);
    },
    enabled: true,
  });

  const handleAddToCart = () => {
    if (!product) return;
    
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    
    addItem({
      id: String(product.id),
      productId: String(product.id),
      name: product.name,
      price: product.price,
      image: product.thumbnailUrl || '',
      quantity,
    });
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
    // Reset quantity after adding
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!product) return;
    
    if (!isUserLoggedIn()) {
      router.push(`/auth/login?returnUrl=${encodeURIComponent('/checkout')}`);
      return;
    }
    
    addItem({
      id: String(product.id),
      productId: String(product.id),
      name: product.name,
      price: product.price,
      image: product.thumbnailUrl || '',
      quantity,
    });
    
    router.push('/checkout');
  };

  // Loading state
  if (isLoading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-transparent flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Đang tải sản phẩm...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-transparent flex items-center justify-center">
          <div className="text-center space-y-4">
            <Package className="w-12 h-12 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-semibold">Không tìm thấy sản phẩm</h2>
            <p className="text-muted-foreground">Sản phẩm không tồn tại hoặc đã bị xóa.</p>
            <Link href="/products">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Quay lại danh sách
              </Button>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const inStock = product.stock > 0;

  // Build images array (for now just thumbnailUrl if available)
  const images = product.thumbnailUrl ? [product.thumbnailUrl] : [];

  // Build accordion sections from real data
  const accordionSections = [
    {
      id: 'description',
      title: 'Mô Tả',
      content: product.description ? (
        <div dangerouslySetInnerHTML={{ __html: product.description }} />
      ) : (
        <p className="text-muted-foreground">Chưa có mô tả cho sản phẩm này.</p>
      ),
      defaultExpanded: true,
    },
    ...(product.usageInstruction
      ? [
          {
            id: 'usage',
            title: 'Hướng Dẫn Sử Dụng',
            content: (
              <div dangerouslySetInnerHTML={{ __html: product.usageInstruction }} />
            ),
          },
        ]
      : []),
    {
      id: 'shipping',
      title: 'Vận Chuyển & Đổi Trả',
      content:
        'Miễn phí vận chuyển cho đơn hàng trên 500.000₫. Giao hàng tiêu chuẩn 3-5 ngày làm việc. Đảm bảo hoàn tiền trong 30 ngày nếu bạn không hài lòng.',
    },
  ];

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50/40 pb-24 lg:pb-12 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-br from-indigo-100/40 via-emerald-50/40 to-teal-100/40 pointer-events-none blur-3xl" />
        
        <div className="container mx-auto px-4 py-8 relative z-10">
          {/* Back Button */}
          <Link href="/products">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay Lại Sản Phẩm
            </Button>
          </Link>

          {/* Product Detail */}
          <motion.div
            className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-6 lg:p-10 max-w-6xl mx-auto shadow-[0_20px_80px_rgba(16,185,129,0.06)] ring-1 ring-white border border-slate-100/60"
            variants={fadeIn}
            initial="initial"
            animate="animate"
          >
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Left: Image */}
              <div ref={heroRef}>
                {images.length > 0 ? (
                  <ImageGallery
                    images={images}
                    productName={product.name}
                  />
                ) : (
                  <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                    <div className="text-center space-y-3">
                      <Package className="w-16 h-16 text-muted-foreground/40 mx-auto" />
                      <p className="text-sm text-muted-foreground/60">Chưa có hình ảnh</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Product Info */}
              <div className="space-y-6">
                {/* Category */}
                <p className="text-sm text-muted-foreground uppercase tracking-wide">
                  {product.categoryName}
                </p>

                {/* Title */}
                <h1 className="text-3xl lg:text-[2.5rem] leading-tight font-extrabold text-slate-800 drop-shadow-sm">
                  {product.name}
                </h1>

                {/* Price */}
                <AnimatedPrice
                  price={product.price}
                  originalPrice={product.originalPrice ?? undefined}
                />

                {/* Short description (plain text) */}
                {product.description && (
                  <p className="text-muted-foreground leading-relaxed line-clamp-3">
                    {product.description.replace(/<[^>]*>/g, '').substring(0, 200)}
                    {product.description.length > 200 ? '...' : ''}
                  </p>
                )}

                {/* Stock Status */}
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-500'}`}
                  />
                  <span className="text-sm text-muted-foreground">
                    {inStock
                      ? `Còn hàng (${product.stock} sản phẩm)`
                      : 'Hết hàng'}
                  </span>
                </div>

                {/* AI Score */}
                {product.aiScore > 0 && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm">
                    <span className="font-medium">AI Score:</span>
                    <span className="font-bold">{product.aiScore.toFixed(0)}</span>
                  </div>
                )}

                {/* Quantity & Add to Cart */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Số lượng
                    </label>
                    <QuantityStepper
                      value={quantity}
                      onChange={setQuantity}
                      max={product.stock}
                      disabled={!inStock}
                    />
                  </div>

                  <div className="flex-1 w-full sm:w-auto sm:pt-7 flex flex-col sm:flex-row items-center gap-3">
                    <AddToCartButton
                      productId={String(product.id)}
                      quantity={quantity}
                      onAddToCart={handleAddToCart}
                      disabled={!inStock}
                      className="w-full sm:w-auto flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold border-2 border-emerald-200 shadow-none"
                    />
                    
                    <Button
                      onClick={handleBuyNow}
                      disabled={!inStock}
                      className="w-full sm:w-auto flex-1 h-[56px] rounded-[1rem] bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-bold text-[15px] shadow-[0_8px_25px_rgba(244,63,94,0.3)] transition-all hover:shadow-[0_10px_30px_rgba(244,63,94,0.4)] hover:-translate-y-0.5"
                    >
                      Mua Ngay
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Product Details Accordion */}
          <div className="max-w-6xl mx-auto mt-10">
            <ProductAccordion sections={accordionSections} />
          </div>

          {/* Customer Reviews Section */}
          <div className="max-w-6xl mx-auto mt-10 bg-white rounded-[2.5rem] p-6 lg:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 relative z-10 gap-4">
              <h2 className="text-xl lg:text-2xl font-extrabold text-slate-800 flex items-center gap-3">
                <span className="w-2.5 h-8 bg-gradient-to-b from-amber-400 to-orange-500 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)]"></span>
                Đánh Giá Của Khách Hàng
              </h2>
              <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-full border border-amber-100 w-fit">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <span className="font-bold text-amber-700">4.9</span>
                <span className="text-sm text-amber-600/80 font-medium">(128 đánh giá)</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 relative z-10">
              {/* Review 1 */}
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-100 hover:shadow-md hover:border-amber-100 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <UserCircle className="w-10 h-10 text-slate-300" />
                    <div>
                      <p className="font-bold text-slate-700 text-sm">Trần Văn Hoàng</p>
                      <p className="text-xs text-slate-400">Đã mua hàng - 2 ngày trước</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />)}
                  </div>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">"Sản phẩm rất tốt, giao hàng cực kỳ nhanh chóng. Đóng gói cẩn thận, date còn rất xa. Chắc chắn sẽ quay lại ủng hộ nhà thuốc."</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 cursor-pointer hover:text-emerald-600 transition-colors">
                  <ThumbsUp className="w-3.5 h-3.5" /> Hữu ích (12)
                </div>
              </div>

              {/* Review 2 */}
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-100 hover:shadow-md hover:border-amber-100 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <UserCircle className="w-10 h-10 text-slate-300" />
                    <div>
                      <p className="font-bold text-slate-700 text-sm">Nguyễn Thị Mai</p>
                      <p className="text-xs text-slate-400">Đã mua hàng - 1 tuần trước</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />)}
                  </div>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">"Chất lượng tuyệt vời. Mình mua cho người nhà dùng thấy hiệu quả rõ rệt. Dịch vụ chăm sóc khách hàng cũng rất tận tình giải đáp."</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 cursor-pointer hover:text-emerald-600 transition-colors">
                  <ThumbsUp className="w-3.5 h-3.5" /> Hữu ích (8)
                </div>
              </div>
            </div>
            
            <div className="mt-6 text-center">
              <Button variant="outline" className="rounded-full border-slate-200 text-slate-600 hover:text-amber-700 hover:bg-amber-50 hover:border-amber-200 transition-colors">
                <MessageSquare className="w-4 h-4 mr-2" /> Xem tất cả 128 đánh giá
              </Button>
            </div>
          </div>

          {/* Recommended Products */}
          <div className="max-w-6xl mx-auto mt-10">
            <PharmacyProductGrid 
              title="Gợi Ý Dành Cho Bạn" 
              subtitle="Các sản phẩm khách hàng thường mua cùng"
              type="normal"
            />
          </div>
        </div>

        {/* Mobile Sticky Bar */}
        {product && (
          <MobileStickyBar
            product={product}
            quantity={quantity}
            onQuantityChange={setQuantity}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            triggerRef={heroRef}
          />
        )}

        {/* Add to Cart Toast */}
        <AnimatePresence>
          {toastVisible && product && (
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
            >
              <div className="flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] border border-green-100">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0"
                >
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </motion.div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Đã thêm vào giỏ hàng!</p>
                  <p className="text-xs text-gray-500 max-w-[200px] truncate">{product.name}</p>
                </div>
                <ShoppingCart className="w-5 h-5 text-primary ml-2" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MainLayout>
  );
}
