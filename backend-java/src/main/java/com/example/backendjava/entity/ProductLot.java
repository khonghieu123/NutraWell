package com.example.backendjava.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "product_lots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductLot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "warehouse_id")
    private Long warehouseId;

    @Column(name = "lot_number", nullable = false, length = 100)
    private String lotNumber;

    @Column(name = "manufacture_date")
    private LocalDate manufactureDate;

    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    @Column(name = "current_quantity")
    private Integer currentQuantity = 0;

    @Column(name = "ai_expiry_risk", length = 20)
    private String aiExpiryRisk;
}
