// Mock data for AI-powered Admin Dashboard

export interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
  visitors: number;
}

export interface OrderData {
  day: string;
  orders: number;
  completed: number;
  pending: number;
}

export interface Activity {
  id: string;
  type: 'order' | 'product' | 'campaign' | 'alert' | 'customer';
  message: string;
  timestamp: Date;
  icon: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  timestamp: Date;
}

export interface LowStockProduct {
  id: string;
  name: string;
  currentStock: number;
  threshold: number;
  category: string;
  image: string;
  critical: boolean;
}

export const mockRevenueData: RevenueData[] = [
  { date: 'Jan', revenue: 42000, orders: 320, visitors: 12400 },
  { date: 'Feb', revenue: 58000, orders: 480, visitors: 15200 },
  { date: 'Mar', revenue: 51000, orders: 410, visitors: 14800 },
  { date: 'Apr', revenue: 72000, orders: 590, visitors: 18900 },
  { date: 'May', revenue: 68000, orders: 520, visitors: 17200 },
  { date: 'Jun', revenue: 85000, orders: 680, visitors: 21500 },
  { date: 'Jul', revenue: 92000, orders: 750, visitors: 24100 },
  { date: 'Aug', revenue: 88000, orders: 710, visitors: 22800 },
  { date: 'Sep', revenue: 105000, orders: 890, visitors: 28500 },
  { date: 'Oct', revenue: 118000, orders: 980, visitors: 32100 },
  { date: 'Nov', revenue: 135000, orders: 1120, visitors: 38400 },
  { date: 'Dec', revenue: 142000, orders: 1180, visitors: 41200 },
];

export const mockOrdersData: OrderData[] = [
  { day: 'T2', orders: 145, completed: 132, pending: 13 },
  { day: 'T3', orders: 198, completed: 180, pending: 18 },
  { day: 'T4', orders: 167, completed: 155, pending: 12 },
  { day: 'T5', orders: 212, completed: 195, pending: 17 },
  { day: 'T6', orders: 256, completed: 238, pending: 18 },
  { day: 'T7', orders: 189, completed: 175, pending: 14 },
  { day: 'CN', orders: 134, completed: 128, pending: 6 },
];

export const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'order',
    message: 'Đơn hàng mới #ORD-2847 từ John Doe',
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    icon: 'shopping-cart',
  },
  {
    id: '2',
    type: 'product',
    message: 'Kho Vitamin D3 đã cập nhật thành 250 sản phẩm',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    icon: 'package',
  },
  {
    id: '3',
    type: 'campaign',
    message: 'Chiến dịch Flash Sale tiếp cận 1,500 khách hàng',
    timestamp: new Date(Date.now() - 12 * 60 * 1000),
    icon: 'zap',
  },
  {
    id: '4',
    type: 'alert',
    message: 'AI phát hiện mẫu đơn hàng bất thường ở Khu vực 4',
    timestamp: new Date(Date.now() - 18 * 60 * 1000),
    icon: 'alert-triangle',
  },
  {
    id: '5',
    type: 'customer',
    message: 'Khách hàng VIP Sarah Wilson đã mua lại',
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    icon: 'user-check',
  },
];

export const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Cột mốc doanh thu',
    message: 'Chúc mừng! Doanh thu tháng vượt mốc $100K',
    type: 'success',
    read: false,
    timestamp: new Date(Date.now() - 10 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Cảnh báo kho',
    message: 'Omega-3 Fish Oil sắp hết (còn 23 sản phẩm)',
    type: 'warning',
    read: false,
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Phân Tích AI',
    message: 'Cảm xúc khách hàng tăng 12% trong tuần này',
    type: 'info',
    read: false,
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: '4',
    title: 'Chiến dịch hoàn thành',
    message: 'Chiến dịch Summer Sale kết thúc với 245% ROI',
    type: 'success',
    read: true,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '5',
    title: 'Cập nhật hệ thống',
    message: 'Mô hình AI trên bảng điều khiển đã cập nhật lên v2.4',
    type: 'info',
    read: true,
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
];

export const mockLowStockProducts: LowStockProduct[] = [
  {
    id: 'prod-1',
    name: 'Omega-3 Fish Oil 1000mg',
    currentStock: 12,
    threshold: 50,
    category: 'Supplements',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100&h=100&fit=crop',
    critical: true,
  },
  {
    id: 'prod-2',
    name: 'Vitamin B12 Complex',
    currentStock: 28,
    threshold: 40,
    category: 'Vitamins',
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=100&h=100&fit=crop',
    critical: false,
  },
  {
    id: 'prod-3',
    name: 'Protein Whey Isolate',
    currentStock: 8,
    threshold: 30,
    category: 'Supplements',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=100&h=100&fit=crop',
    critical: true,
  },
  {
    id: 'prod-4',
    name: 'Calcium + D3 Tablets',
    currentStock: 35,
    threshold: 45,
    category: 'Vitamins',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=100&h=100&fit=crop',
    critical: false,
  },
];

export const mockAIInsights = {
  salesPrediction: {
    summary: 'Dựa trên xu hướng hiện tại, doanh thu tháng tới dự kiến đạt $158K, tăng 12%. Dự kiến doanh số cao nhất vào cuối tuần với danh mục thực phẩm chức năng dẫn đầu.',
    confidence: 87,
    trend: 'up' as const,
    change: 12.4,
    predictedRevenue: 158000,
  },
  customerSentiment: {
    score: 78,
    emoji: '😊',
    summary: 'Mức độ hài lòng của khách hàng đang có xu hướng tích cực. Các phản hồi gần đây đánh giá cao việc giao hàng nhanh và chất lượng sản phẩm. 3 đánh giá tiêu cực đã được gắn cờ để lưu ý.',
    change: 5.2,
    positiveCount: 847,
    negativeCount: 23,
    neutralCount: 130,
  },
};

export const mockDashboardStats = {
  totalRevenue: 142000,
  revenueChange: 18.5,
  totalOrders: 1180,
  ordersChange: 12.3,
  activeCustomers: 8420,
  customersChange: 8.7,
  conversionRate: 4.2,
  conversionChange: 0.8,
};
