package com.example.backendjava.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "campaigns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Tên sản phẩm liên quan
    private String productName;

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "original_price")
    private BigDecimal originalPrice;

    @Column(name = "sale_price")
    private BigDecimal salePrice;

    // Phần trăm giảm giá (VD: 30)
    private Integer discount;

    @Column(name = "start_date")
    private LocalDateTime startDate;

    @Column(name = "end_date")
    private LocalDateTime endDate;

    // ACTIVE, SCHEDULED, ENDED
    @Column(nullable = false)
    private String status;

    private Long impressions;
    private Long conversions;

    // true = near-expiry push campaign
    @Column(name = "expiry_reason")
    private Boolean expiryReason;

    // CSS gradient class for banner (VD: "from-violet-600 to-purple-500")
    @Column(name = "banner_color")
    private String bannerColor;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (status == null) status = "SCHEDULED";
        if (impressions == null) impressions = 0L;
        if (conversions == null) conversions = 0L;
    }
}
