export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskFactor {
  field: string;
  reason: string;
  severity: RiskLevel;
}

export interface AIRecommendation {
  action: 'approve' | 'verify' | 'cancel' | 'hold';
  confidence: number;
  reasoning: string;
}

export interface OrderCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  totalOrders: number;
  totalSpent: number;
  riskHistory: RiskLevel[];
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

export interface PreviousOrder {
  id: string;
  date: string;
  total: number;
  status: OrderStatus;
  riskScore: number;
}

export interface Order {
  id: string;
  customer: OrderCustomer;
  items: OrderItem[];
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  paymentMethod: string;
  shippingAddress: string;
  billingAddress: string;
  notes?: string;
  riskScore: number;
  riskLevel: RiskLevel;
  riskFactors: RiskFactor[];
  aiRecommendation: AIRecommendation;
  previousOrders: PreviousOrder[];
}

export interface EmailEvent {
  id: string;
  type: 'status_update' | 'verification_request' | 'cancellation';
  timestamp: string;
  recipient: string;
  status: 'sent' | 'pending' | 'failed';
}
