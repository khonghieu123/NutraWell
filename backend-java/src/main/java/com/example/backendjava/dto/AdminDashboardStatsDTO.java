package com.example.backendjava.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminDashboardStatsDTO {
    private long totalProducts;
    private long totalUsers;
    private long totalOrders;
    private long lowStockLots;      // lots with quantity < 20
    private long criticalExpiryLots; // lots expiring in < 30 days
    private long highRiskLots;      // lots expiring in < 90 days
    private long totalLots;

    // Revenue placeholder (would come from real orders table)
    private double estimatedRevenue;
}
