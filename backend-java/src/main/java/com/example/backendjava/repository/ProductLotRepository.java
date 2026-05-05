package com.example.backendjava.repository;

import com.example.backendjava.entity.ProductLot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ProductLotRepository extends JpaRepository<ProductLot, Long> {

    List<ProductLot> findByProductId(Long productId);

    @Query("SELECT COALESCE(SUM(pl.currentQuantity), 0) FROM ProductLot pl WHERE pl.productId = :productId")
    Integer getTotalStockByProductId(@Param("productId") Long productId);

    // Admin: lots expiring before a date
    @Query("SELECT pl FROM ProductLot pl WHERE pl.expiryDate <= :date ORDER BY pl.expiryDate ASC")
    List<ProductLot> findLotsExpiringBefore(@Param("date") LocalDate date);

    // Admin: count lots expiring before a date
    @Query("SELECT COUNT(pl) FROM ProductLot pl WHERE pl.expiryDate <= :date")
    long countLotsExpiringBefore(@Param("date") LocalDate date);

    // Admin: count low-stock lots
    @Query("SELECT COUNT(pl) FROM ProductLot pl WHERE pl.currentQuantity < :threshold")
    long countLowStockLots(@Param("threshold") int threshold);

    // Admin: tất cả lô hàng sắp xếp theo ngày hết hạn
    @Query("SELECT pl FROM ProductLot pl ORDER BY pl.expiryDate ASC")
    List<ProductLot> findAllOrderByExpiryDate();

    // Admin: tìm kiếm lô hàng theo mã lô (lot number)
    @Query("SELECT pl FROM ProductLot pl WHERE LOWER(pl.lotNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) ORDER BY pl.expiryDate ASC")
    List<ProductLot> searchByLotNumber(@Param("keyword") String keyword);
}
