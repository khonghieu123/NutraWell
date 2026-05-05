'use client';

import { use, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Package, Loader2, CheckCircle, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import {
  ImageGallery,
  AnimatedPrice,
  QuantityStepper,
  AddToCartButton,
  ProductAccordion,
  MobileStickyBar,
} from '@/components/products/detail';
import { MainLayout } from '@/components/layout';
import { useCartStore } from '@/store/cart-store';
import { fetchProductById } from '@/lib/product-api';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  const [quantity, setQuantity] = useState(1);
  const [toastVisible, setToastVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCartStore();

  const productId = parseInt(id, 10);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId),
    enabled: !isNaN(productId),
  });

  const handleAddToCart = () => {
    if (!product) return;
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
      <div className="min-h-screen bg-background pb-24 lg:pb-8">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link href="/products">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay Lại Sản Phẩm
            </Button>
          </Link>

          {/* Product Detail */}
          <motion.div
            className="glass-lg rounded-container p-6 lg:p-8 max-w-6xl mx-auto"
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
                <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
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

                  <div className="flex-1 w-full sm:w-auto sm:pt-7">
                    <AddToCartButton
                      productId={String(product.id)}
                      quantity={quantity}
                      onAddToCart={handleAddToCart}
                      disabled={!inStock}
                      className="w-full sm:w-auto"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Product Details Accordion */}
          <div className="max-w-6xl mx-auto mt-8">
            <ProductAccordion sections={accordionSections} />
          </div>
        </div>

        {/* Mobile Sticky Bar */}
        {product && (
          <MobileStickyBar
            product={product}
            quantity={quantity}
            onQuantityChange={setQuantity}
            onAddToCart={handleAddToCart}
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
