/**
 * Admin Types — Maps 1:1 to Spring Boot DTOs
 * Source: backend-java/src/main/java/com/example/backendjava/dto/
 */

// ==================== Dashboard ====================

export interface AdminDashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  lowStockLots: number;
  criticalExpiryLots: number;
  highRiskLots: number;
  totalLots: number;
  estimatedRevenue: number;
}

// ==================== User Management ====================

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;        // "ROLE_USER" | "ROLE_ADMIN"
  status: string;      // "ACTIVE" | "INACTIVE"
  avatarUrl: string | null;
  createdAt: string;   // ISO datetime
}

export interface UpdateUserRoleRequest {
  role?: string;
  status?: string;
}

// ==================== Product ====================

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  usageInstruction: string | null;
  price: number;
  originalPrice: number | null;
  thumbnailUrl: string | null;
  categoryId: number | null;
  categoryName: string;
  stock: number;
  aiScore: number;
  createdAt: string; // ISO datetime
}

export interface ProductRequest {
  name: string;
  slug?: string;
  categoryId: number | null;
  price: number;
  originalPrice?: number | null;
  thumbnailUrl?: string | null;
  description: string;
  usageInstruction?: string | null;
}

// ==================== Category ====================

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  productCount: number;
}

// ==================== Inventory / Lot ====================

export interface ProductLot {
  id: number;
  productId: number;
  productName: string | null;
  thumbnailUrl: string | null;
  warehouseId: number | null;
  lotNumber: string;
  manufactureDate: string | null;
  expiryDate: string;
  currentQuantity: number;
  aiExpiryRisk: string;   // "critical" | "high" | "medium" | "low" | "unknown"
  daysUntilExpiry: number;
}

export interface ProductLotRequest {
  productId: number;
  lotNumber: string;
  manufactureDate?: string;
  expiryDate: string;
  currentQuantity: number;
}

// ==================== Pagination ====================

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
