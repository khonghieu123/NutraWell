package com.example.backendjava.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ProductLotDTO {
    private Long id;
    private Long productId;
    private String productName;
    private String thumbnailUrl;
    private Long warehouseId;
    private String lotNumber;
    private LocalDate manufactureDate;
    private LocalDate expiryDate;
    private Integer currentQuantity;
    private String aiExpiryRisk;
    private long daysUntilExpiry;
}
