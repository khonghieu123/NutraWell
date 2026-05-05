
export interface AITag {
  id: string;
  label: string;
  confidence: number;
  accepted?: boolean;
}

export const productCategories = [
  'Supplements',
  'Vitamins',
  'Herbs',
  'Protein',
  'Skincare',
  'Personal Care',
  'Equipment',
  'Accessories',
];

export const mockProducts: any[] = [
  {
    id: '1',
    image: 'https://picsum.photos/seed/prod1/200/200',
    name: 'Organic Vitamin D3 5000IU',
    description: 'High-potency vitamin D3 supplement for immune support and bone health.',
    category: 'Vitamins',
    subcategory: 'Vitamin D',
    price: 29.99,
    stock: 245,
    stockLevel: 'high',
    expiry: '2027-03-15',
    status: 'active',
    aiScore: 92,
    tags: ['organic', 'immune-support', 'bone-health', 'vegan'],
    sales: 1250,
    reviews: 328,
    rating: 4.8,
    sku: 'VIT-D3-5000',
    supplier: 'NatureWell Labs',
    createdAt: '2024-01-15',
    updatedAt: '2025-02-20',
  },
  {
    id: '2',
    image: 'https://picsum.photos/seed/prod2/200/200',
    name: 'Whey Protein Isolate - Chocolate',
    description: 'Premium whey protein isolate with 25g protein per serving.',
    category: 'Protein',
    subcategory: 'Whey',
    price: 54.99,
    stock: 89,
    stockLevel: 'medium',
    expiry: '2026-08-20',
    status: 'active',
    aiScore: 88,
    tags: ['protein', 'muscle-building', 'post-workout', 'chocolate'],
    sales: 2100,
    reviews: 456,
    rating: 4.6,
    sku: 'PRO-WHY-CHO',
    supplier: 'ProteinMax Inc',
    createdAt: '2024-02-10',
    updatedAt: '2025-03-01',
  },
  {
    id: '3',
    image: 'https://picsum.photos/seed/prod3/200/200',
    name: 'Turmeric Curcumin Complex',
    description: 'Anti-inflammatory turmeric extract with black pepper for absorption.',
    category: 'Herbs',
    subcategory: 'Turmeric',
    price: 34.99,
    stock: 15,
    stockLevel: 'low',
    expiry: '2025-06-10',
    status: 'active',
    aiScore: 75,
    tags: ['anti-inflammatory', 'joint-health', 'antioxidant'],
    sales: 890,
    reviews: 234,
    rating: 4.5,
    sku: 'HRB-TUR-CPX',
    supplier: 'Herbal Wellness Co',
    createdAt: '2024-03-05',
    updatedAt: '2025-02-28',
  },
  {
    id: '4',
    image: 'https://picsum.photos/seed/prod4/200/200',
    name: 'Omega-3 Fish Oil 1000mg',
    description: 'Pure fish oil supplement for heart and brain health.',
    category: 'Supplements',
    subcategory: 'Omega-3',
    price: 24.99,
    stock: 0,
    stockLevel: 'low',
    expiry: '2025-12-01',
    status: 'out_of_stock',
    aiScore: 65,
    tags: ['heart-health', 'brain-health', 'omega-3'],
    sales: 1800,
    reviews: 389,
    rating: 4.4,
    sku: 'SUP-OMG-1K',
    supplier: 'OceanPure Labs',
    createdAt: '2024-01-20',
    updatedAt: '2025-03-05',
  },
  {
    id: '5',
    image: 'https://picsum.photos/seed/prod5/200/200',
    name: 'Collagen Peptides Powder',
    description: 'Hydrolyzed collagen for skin, hair, and nail support.',
    category: 'Skincare',
    subcategory: 'Collagen',
    price: 39.99,
    stock: 156,
    stockLevel: 'high',
    expiry: '2027-01-15',
    status: 'active',
    aiScore: 94,
    tags: ['collagen', 'skin-health', 'beauty', 'anti-aging'],
    sales: 3200,
    reviews: 678,
    rating: 4.9,
    sku: 'SKN-COL-PWD',
    supplier: 'BeautyVital Labs',
    createdAt: '2024-02-25',
    updatedAt: '2025-03-10',
  },
  {
    id: '6',
    image: 'https://picsum.photos/seed/prod6/200/200',
    name: 'Probiotic 50 Billion CFU',
    description: 'Advanced probiotic blend for digestive health.',
    category: 'Supplements',
    subcategory: 'Probiotics',
    price: 44.99,
    stock: 78,
    stockLevel: 'medium',
    expiry: '2025-09-30',
    status: 'active',
    aiScore: 82,
    tags: ['digestive-health', 'gut-health', 'probiotics'],
    sales: 1450,
    reviews: 312,
    rating: 4.7,
    sku: 'SUP-PRO-50B',
    supplier: 'GutHealth Inc',
    createdAt: '2024-04-01',
    updatedAt: '2025-02-15',
  },
  {
    id: '7',
    image: 'https://picsum.photos/seed/prod7/200/200',
    name: 'Ashwagandha Root Extract',
    description: 'Adaptogenic herb for stress relief and energy.',
    category: 'Herbs',
    subcategory: 'Adaptogens',
    price: 28.99,
    stock: 200,
    stockLevel: 'high',
    expiry: '2026-11-20',
    status: 'active',
    aiScore: 89,
    tags: ['stress-relief', 'energy', 'adaptogen', 'ayurvedic'],
    sales: 2800,
    reviews: 534,
    rating: 4.8,
    sku: 'HRB-ASH-EXT',
    supplier: 'AyurVeda Naturals',
    createdAt: '2024-03-15',
    updatedAt: '2025-03-08',
  },
  {
    id: '8',
    image: 'https://picsum.photos/seed/prod8/200/200',
    name: 'Multivitamin for Men',
    description: 'Complete daily multivitamin tailored for men\'s health.',
    category: 'Vitamins',
    subcategory: 'Multivitamins',
    price: 32.99,
    stock: 45,
    stockLevel: 'medium',
    expiry: '2026-04-10',
    status: 'inactive',
    aiScore: 71,
    tags: ['mens-health', 'daily-vitamin', 'energy', 'immune'],
    sales: 980,
    reviews: 198,
    rating: 4.3,
    sku: 'VIT-MEN-MLT',
    supplier: 'MensHealth Labs',
    createdAt: '2024-05-10',
    updatedAt: '2025-01-20',
  },
  {
    id: '9',
    image: 'https://picsum.photos/seed/prod9/200/200',
    name: 'Resistance Bands Set',
    description: 'Set of 5 resistance bands for home workouts.',
    category: 'Equipment',
    subcategory: 'Resistance',
    price: 19.99,
    stock: 320,
    stockLevel: 'high',
    expiry: null,
    status: 'active',
    aiScore: 86,
    tags: ['fitness', 'home-workout', 'resistance-training'],
    sales: 4500,
    reviews: 890,
    rating: 4.6,
    sku: 'EQP-RES-SET',
    supplier: 'FitGear Pro',
    createdAt: '2024-01-05',
    updatedAt: '2025-03-12',
  },
  {
    id: '10',
    image: 'https://picsum.photos/seed/prod10/200/200',
    name: 'Organic Green Tea Extract',
    description: 'Concentrated green tea extract for metabolism and energy.',
    category: 'Supplements',
    subcategory: 'Green Tea',
    price: 22.99,
    stock: 8,
    stockLevel: 'low',
    expiry: '2025-05-01',
    status: 'active',
    aiScore: 58,
    tags: ['metabolism', 'energy', 'antioxidant', 'organic'],
    sales: 560,
    reviews: 145,
    rating: 4.2,
    sku: 'SUP-GRN-TEA',
    supplier: 'OrganicLife Co',
    createdAt: '2024-06-20',
    updatedAt: '2025-02-10',
  },
  {
    id: '11',
    image: 'https://picsum.photos/seed/prod11/200/200',
    name: 'Biotin 10000mcg',
    description: 'High-strength biotin for hair, skin, and nail health.',
    category: 'Vitamins',
    subcategory: 'Biotin',
    price: 18.99,
    stock: 180,
    stockLevel: 'high',
    expiry: '2027-02-28',
    status: 'active',
    aiScore: 91,
    tags: ['hair-health', 'skin-health', 'nail-health', 'beauty'],
    sales: 2300,
    reviews: 467,
    rating: 4.7,
    sku: 'VIT-BIO-10K',
    supplier: 'BeautyVital Labs',
    createdAt: '2024-02-15',
    updatedAt: '2025-03-05',
  },
  {
    id: '12',
    image: 'https://picsum.photos/seed/prod12/200/200',
    name: 'Yoga Mat Premium',
    description: 'Extra thick non-slip yoga mat with carrying strap.',
    category: 'Equipment',
    subcategory: 'Yoga',
    price: 45.99,
    stock: 67,
    stockLevel: 'medium',
    expiry: null,
    status: 'draft',
    aiScore: 78,
    tags: ['yoga', 'fitness', 'non-slip', 'eco-friendly'],
    sales: 890,
    reviews: 234,
    rating: 4.5,
    sku: 'EQP-YOG-MAT',
    supplier: 'ZenFit Equipment',
    createdAt: '2024-07-01',
    updatedAt: '2025-02-28',
  },
];

