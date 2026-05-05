'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Mail, User, MapPin, Phone, CreditCard, Calendar, Lock, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useOrderStore } from '@/store/order-store';
import { CheckoutStepper } from '@/components/checkout/checkout-stepper';
import { AnimatedInput } from '@/components/checkout/animated-input';
import { PaymentMethodSelector } from '@/components/checkout/payment-method-selector';
import { MainLayout } from '@/components/layout';
import { OrderSummary } from '@/components/checkout/order-summary';
import { StepTransition } from '@/components/checkout/step-transition';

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
  cardNumber: string;
  expiryDate: string;
  cvv: string;
}

interface FormErrors {
  [key: string]: string;
}

const steps = [
  { id: 1, name: 'Thông tin', icon: 'user' as const },
  { id: 2, name: 'Thanh toán', icon: 'payment' as const },
  { id: 3, name: 'Xác nhận', icon: 'review' as const },
];

export default function CheckoutPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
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
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const { items, getCartSummary, promoCode, clearCart } = useCartStore();
  const { addOrder } = useOrderStore();
  const { subtotal, discount, total } = getCartSummary();

  const updateField = useCallback((field: keyof FormData, value: string | PaymentMethod | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }, []);

  const validateVietnamesePhone = (phone: string): boolean => {
    // Vietnamese phone: 0[3|5|7|8|9]xxxxxxxx (10 digits)
    return /^(0[35789])\d{8}$/.test(phone.replace(/\s|-/g, ''));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};

    if (step === 1) {
      if (!formData.email) newErrors.email = 'Vui lòng nhập email';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';
      if (!formData.fullName) newErrors.fullName = 'Vui lòng nhập họ và tên';
      else if (formData.fullName.trim().split(/\s+/).length < 2) newErrors.fullName = 'Vui lòng nhập đầy đủ họ và tên';
      if (!formData.phone) newErrors.phone = 'Vui lòng nhập số điện thoại';
      else if (!validateVietnamesePhone(formData.phone)) newErrors.phone = 'Số điện thoại không hợp lệ (VD: 0912345678)';
      if (!formData.address) newErrors.address = 'Vui lòng nhập địa chỉ';
      if (!formData.district) newErrors.district = 'Vui lòng nhập Quận/Huyện';
      if (!formData.city) newErrors.city = 'Vui lòng nhập Tỉnh/Thành phố';
    }

    if (step === 2) {
      if (!formData.paymentMethod) newErrors.paymentMethod = 'Vui lòng chọn phương thức thanh toán';
      if (formData.paymentMethod === 'card') {
        if (!formData.cardNumber) newErrors.cardNumber = 'Vui lòng nhập số thẻ';
        else if (formData.cardNumber.replace(/\s/g, '').length < 16) newErrors.cardNumber = 'Số thẻ phải có 16 chữ số';
        if (!formData.expiryDate) newErrors.expiryDate = 'Vui lòng nhập ngày hết hạn';
        else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.expiryDate)) newErrors.expiryDate = 'Định dạng MM/YY';
        if (!formData.cvv) newErrors.cvv = 'Vui lòng nhập CVV';
        else if (!/^\d{3,4}$/.test(formData.cvv)) newErrors.cvv = 'CVV gồm 3-4 chữ số';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goToStep = (step: number) => {
    if (step > currentStep && !validateStep(currentStep)) return;
    setDirection(step > currentStep ? 1 : -1);
    setCurrentStep(step);
  };

  const nextStep = () => goToStep(currentStep + 1);
  const prevStep = () => goToStep(currentStep - 1);

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    setIsSubmitting(true);

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Build shipping address string
    const addressParts = [formData.address, formData.ward, formData.district, formData.city].filter(Boolean);
    const fullAddress = addressParts.join(', ');

    // Map payment method for display
    const paymentMethodLabels: Record<string, string> = {
      card: 'Thẻ tín dụng/ghi nợ',
      bank: 'Chuyển khoản ngân hàng',
      mobile: 'Ví điện tử',
      wallet: 'Thanh toán khi nhận hàng (COD)',
    };

    // Save order to order store
    const orderItems = items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    }));

    addOrder({
      items: orderItems,
      total: total,
      shippingAddress: fullAddress,
      customerName: formData.fullName,
      customerPhone: formData.phone,
      customerEmail: formData.email,
      paymentMethod: paymentMethodLabels[formData.paymentMethod || ''] || 'Không xác định',
    });

    clearCart();
    setIsSubmitting(false);
    setOrderSuccess(true);

    // Redirect to orders page after 3 seconds
    setTimeout(() => {
      router.push('/orders');
    }, 3000);
  };

  // Mock items for demo
  const orderItems = items.length > 0 ? items.map(item => ({
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    image: item.image,
  })) : [
    { id: '1', name: 'Whey Protein Isolate Cao Cấp', quantity: 1, price: 999000, image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&h=400&fit=crop' },
    { id: '2', name: 'Omega-3 Dầu Cá Viên Nang', quantity: 2, price: 499000, image: 'https://images.unsplash.com/photo-1550572017-4272f0b90040?w=400&h=400&fit=crop' },
  ];

  // Success screen
  if (orderSuccess) {
    return (
      <MainLayout hideHeader>
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #cffafe 50%, #a7f3d0 100%)' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-8 max-w-md"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center"
            >
              <CheckCircle className="w-12 h-12 text-green-500" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Đặt Hàng Thành Công!</h1>
            <p className="text-gray-600 mb-6">
              Cảm ơn bạn đã đặt hàng. Chúng tôi sẽ gửi thông tin đơn hàng qua email.
            </p>
            <p className="text-sm text-gray-400">Đang chuyển hướng đến trang đơn hàng...</p>
          </motion.div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout hideHeader>
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #cffafe 50%, #a7f3d0 100%)', backgroundAttachment: 'fixed' }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-emerald-100/50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/cart">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              Quay Lại Giỏ Hàng
            </motion.button>
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Thanh Toán</h1>
          <div className="w-24" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stepper */}
        <div className="mb-12">
          <CheckoutStepper steps={steps} currentStep={currentStep} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Area */}
          <div className="lg:col-span-2">
            <StepTransition step={currentStep} direction={direction}>
              {currentStep === 1 && (
                <motion.div className="space-y-6">
                  <div className="bg-white rounded-2xl p-8 shadow-sm border">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Thông Tin Liên Hệ</h2>
                    <div className="space-y-5">
                      <AnimatedInput
                        label="Địa chỉ Email"
                        icon={Mail}
                        type="email"
                        value={formData.email}
                        onChange={(v) => updateField('email', v)}
                        error={errors.email}
                      />
                      <AnimatedInput
                        label="Họ và Tên"
                        icon={User}
                        value={formData.fullName}
                        onChange={(v) => updateField('fullName', v)}
                        error={errors.fullName}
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
                  </div>

                  <div className="bg-white rounded-2xl p-8 shadow-sm border">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Địa Chỉ Giao Hàng</h2>
                    <div className="space-y-5">
                      <AnimatedInput
                        label="Số nhà, Tên đường"
                        icon={MapPin}
                        value={formData.address}
                        onChange={(v) => updateField('address', v)}
                        error={errors.address}
                        placeholder="VD: 123 Nguyễn Huệ"
                      />
                      <AnimatedInput
                        label="Phường/Xã (Tùy chọn)"
                        value={formData.ward}
                        onChange={(v) => updateField('ward', v)}
                        placeholder="VD: Phường Bến Nghé"
                      />
                      <div className="grid sm:grid-cols-2 gap-5">
                        <AnimatedInput
                          label="Quận/Huyện"
                          value={formData.district}
                          onChange={(v) => updateField('district', v)}
                          error={errors.district}
                          placeholder="VD: Quận 1"
                        />
                        <AnimatedInput
                          label="Tỉnh/Thành phố"
                          value={formData.city}
                          onChange={(v) => updateField('city', v)}
                          error={errors.city}
                          placeholder="VD: TP. Hồ Chí Minh"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div className="space-y-6">
                  <div className="bg-white rounded-2xl p-8 shadow-sm border">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Phương Thức Thanh Toán</h2>
                    <PaymentMethodSelector
                      selected={formData.paymentMethod}
                      onSelect={(m) => updateField('paymentMethod', m)}
                    />
                    {errors.paymentMethod && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-500 text-sm mt-4"
                      >
                        {errors.paymentMethod}
                      </motion.p>
                    )}
                  </div>

                  <AnimatePresence>
                    {formData.paymentMethod === 'card' && (
                      <motion.div
                        initial={{ opacity: 0, y: 20, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -20, height: 0 }}
                        className="bg-white rounded-2xl p-8 shadow-sm border overflow-hidden"
                      >
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Thông Tin Thẻ</h2>
                        <div className="space-y-5">
                          <AnimatedInput
                            label="Số Thẻ"
                            icon={CreditCard}
                            value={formData.cardNumber}
                            onChange={(v) => updateField('cardNumber', v)}
                            error={errors.cardNumber}
                            placeholder="1234 5678 9012 3456"
                          />
                          <div className="grid sm:grid-cols-2 gap-5">
                            <AnimatedInput
                              label="Ngày Hết Hạn"
                              icon={Calendar}
                              value={formData.expiryDate}
                              onChange={(v) => updateField('expiryDate', v)}
                              error={errors.expiryDate}
                              placeholder="MM/YY"
                            />
                            <AnimatedInput
                              label="CVV"
                              icon={Lock}
                              type="password"
                              value={formData.cvv}
                              onChange={(v) => updateField('cvv', v)}
                              error={errors.cvv}
                              placeholder="***"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div className="space-y-6">
                  <div className="bg-white rounded-2xl p-8 shadow-sm border">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Xác Nhận Đơn Hàng</h2>

                    <div className="space-y-6">
                      {/* Contact info review */}
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <h3 className="font-semibold text-gray-700 mb-2">Liên hệ</h3>
                        <p className="text-gray-900">{formData.email}</p>
                        <p className="text-gray-600">{formData.fullName}</p>
                        <p className="text-gray-600">{formData.phone}</p>
                      </div>

                      {/* Shipping review */}
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <h3 className="font-semibold text-gray-700 mb-2">Địa chỉ giao hàng</h3>
                        <p className="text-gray-900">{formData.address}</p>
                        <p className="text-gray-600">
                          {[formData.ward, formData.district, formData.city].filter(Boolean).join(', ')}
                        </p>
                      </div>

                      {/* Payment review */}
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <h3 className="font-semibold text-gray-700 mb-2">Thanh toán</h3>
                        <p className="text-gray-900 capitalize">
                          {formData.paymentMethod === 'card' && 'Thẻ tín dụng/ghi nợ'}
                          {formData.paymentMethod === 'bank' && 'Chuyển khoản ngân hàng'}
                          {formData.paymentMethod === 'mobile' && 'Ví điện tử'}
                          {formData.paymentMethod === 'wallet' && 'Thanh toán khi nhận hàng (COD)'}
                          {formData.paymentMethod === 'card' && formData.cardNumber && (
                            <span className="text-gray-600"> kết thúc {formData.cardNumber.slice(-4)}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Terms */}
                  <motion.div
                    className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/20"
                    animate={{ scale: [1, 1.01, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <p className="text-sm text-gray-700">
                      Bằng việc đặt hàng, bạn đồng ý với{' '}
                      <Link href="/info/terms" className="text-primary font-medium hover:underline">Điều Khoản Dịch Vụ</Link>
                      {' '}và{' '}
                      <Link href="/info/privacy" className="text-primary font-medium hover:underline">Chính Sách Bảo Mật</Link>
                      {' '}của chúng tôi.
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </StepTransition>

            {/* Navigation Buttons */}
            <motion.div
              className="flex justify-between mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={prevStep}
                disabled={currentStep === 1}
                className="px-6 py-3 rounded-xl border-2 border-gray-200 font-semibold text-gray-700 hover:border-gray-300 disabled:opacity-0 disabled:pointer-events-none flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Quay Lại
              </motion.button>

              {currentStep < 3 ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={nextStep}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-semibold shadow-lg flex items-center gap-2"
                >
                  Tiếp Tục
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold shadow-lg flex items-center gap-2 disabled:opacity-70"
                  animate={{
                    boxShadow: isSubmitting ? undefined : [
                      '0 8px 30px rgba(16, 185, 129, 0.3)',
                      '0 12px 40px rgba(16, 185, 129, 0.5)',
                      '0 8px 30px rgba(16, 185, 129, 0.3)',
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {isSubmitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      Đặt Hàng
                    </>
                  )}
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <OrderSummary
              items={orderItems}
              subtotal={subtotal || 1497000}
              discount={discount}
              shipping={0}
              total={total || 1497000}
              promoCode={promoCode?.code}
            />
          </div>
        </div>
      </main>
    </div>
    </MainLayout>
  );
}
