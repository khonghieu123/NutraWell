import type { LotItem, AIClearanceSuggestion, AIRiskPrediction, RiskLevel, UrgencyLevel } from '@/types/inventory';

// Helper to generate dates relative to today
const getDateFromNow = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const getPastDate = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
};

export const mockLotItems: LotItem[] = [
  {
    id: '1',
    lotNumber: 'LOT-2024-001',
    product: 'Organic Vitamin D3',
    productCategory: 'Vitamins',
    productionDate: getPastDate(300),
    expiryDate: getDateFromNow(45),
    quantity: 1250,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'bottles',
  },
  {
    id: '2',
    lotNumber: 'LOT-2024-002',
    product: 'Omega-3 Fish Oil',
    productCategory: 'Supplements',
    productionDate: getPastDate(180),
    expiryDate: getDateFromNow(90),
    quantity: 850,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'capsules',
  },
  {
    id: '3',
    lotNumber: 'LOT-2024-003',
    product: 'Probiotic Complex',
    productCategory: 'Digestive Health',
    productionDate: getPastDate(270),
    expiryDate: getDateFromNow(30),
    quantity: 320,
    status: 'low-stock',
    warehouse: 'Warehouse B',
    unit: 'bottles',
  },
  {
    id: '4',
    lotNumber: 'LOT-2024-004',
    product: 'Collagen Peptides',
    productCategory: 'Beauty',
    productionDate: getPastDate(120),
    expiryDate: getDateFromNow(240),
    quantity: 2100,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'pouches',
  },
  {
    id: '5',
    lotNumber: 'LOT-2024-005',
    product: 'Magnesium Citrate',
    productCategory: 'Minerals',
    productionDate: getPastDate(365),
    expiryDate: getDateFromNow(15),
    quantity: 180,
    status: 'low-stock',
    warehouse: 'Warehouse C',
    unit: 'tablets',
  },
  {
    id: '6',
    lotNumber: 'LOT-2024-006',
    product: 'Zinc Immune Support',
    productCategory: 'Immune Health',
    productionDate: getPastDate(90),
    expiryDate: getDateFromNow(270),
    quantity: 3500,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'lozenges',
  },
  {
    id: '7',
    lotNumber: 'LOT-2024-007',
    product: 'Elderberry Extract',
    productCategory: 'Herbal',
    productionDate: getPastDate(200),
    expiryDate: getDateFromNow(60),
    quantity: 420,
    status: 'in-stock',
    warehouse: 'Warehouse B',
    unit: 'bottles',
  },
  {
    id: '8',
    lotNumber: 'LOT-2024-008',
    product: 'Melatonin 5mg',
    productCategory: 'Sleep',
    productionDate: getPastDate(150),
    expiryDate: getDateFromNow(210),
    quantity: 1800,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'tablets',
  },
  {
    id: '9',
    lotNumber: 'LOT-2024-009',
    product: 'Turmeric Curcumin',
    productCategory: 'Anti-inflammatory',
    productionDate: getPastDate(330),
    expiryDate: getDateFromNow(7),
    quantity: 95,
    status: 'low-stock',
    warehouse: 'Warehouse C',
    unit: 'capsules',
  },
  {
    id: '10',
    lotNumber: 'LOT-2024-010',
    product: 'Ashwagandha Root',
    productCategory: 'Adaptogens',
    productionDate: getPastDate(60),
    expiryDate: getDateFromNow(300),
    quantity: 2800,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'capsules',
  },
  {
    id: '11',
    lotNumber: 'LOT-2024-011',
    product: 'B-Complex Vitamins',
    productCategory: 'Vitamins',
    productionDate: getPastDate(280),
    expiryDate: getDateFromNow(85),
    quantity: 620,
    status: 'in-stock',
    warehouse: 'Warehouse B',
    unit: 'tablets',
  },
  {
    id: '12',
    lotNumber: 'LOT-2024-012',
    product: 'Biotin 10000mcg',
    productCategory: 'Beauty',
    productionDate: getPastDate(100),
    expiryDate: getDateFromNow(260),
    quantity: 4200,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'softgels',
  },
  {
    id: '13',
    lotNumber: 'LOT-2024-013',
    product: 'Iron Supplement',
    productCategory: 'Minerals',
    productionDate: getPastDate(350),
    expiryDate: getDateFromNow(20),
    quantity: 150,
    status: 'low-stock',
    warehouse: 'Warehouse C',
    unit: 'tablets',
  },
  {
    id: '14',
    lotNumber: 'LOT-2024-014',
    product: 'CoQ10 200mg',
    productCategory: 'Heart Health',
    productionDate: getPastDate(45),
    expiryDate: getDateFromNow(320),
    quantity: 1650,
    status: 'in-stock',
    warehouse: 'Warehouse A',
    unit: 'softgels',
  },
  {
    id: '15',
    lotNumber: 'LOT-2024-015',
    product: 'Glucosamine Chondroitin',
    productCategory: 'Joint Health',
    productionDate: getPastDate(220),
    expiryDate: getDateFromNow(140),
    quantity: 780,
    status: 'in-stock',
    warehouse: 'Warehouse B',
    unit: 'tablets',
  },
];

