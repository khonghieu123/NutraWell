package com.example.backendjava.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ProductDTO {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String usageInstruction;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String thumbnailUrl;
    private Long categoryId;
    private String categoryName;
    private int stock;
    private Double aiScore;
    private LocalDateTime createdAt;
}