export const mockAITags: AITag[] = [
  { id: '1', label: 'natural', confidence: 0.95, accepted: false },
  { id: '2', label: 'premium-quality', confidence: 0.88, accepted: false },
  { id: '3', label: 'fast-absorbing', confidence: 0.82, accepted: false },
  { id: '4', label: 'third-party-tested', confidence: 0.79, accepted: false },
  { id: '5', label: 'gluten-free', confidence: 0.91, accepted: false },
  { id: '6', label: 'non-gmo', confidence: 0.87, accepted: false },
];

export const mockAIDescriptions = [
  "Elevate your wellness routine with our premium supplement, carefully formulated using only the highest quality ingredients. Each serving delivers potent, bioavailable nutrients designed for maximum absorption and effectiveness.",
  "Discover the power of nature combined with cutting-edge science. Our advanced formula supports your body's natural processes while providing essential nutrients for optimal health and vitality.",
  "Crafted with care and backed by research, this exceptional supplement delivers comprehensive support for your health goals. Experience the difference that quality ingredients make.",
];

export function calculateAIScore(product: any): number {
  const salesScore = Math.min(product.sales / 50, 30);
  const reviewScore = Math.min(product.reviews / 10, 25);
  const ratingScore = (product.rating / 5) * 25;
  const stockScore = product.stock > 0 ? (product.stockLevel === 'high' ? 20 : product.stockLevel === 'medium' ? 15 : 10) : 0;

  return Math.round(salesScore + reviewScore + ratingScore + stockScore);
}

export function getScoreColor(score: number): string {
  if (score >= 85) return 'text-emerald-600 bg-emerald-100';
  if (score >= 70) return 'text-blue-600 bg-blue-100';
  if (score >= 50) return 'text-amber-600 bg-amber-100';
  return 'text-red-600 bg-red-100';
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Average';
  return 'Poor';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-emerald-100 text-emerald-700';
    case 'inactive':
      return 'bg-slate-100 text-slate-700';
    case 'draft':
      return 'bg-amber-100 text-amber-700';
    case 'out_of_stock':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

export function getStockColor(level: string): string {
  switch (level) {
    case 'high':
      return 'text-emerald-600';
    case 'medium':
      return 'text-amber-600';
    case 'low':
      return 'text-red-600';
    default:
      return 'text-slate-600';
  }
}
