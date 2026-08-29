package com.example.backendjava.controller;

import com.example.backendjava.entity.HealthAssessment;
import com.example.backendjava.entity.HealthProfile;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.HealthAssessmentRepository;
import com.example.backendjava.repository.HealthProfileRepository;
import com.example.backendjava.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class HealthController {

    private final HealthProfileRepository healthProfileRepository;
    private final HealthAssessmentRepository healthAssessmentRepository;
    private final UserRepository userRepository;

    @PostMapping("/profile")
    public ResponseEntity<?> saveOrUpdateProfile(
            Authentication authentication,
            @RequestBody Map<String, Object> payload
    ) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

            HealthProfile profile = healthProfileRepository.findByUserId(userId)
                    .orElse(new HealthProfile());

            profile.setUser(user);
            profile.setAge(Integer.parseInt(payload.get("age").toString()));
            profile.setWeight(Double.parseDouble(payload.get("weight").toString()));
            profile.setHeight(Double.parseDouble(payload.get("height").toString()));
            profile.setGender(payload.get("gender").toString().toUpperCase());
            profile.setActivityLevel(payload.get("activityLevel").toString().toUpperCase());
            profile.setHealthGoals(payload.get("healthGoals").toString());

            if (payload.containsKey("medicalHistory")) {
                profile.setMedicalHistory(payload.get("medicalHistory").toString());
            }

            HealthProfile saved = healthProfileRepository.save(profile);
            return ResponseEntity.ok(Map.of(
                "message", "Lưu hồ sơ sức khỏe thành công",
                "id", saved.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            HealthProfile profile = healthProfileRepository.findByUserId(userId)
                    .orElseThrow(() -> new RuntimeException("Chưa tạo hồ sơ sức khỏe"));

            return ResponseEntity.ok(Map.of(
                "age", profile.getAge(),
                "weight", profile.getWeight(),
                "height", profile.getHeight(),
                "gender", profile.getGender(),
                "activityLevel", profile.getActivityLevel(),
                "healthGoals", profile.getHealthGoals(),
                "medicalHistory", profile.getMedicalHistory() != null ? profile.getMedicalHistory() : ""
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/assessment")
    public ResponseEntity<?> saveAssessment(
            Authentication authentication,
            @RequestBody Map<String, Object> payload
    ) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

            HealthAssessment assessment = HealthAssessment.builder()
                    .user(user)
                    .healthScore(Integer.parseInt(payload.get("healthScore").toString()))
                    .aiRecommendationJson(payload.get("aiRecommendationJson").toString())
                    .build();

            HealthAssessment saved = healthAssessmentRepository.save(assessment);
            return ResponseEntity.ok(Map.of(
                "message", "Lưu kết quả phân tích AI thành công",
                "id", saved.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/assessments")
    public ResponseEntity<?> getAssessments(Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            List<HealthAssessment> list = healthAssessmentRepository.findByUserIdOrderByCreatedAtDesc(userId);

            List<Map<String, Object>> result = list.stream().map(a -> {
                Map<String, Object> map = new java.util.HashMap<>();
                map.put("id", a.getId());
                map.put("healthScore", a.getHealthScore());
                map.put("aiRecommendationJson", a.getAiRecommendationJson());
                map.put("createdAt", a.getCreatedAt().toString());
                return map;
            }).toList();

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
