package com.example.backendjava.repository;

import com.example.backendjava.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();

    // ── Admin: search orders ──
    @Query("SELECT o FROM Order o JOIN o.user u WHERE " +
           "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(o.phone) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR CAST(o.id AS string) LIKE CONCAT('%', :keyword, '%') " +
           "ORDER BY o.createdAt DESC")
    List<Order> searchOrders(@Param("keyword") String keyword);

    // ── Admin: filter by status ──
    List<Order> findByStatusOrderByCreatedAtDesc(String status);

    // ── Admin: filter by status (paginated) ──
    Page<Order> findByStatus(String status, org.springframework.data.domain.Pageable pageable);

    // ── Admin: count by status ──
    long countByStatus(String status);

    // ── Admin: sum total revenue ──
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o")
    BigDecimal sumTotalRevenue();

    // ── Admin: sum revenue for delivered orders ──
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status = :status")
    BigDecimal sumRevenueByStatus(@Param("status") String status);
}
