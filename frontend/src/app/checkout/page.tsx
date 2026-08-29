'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Mail, User, MapPin, Phone, CheckCircle, Sparkles, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useOrderStore } from '@/store/order-store';
import { AnimatedInput } from '@/components/checkout/animated-input';
import { PaymentMethodSelector } from '@/components/checkout/payment-method-selector';
import { MainLayout } from '@/components/layout';
import { OrderSummary } from '@/components/checkout/order-summary';
import { checkoutApi } from '@/lib/order-api';
import { clearCartApi, addToCartApi } from '@/lib/cart-api';

type PaymentMethod = 'card' | 'bank' | 'mobile' | 'wallet';

interface FormData {
  email: string;
  fullName: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  paymentMethod: PaymentMethod | null;
}

interface FormErrors {
  [key: string]: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: '',
    fullName: '',
    phone: '',
    address: '',
    ward: '',
    district: '',
    city: '',
    paymentMethod: null,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const { items, getCartSummary, promoCode, clearCart } = useCartStore();
  const { addOrder } = useOrderStore();
  const { subtotal, discount, total } = getCartSummary();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const updateField = useCallback((field: keyof FormData, value: string | PaymentMethod | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  const validateVietnamesePhone = (phone: string): boolean => {
    return /^(0[35789])\d{8}$/.test(phone.replace(/\s|-/g, ''));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email) newErrors.email = 'Vui lòng nhập email';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';
    if (!formData.fullName) newErrors.fullName = 'Vui lòng nhập họ và tên';
    else if (formData.fullName.trim().split(/\s+/).length < 2) newErrors.fullName = 'Vui lòng nhập đầy đủ họ và tên';
    if (!formData.phone) newErrors.phone = 'Vui lòng nhập số điện thoại';
    else if (!validateVietnamesePhone(formData.phone)) newErrors.phone = 'Số điện thoại không hợp lệ (VD: 0912345678)';
    if (!formData.address) newErrors.address = 'Vui lòng nhập địa chỉ';
    if (!formData.district) newErrors.district = 'Vui lòng nhập Quận/Huyện';
    if (!formData.city) newErrors.city = 'Vui lòng nhập Tỉnh/Thành phố';
    if (!formData.paymentMethod) newErrors.paymentMethod = 'Vui lòng chọn phương thức thanh toán';

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const addressParts = [formData.address, formData.ward, formData.district, formData.city].filter(Boolean);
    const fullAddress = addressParts.join(', ');

    const paymentMethodLabels: Record<string, string> = {
      card: 'Thẻ tín dụng/ghi nợ',
      bank: 'Chuyển khoản ngân hàng',
      mobile: 'Ví điện tử',
      wallet: 'Thanh toán khi nhận hàng (COD)',
    };

    const orderItems = items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    }));

    try {
      // Đảm bảo giỏ hàng trên frontend được đồng bộ 100% với backend trước khi checkout
      try {
        await clearCartApi();
        for (const item of items) {
          await addToCartApi(Number(item.id), item.quantity);
        }
      } catch (syncError) {
        console.error('Failed to sync cart:', syncError);
        throw new Error('Không thể đồng bộ giỏ hàng với máy chủ.');
      }

      await checkoutApi({
        shippingAddress: fullAddress,
        phone: formData.phone,
      });
      
      addOrder({
        items: orderItems,
        total: total,
        shippingAddress: fullAddress,
        customerName: formData.fullName,
        customerPhone: formData.phone,
        customerEmail: formData.email,
        paymentMethod: paymentMethodLabels[formData.paymentMethod || ''] || 'Không xác định',
      });

      // Nếu chọn VNPay (id = mobile)
      if (formData.paymentMethod === 'mobile') {
        const orderAmount = total || 1497000;
        const res = await fetch(`/api/payment/vnpay/create-url?amount=${orderAmount}`);
        const data = await res.json();
        
        if (data && data.url) {
          clearCart();
          // Chuyển hướng người dùng sang trang thanh toán của VNPay
          window.location.href = data.url;
          return;
        } else {
          throw new Error('Không thể tạo URL thanh toán VNPay');
        }
      }

      // Các phương thức khác (COD) thì hiện Success Screen luôn
      clearCart();
      setIsSubmitting(false);
      setOrderSuccess(true);

      setTimeout(() => {
        router.push('/orders');
      }, 3000);
    } catch (error: any) {
      console.error('Failed to checkout:', error);
      setIsSubmitting(false);
      alert(`Có lỗi xảy ra: ${error?.message || 'Vui lòng thử lại!'}`);
    }
  };

  const orderItems = items.length > 0 ? items.map(item => ({
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    image: item.image,
  })) : [];

  if (!isMounted) {
    return null; // Tránh lỗi Hydration
  }

  if (orderSuccess) {
    return (
      <MainLayout hideHeader>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-10 max-w-md bg-white rounded-3xl shadow-xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="w-24 h-24 mx-auto mb-6 rounded-full bg-emerald-50 flex items-center justify-center border-4 border-emerald-100"
            >
              <CheckCircle className="w-12 h-12 text-emerald-500" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Đặt Hàng Thành Công!</h1>
            <p className="text-gray-500 mb-6">
              Cảm ơn bạn đã tin tưởng. Chúng tôi đã gửi chi tiết đơn hàng vào email của bạn.
            </p>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 3 }}
                    className="h-full bg-emerald-500"
                />
            </div>
            <p className="text-sm text-gray-400 mt-4">Đang tự động chuyển hướng...</p>
          </motion.div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout hideHeader>
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm group-hover:scale-105 transition-all">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <span className="hidden sm:block text-2xl font-bold tracking-tight text-gray-900">
                  Nutra<span className="text-emerald-600">Well</span>
                </span>
              </Link>
            </div>
            <h1 className="text-xl font-semibold text-gray-800 hidden md:block">Thanh Toán An Toàn</h1>
            <Link href="/cart">
              <button className="flex items-center gap-2 text-gray-500 hover:text-gray-900 font-medium transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden sm:block">Giỏ hàng</span>
              </button>
            </Link>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 mt-8">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            <div className="w-full lg:w-2/3 space-y-6">
              <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">1</div>
                    <h2 className="text-xl font-bold text-gray-900">Thông tin liên hệ</h2>
                </div>
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <AnimatedInput
                        label="Họ và Tên"
                        icon={User}
                        value={formData.fullName}
                        onChange={(v) => updateField('fullName', v)}
                        error={errors.fullName}
                        placeholder="Nguyễn Văn A"
                    />
                    <AnimatedInput
                        label="Số Điện Thoại"
                        icon={Phone}
                        type="tel"
                        value={formData.phone}
                        onChange={(v) => updateField('phone', v)}
                        error={errors.phone}
                        placeholder="0912345678"
                    />
                  </div>
                  <AnimatedInput
                    label="Địa chỉ Email"
                    icon={Mail}
                    type="email"
                    value={formData.email}
                    onChange={(v) => updateField('email', v)}
                    error={errors.email}
                    placeholder="VD: email@example.com"
                  />
                </div>
              </section>

              <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">2</div>
                    <h2 className="text-xl font-bold text-gray-900">Địa chỉ giao hàng</h2>
                </div>
                <div className="space-y-4">
                  <AnimatedInput
                    label="Số nhà, Tên đường"
                    icon={MapPin}
                    value={formData.address}
                    onChange={(v) => updateField('address', v)}
                    error={errors.address}
                    placeholder="VD: 123 Lê Lợi"
                  />
                  <div className="grid sm:grid-cols-3 gap-4">
                    <AnimatedInput
                      label="Phường/Xã"
                      value={formData.ward}
                      onChange={(v) => updateField('ward', v)}
                      placeholder="Tùy chọn"
                    />
                    <AnimatedInput
                      label="Quận/Huyện"
                      value={formData.district}
                      onChange={(v) => updateField('district', v)}
                      error={errors.district}
                    />
                    <AnimatedInput
                      label="Tỉnh/Thành phố"
                      value={formData.city}
                      onChange={(v) => updateField('city', v)}
                      error={errors.city}
                    />
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">3</div>
                    <h2 className="text-xl font-bold text-gray-900">Phương thức thanh toán</h2>
                </div>
                <PaymentMethodSelector
                  selected={formData.paymentMethod}
                  onSelect={(m) => updateField('paymentMethod', m)}
                />
                {errors.paymentMethod && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-500 text-sm mt-3"
                  >
                    {errors.paymentMethod}
                  </motion.p>
                )}
              </section>

            </div>

            <div className="w-full lg:w-1/3 space-y-6">
                <div className="sticky top-28">
                    <OrderSummary
                        items={orderItems}
                        subtotal={subtotal}
                        discount={discount}
                        shipping={0}
                        total={total}
                        promoCode={promoCode?.code}
                        onCheckout={handleSubmit}
                        isSubmitting={isSubmitting}
                    />

                    <div className="mt-6">
                        <p className="text-xs text-center text-gray-500 mt-4 leading-relaxed">
                            Bằng việc đặt hàng, bạn đồng ý với <Link href="/info/terms" className="text-emerald-600 hover:underline">Điều khoản</Link> và <Link href="/info/privacy" className="text-emerald-600 hover:underline">Chính sách bảo mật</Link> của chúng tôi.
                        </p>
                    </div>
                </div>
            </div>

          </div>
        </main>
      </div>
    </MainLayout>
  );
}
