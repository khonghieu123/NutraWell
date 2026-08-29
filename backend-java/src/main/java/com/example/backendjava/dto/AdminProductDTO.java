package com.example.backendjava.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class AdminProductDTO {
    private Long id;
    private String name;
    private String slug;
    private Long categoryId;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String thumbnailUrl;
    private String description;
    private String usageInstruction;
    private Double aiScore;
    private int stock;          // tổng tồn kho từ tất cả lô
    private boolean active;     // true nếu chưa bị xóa mềm
    private LocalDateTime createdAt;
    private LocalDateTime deletedAt;
}
