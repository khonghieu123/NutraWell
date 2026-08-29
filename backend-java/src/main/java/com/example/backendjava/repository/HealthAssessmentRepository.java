package com.example.backendjava.repository;

import com.example.backendjava.entity.HealthAssessment;
import com.example.backendjava.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthAssessmentRepository extends JpaRepository<HealthAssessment, Long> {
    List<HealthAssessment> findByUserOrderByCreatedAtDesc(User user);
    List<HealthAssessment> findByUserIdOrderByCreatedAtDesc(Long userId);
}
