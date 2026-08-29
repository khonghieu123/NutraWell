'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Bot, User, Sparkles, Loader2, Pill, 
  ArrowRight, MessageSquare, HeartPulse, RefreshCw, Clock, Info
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image_url: string;
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  content: string;
  recommendedIds?: number[];
  productsData?: Product[];
  timestamp: Date;
}

export default function ChatPharmacistPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      content: 'Xin chào! Tôi là Dược sĩ ảo Nutrawell, trợ lý sức khỏe thông minh của bạn. Bạn đang có những triệu chứng khó chịu nào, hoặc cần tôi tư vấn về loại thuốc hay thực phẩm chức năng nào không? Hãy mô tả chi tiết để tôi có thể hỗ trợ tốt nhất nhé!',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  // Trạng thái lưu trữ toàn bộ kho thuốc lấy về từ API
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cuộn mượt xuống cuối danh sách tin nhắn mỗi khi có tin nhắn mới
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load lịch sử chat từ localStorage khi component mount (chạy ở Client)
  useEffect(() => {
    setIsMounted(true);
    const savedChat = localStorage.getItem('nutrawell_chat_history');
    const savedProducts = localStorage.getItem('nutrawell_chat_products');
    const savedDemo = localStorage.getItem('nutrawell_chat_demo');

    if (savedChat) {
      try {
        const parsed = JSON.parse(savedChat);
        const mapped = parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(mapped);
      } catch (e) {
        console.error('Lỗi khi nạp lịch sử chat:', e);
      }
    }
    
    if (savedProducts) {
      try {
        setAllProducts(JSON.parse(savedProducts));
      } catch (e) {
        console.error('Lỗi khi nạp sản phẩm chat:', e);
      }
    }

    if (savedDemo) {
      setIsDemoMode(savedDemo === 'true');
    }
  }, []);

  // Lưu lịch sử chat vào localStorage mỗi khi tin nhắn thay đổi
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('nutrawell_chat_history', JSON.stringify(messages));
    }
  }, [messages]);

  // Lưu kho thuốc và chế độ demo
  useEffect(() => {
    if (allProducts.length > 0) {
      localStorage.setItem('nutrawell_chat_products', JSON.stringify(allProducts));
    }
  }, [allProducts]);

  useEffect(() => {
    localStorage.setItem('nutrawell_chat_demo', String(isDemoMode));
  }, [isDemoMode]);

  // Các gợi ý triệu chứng nhanh giúp hội đồng chấm thi dễ dàng bấm thử
  const quickSymptoms = [
    { label: 'Đau đầu, sốt nhẹ', text: 'Tôi đang bị đau đầu, sốt nhẹ và cảm giác người mệt mỏi rã rời.' },
    { label: 'Rối loạn tiêu hóa', text: 'Mấy hôm nay tôi bị đau bụng, đầy hơi, khó tiêu và đi ngoài phân lỏng.' },
    { label: 'Đau nhức khớp gối', text: 'Tôi muốn tìm sản phẩm hỗ trợ cho khớp gối bị khô, thỉnh thoảng đau nhức khi vận động.' },
    { label: 'Khó ngủ, stress', text: 'Tôi bị mất ngủ kéo dài, khó vào giấc ngủ, công việc dạo này khá căng thẳng.' }
  ];

  // Gửi tin nhắn lên API Route Next.js
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: textToSend.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Chuẩn bị toàn bộ lịch sử hội thoại để gửi đi
      const conversationHistory = [...messages, userMessage].map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: conversationHistory
        })
      });

      if (!res.ok) {
        throw new Error('Lỗi phản hồi từ server AI');
      }

      const data = await res.json();
      
      // Cập nhật kho thuốc và kiểm tra xem có đang ở chế độ demo (fallback) không
      if (data.allProducts && data.allProducts.length > 0) {
        setAllProducts(data.allProducts);
      }
      if (data.isFallbackUsed) {
        setIsDemoMode(true);
      } else {
        setIsDemoMode(false);
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        content: data.advice,
        recommendedIds: data.recommended_ids || [],
        productsData: data.allProducts || [],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        content: 'Rất tiếc, hệ thống đang bận hoặc có lỗi kết nối xảy ra. Bạn vui lòng kiểm tra lại kết nối Spring Boot (cổng 8080) và thử lại sau nhé!',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  if (!isMounted) {
    return (
      <MainLayout hideFooter={true}>
        <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
            <p className="text-xs text-slate-400 font-medium">Đang tải cuộc hội thoại y tế...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout hideFooter={true}>
      <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 py-6 px-4 md:px-8">
        
        {/* Chỉ hiển thị Badge Demo Mode nếu Spring Boot offline */}
        {isDemoMode && (
          <div className="max-w-7xl mx-auto mb-6">
            <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 shadow-sm backdrop-blur-sm flex items-center gap-3">
              <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </div>
              <span className="text-xs font-semibold text-blue-800">
                Hệ thống đang chạy ở chế độ Demo (Spring Boot offline, đang sử dụng kho thuốc dự phòng).
              </span>
            </div>
          </div>
        )}

        {/* Dashboard Chatbot */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Cột Trái: Thông tin Dược sĩ & Gợi ý Triệu Chứng */}
          <div className="lg:col-span-1 space-y-6 flex flex-col">
            
            {/* Thẻ Dược sĩ ảo */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col items-center text-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 p-1 shadow-lg shadow-emerald-500/20">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                    {/* Icon hoặc hình ảnh Dược sĩ */}
                    <Bot className="w-10 h-10 text-emerald-600" />
                  </div>
                </div>
                <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full animate-ping"></span>
                <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
              </div>

              <h2 className="text-lg font-bold text-slate-800 mt-4">Dược sĩ Nutrawell AI</h2>
              <p className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full mt-1.5">
                Cố vấn sức khỏe 24/7
              </p>

              <div className="w-full border-t border-slate-100 my-4"></div>

              <div className="w-full space-y-3 text-left">
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <HeartPulse className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Tự động chẩn đoán triệu chứng y khoa</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Pill className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Đối chiếu và đề xuất thuốc chính xác</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Clock className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Trả lời tức thì chỉ trong 2 giây</span>
                </div>
              </div>
            </div>

            {/* Thẻ Triệu chứng gợi ý */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-800">Thử nghiệm nhanh triệu chứng</h3>
              </div>
              <p className="text-[11px] text-slate-400 mb-4">
                Click vào một triệu chứng bên dưới để AI tự động kiểm tra kho thuốc và tư vấn ngay lập tức:
              </p>

              <div className="space-y-3">
                {quickSymptoms.map((sym, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(sym.text)}
                    disabled={isLoading}
                    className="w-full text-left text-xs p-3 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all active:scale-[0.98] group flex items-start justify-between gap-2 text-slate-700 bg-white"
                  >
                    <span className="font-semibold group-hover:text-emerald-700 transition-colors">
                      {sym.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-0.5" />
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Cột Giữa & Phải: Khung Chat chính */}
          <div className="lg:col-span-3 flex flex-col h-[calc(100vh-190px)] min-h-[500px] bg-white/90 backdrop-blur-md border border-slate-100 rounded-[32px] shadow-[0_12px_40px_rgba(0,0,0,0.03)] overflow-hidden">
            
            {/* Header khung chat */}
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50/50 to-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    Hội thoại y tế thông minh
                  </h3>
                  <p className="text-[11px] text-slate-400">Nutrawell Health Consultant System</p>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  if (confirm('Bạn có chắc muốn xóa lịch sử hội thoại?')) {
                    setMessages([
                      {
                        id: 'welcome',
                        sender: 'bot',
                        content: 'Lịch sử đã được làm mới. Tôi có thể giúp gì cho sức khỏe của bạn lúc này?',
                        timestamp: new Date()
                      }
                    ]);
                  }
                }}
                className="text-xs text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-slate-50 rounded-xl flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Làm mới</span>
              </button>
            </div>

            {/* Vùng tin nhắn */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {/* Avatar bên trái cho Bot */}
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-100 flex-shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      {/* Bong bóng tin nhắn */}
                      <div className={`max-w-[85%] md:max-w-[75%] space-y-3`}>
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                            isUser
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-tr-none'
                              : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.content}</p>
                          
                          {/* Thời gian nhắn */}
                          <div className={`text-[10px] mt-2 flex items-center gap-1 justify-end ${
                            isUser ? 'text-emerald-100' : 'text-slate-400'
                          }`}>
                            <Clock className="w-3 h-3" />
                            <span>
                              {msg.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        {/* Đóng gói và hiển thị danh sách Card sản phẩm đề xuất */}
                        {!isUser && msg.recommendedIds && msg.recommendedIds.length > 0 && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-2.5"
                          >
                            <div className="flex items-center gap-1.5 px-1">
                              <Pill className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-xs font-bold text-slate-700">Sản phẩm Nutrawell khuyên dùng:</span>
                            </div>
                            
                            {/* Grid danh sách card sản phẩm */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              {msg.recommendedIds.map(recId => {
                                // Tìm sản phẩm trong danh sách trả về từ API
                                const product = (msg.productsData || allProducts).find(p => p.id === recId);
                                if (!product) return null;

                                return (
                                  <Link 
                                    key={product.id}
                                    href={`/products/${product.id}`}
                                    className="block group"
                                  >
                                    <div className="bg-white border border-slate-100 hover:border-emerald-200 hover:shadow-md rounded-2xl p-3 transition-all duration-300 flex items-start gap-3 h-full">
                                      {/* Ảnh thuốc bằng thẻ img thường tránh lỗi domain của next/image */}
                                      <div className="w-16 h-16 rounded-xl bg-slate-50 overflow-hidden flex-shrink-0 flex items-center justify-center relative border border-slate-100">
                                        <img 
                                          src={product.image_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400'} 
                                          alt={product.name}
                                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                          onError={(e) => {
                                            // Xử lý ảnh lỗi, thay bằng ảnh mặc định y tế rất đẹp
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400';
                                          }}
                                        />
                                      </div>
                                      
                                      {/* Thông tin thuốc */}
                                      <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                                        <div>
                                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider block w-fit mb-1">
                                            {product.category}
                                          </span>
                                          <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-emerald-700 transition-colors" title={product.name}>
                                            {product.name}
                                          </h4>
                                        </div>
                                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-50">
                                          <span className="text-xs font-black text-emerald-600">
                                            {product.price.toLocaleString('vi-VN')} ₫
                                          </span>
                                          <span className="text-[10px] text-slate-400 group-hover:text-emerald-500 font-semibold flex items-center gap-0.5 transition-colors">
                                            Xem chi tiết
                                            <ArrowRight className="w-2.5 h-2.5 transform group-hover:translate-x-0.5 transition-transform" />
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Avatar bên phải cho User */}
                      {isUser && (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                          <User className="w-4.5 h-4.5" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {/* Bong bóng báo AI đang xử lý (Typing Indicator) */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3.5 justify-start"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-100 flex-shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-slate-50 border border-slate-100 text-slate-600 rounded-2xl rounded-tl-none px-4 py-3.5 shadow-sm max-w-[200px]">
                      <div className="flex items-center justify-center gap-1.5 py-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                      <p className="text-[10px] text-center text-slate-400 font-medium">Dược sĩ đang phân tích...</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Dummy div để scroll xuống cuối */}
              <div ref={messagesEndRef} />
            </div>

            {/* Form nhập liệu */}
            <div className="px-6 py-4 border-t border-slate-100 bg-white">
              <form onSubmit={handleFormSubmit} className="flex gap-3 items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Mô tả triệu chứng của bạn (ví dụ: Tôi bị ho kéo dài kèm đau họng)..."
                  disabled={isLoading}
                  className="flex-1 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-sm text-slate-800 placeholder-slate-400 px-4 py-3 rounded-2xl border border-slate-100 focus:border-emerald-500 focus:outline-none transition-all focus:ring-2 focus:ring-emerald-500/10"
                />
                
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-md hover:shadow-lg shadow-emerald-600/20 active:scale-95 disabled:scale-100 disabled:opacity-50 transition-all flex items-center gap-2 flex-shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Tư vấn</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
              
              <div className="flex items-center gap-1.5 justify-center mt-2.5 text-[10px] text-slate-400">
                <Info className="w-3.5 h-3.5" />
                <span>Trợ lý ảo được bảo mật và vận hành tự động bởi Google Gemini AI.</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </MainLayout>
  );
}