// Simulate AI risk prediction based on expiry date
export const getAIRiskPrediction = (lot: LotItem): AIRiskPrediction => {
  const today = new Date();
  const expiry = new Date(lot.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let riskLevel: RiskLevel;
  let recommendation: string;
  let confidence: number;

  if (daysUntilExpiry <= 30) {
    riskLevel = 'critical';
    recommendation = 'Immediate clearance sale recommended. Consider donation programs if unsold within 7 days.';
    confidence = 0.95;
  } else if (daysUntilExpiry <= 90) {
    riskLevel = 'high';
    recommendation = 'Schedule promotional campaign. Bundle with popular items for faster turnover.';
    confidence = 0.88;
  } else if (daysUntilExpiry <= 180) {
    riskLevel = 'medium';
    recommendation = 'Monitor inventory levels. Consider seasonal promotions to accelerate sales.';
    confidence = 0.82;
  } else {
    riskLevel = 'low';
    recommendation = 'Stock levels healthy. Continue normal sales operations.';
    confidence = 0.91;
  }

  return {
    riskLevel,
    daysUntilExpiry,
    recommendation,
    confidence,
  };
};

// Simulate AI clearance suggestion
export const getAIClearanceSuggestion = (lot: LotItem): AIClearanceSuggestion => {
  const prediction = getAIRiskPrediction(lot);
  const basePrice = 24.99 + (lot.quantity * 0.01);

  let discountPercentage: number;
  let urgency: UrgencyLevel;
  let reasoning: string;
  let marketAnalysis: string;
  let estimatedSellThrough: number;
  let recommendedAction: string;

  switch (prediction.riskLevel) {
    case 'critical':
      discountPercentage = 50 + Math.floor(Math.random() * 20);
      urgency = 'urgent';
      reasoning = `With only ${prediction.daysUntilExpiry} days until expiry, aggressive discounting is essential to minimize losses.`;
      marketAnalysis = 'Market analysis shows similar clearance items sell 3.2x faster with 50%+ discounts. Competitor pricing at similar stage averages 55% off.';
      estimatedSellThrough = 85;
      recommendedAction = 'Launch flash sale immediately with email blast to loyalty members';
      break;
    case 'high':
      discountPercentage = 30 + Math.floor(Math.random() * 15);
      urgency = 'high';
      reasoning = `${prediction.daysUntilExpiry} days remaining provides a window for strategic discounting without significant margin erosion.`;
      marketAnalysis = 'Historical data indicates 35% discount achieves optimal balance between velocity and margin. Category trending +12% this quarter.';
      estimatedSellThrough = 72;
      recommendedAction = 'Feature in weekly deals with prominent homepage placement';
      break;
    case 'medium':
      discountPercentage = 15 + Math.floor(Math.random() * 10);
      urgency = 'moderate';
      reasoning = `Adequate shelf life allows for moderate promotional pricing to accelerate inventory turnover.`;
      marketAnalysis = 'Product category shows steady demand. Seasonal uptick expected in 45 days. Light promotion recommended.';
      estimatedSellThrough = 58;
      recommendedAction = 'Include in "Smart Savings" section with bundle offers';
      break;
    default:
      discountPercentage = 5 + Math.floor(Math.random() * 10);
      urgency = 'low';
      reasoning = `Healthy expiry timeline suggests standard promotional tactics are sufficient.`;
      marketAnalysis = 'Strong product performance metrics. No immediate action required but consider loyalty rewards inclusion.';
      estimatedSellThrough = 42;
      recommendedAction = 'Maintain regular pricing, consider volume discounts';
  }

  const suggestedPrice = basePrice * (1 - discountPercentage / 100);

  return {
    lotId: lot.id,
    discountPercentage,
    urgency,
    suggestedPrice: Math.round(suggestedPrice * 100) / 100,
    originalPrice: Math.round(basePrice * 100) / 100,
    reasoning,
    marketAnalysis,
    estimatedSellThrough,
    recommendedAction,
  };
};
