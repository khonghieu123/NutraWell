'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight, Home } from 'lucide-react';
import { MainLayout } from '@/components/layout';
import Link from 'next/link';

export default function PaymentResultPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'success' | 'failed' | 'loading'>('loading');
  const [amount, setAmount] = useState<string>('0');
  const [orderId, setOrderId] = useState<string>('');

  useEffect(() => {
    // VNPay params
    const responseCode = searchParams.get('vnp_ResponseCode');
    const vnpAmount = searchParams.get('vnp_Amount');
    const txnRef = searchParams.get('vnp_TxnRef');

    if (responseCode === '00') {
      setStatus('success');
    } else if (responseCode) {
      setStatus('failed');
    } else {
      // Nếu không có param của vnpay, chuyển hướng về trang chủ
      router.push('/');
    }

    if (vnpAmount) {
      // VNPay amount is multiplied by 100
      setAmount((parseInt(vnpAmount) / 100).toLocaleString('vi-VN'));
    }
    if (txnRef) {
      setOrderId(txnRef);
    }
  }, [searchParams, router]);

  if (status === 'loading') {
    return (
      <MainLayout hideHeader>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout hideHeader>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center"
        >
          {status === 'success' ? (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="w-24 h-24 mx-auto mb-6 rounded-full bg-emerald-50 flex items-center justify-center border-4 border-emerald-100"
              >
                <CheckCircle className="w-12 h-12 text-emerald-500" />
              </motion.div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h1>
              <p className="text-gray-500 mb-8">
                Cảm ơn bạn đã mua sắm tại NutraWell. Đơn hàng của bạn đang được xử lý.
              </p>
              
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left border border-gray-100">
                <div className="flex justify-between mb-3">
                  <span className="text-gray-500">Mã đơn hàng:</span>
                  <span className="font-semibold text-gray-900">#{orderId}</span>
                </div>
                <div className="flex justify-between mb-3">
                  <span className="text-gray-500">Số tiền:</span>
                  <span className="font-semibold text-emerald-600">{amount} đ</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Phương thức:</span>
                  <span className="font-semibold text-gray-900">VNPay</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-50 flex items-center justify-center border-4 border-red-100"
              >
                <XCircle className="w-12 h-12 text-red-500" />
              </motion.div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Giao dịch thất bại</h1>
              <p className="text-gray-500 mb-8">
                Thanh toán đã bị hủy hoặc có lỗi xảy ra. Vui lòng kiểm tra lại số dư hoặc thử lại sau.
              </p>
              
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left border border-gray-100">
                <div className="flex justify-between">
                  <span className="text-gray-500">Mã tham chiếu:</span>
                  <span className="font-semibold text-gray-900">#{orderId}</span>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col gap-4">
            <Link href="/orders">
              <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                Xem Đơn Hàng Của Tôi
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/">
              <button className="w-full py-4 bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                <Home className="w-5 h-5" />
                Về Trang Chủ
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
