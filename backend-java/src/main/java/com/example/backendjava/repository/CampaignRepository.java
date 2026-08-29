package com.example.backendjava.repository;

import com.example.backendjava.entity.Campaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CampaignRepository extends JpaRepository<Campaign, Long> {

    List<Campaign> findByStatusOrderByCreatedAtDesc(String status);

    List<Campaign> findAllByOrderByCreatedAtDesc();

    Page<Campaign> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("SELECT c FROM Campaign c WHERE " +
           "LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(c.productName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "ORDER BY c.createdAt DESC")
    List<Campaign> searchCampaigns(@Param("keyword") String keyword);

    long countByStatus(String status);
}
