package com.example.backendjava.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProductLotRequestDTO {
    private Long productId;
    private String lotNumber;
    private LocalDate manufactureDate;
    private LocalDate expiryDate;
    private Integer currentQuantity;
}
