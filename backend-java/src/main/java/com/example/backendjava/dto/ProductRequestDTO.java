package com.example.backendjava.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductRequestDTO {
    private String name;
    private String slug;
    private Long categoryId;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String thumbnailUrl;
    private String description;
    private String usageInstruction;
}
