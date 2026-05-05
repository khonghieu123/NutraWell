export type LotStatus = 'in-stock' | 'low-stock' | 'out-of-stock' | 'reserved' | 'expired';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type UrgencyLevel = 'low' | 'moderate' | 'high' | 'urgent';

export interface LotItem {
  id: string;
  lotNumber: string;
  product: string;
  productCategory: string;
  productionDate: string;
  expiryDate: string;
  quantity: number;
  status: LotStatus;
  warehouse: string;
  unit: string;
}

export interface AIRiskPrediction {
  riskLevel: RiskLevel;
  daysUntilExpiry: number;
  recommendation: string;
  confidence: number;
}

export interface AIClearanceSuggestion {
  lotId: string;
  discountPercentage: number;
  urgency: UrgencyLevel;
  suggestedPrice: number;
  originalPrice: number;
  reasoning: string;
  marketAnalysis: string;
  estimatedSellThrough: number;
  recommendedAction: string;
}

export interface InventoryFilters {
  expiryRange: [number, number]; // days until expiry
  stockLevels: LotStatus[];
  searchQuery: string;
}
