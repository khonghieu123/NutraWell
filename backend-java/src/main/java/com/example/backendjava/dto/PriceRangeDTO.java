package com.example.backendjava.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class PriceRangeDTO {
    private BigDecimal min;
    private BigDecimal max;

    public PriceRangeDTO(BigDecimal min, BigDecimal max) {
        this.min = min;
        this.max = max;
    }
}
