package com.example.backendjava.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CampaignDTO {
    private Long id;
    private String title;
    private String description;
    private String productName;
    private Long productId;
    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private Integer discount;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String status;
    private Long impressions;
    private Long conversions;
    private Boolean expiryReason;
    private String bannerColor;
    private LocalDateTime createdAt;
}
