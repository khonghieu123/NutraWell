package com.example.backendjava.controller;

import com.example.backendjava.dto.*;
import com.example.backendjava.entity.Product;
import com.example.backendjava.entity.ProductLot;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.ProductLotRepository;
import com.example.backendjava.repository.ProductRepository;
import com.example.backendjava.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductLotRepository productLotRepository;

    // =============== DASHBOARD STATS ===============

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardStatsDTO> getDashboardStats() {
        LocalDate now = LocalDate.now();
        long totalProducts = productRepository.countByDeletedAtIsNull();
        long totalUsers = userRepository.countActiveUsers();
        long totalLots = productLotRepository.count();
        long criticalLots = productLotRepository.countLotsExpiringBefore(now.plusDays(30));
        long highRiskLots = productLotRepository.countLotsExpiringBefore(now.plusDays(90));
        long lowStockLots = productLotRepository.countLowStockLots(20);

        AdminDashboardStatsDTO stats = AdminDashboardStatsDTO.builder()
                .totalProducts(totalProducts)
                .totalUsers(totalUsers)
                .totalOrders(0)       // placeholder — no orders table yet
                .totalLots(totalLots)
                .criticalExpiryLots(criticalLots)
                .highRiskLots(highRiskLots)
                .lowStockLots(lowStockLots)
                .estimatedRevenue(0)  // placeholder
                .build();

        return ResponseEntity.ok(stats);
    }

    // =============== USER MANAGEMENT ===============

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDTO>> getAllUsers(
            @RequestParam(value = "keyword", required = false) String keyword) {
        // Nếu có từ khóa → tìm kiếm, không thì lấy tất cả
        List<User> users;
        if (keyword != null && !keyword.trim().isEmpty()) {
            users = userRepository.searchActiveUsers(keyword.trim());
        } else {
            users = userRepository.findAllActiveUsers();
        }
        List<AdminUserDTO> result = users.stream()
                .map(AdminUserDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(AdminUserDTO.fromEntity(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UpdateUserRoleRequest request) {
        return userRepository.findById(id).map(user -> {
            if (request.getRole() != null && !request.getRole().isBlank()) {
                user.setRole(request.getRole());
            }
            if (request.getStatus() != null && !request.getStatus().isBlank()) {
                user.setStatus(request.getStatus());
            }
            userRepository.save(user);
            return ResponseEntity.ok(AdminUserDTO.fromEntity(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setDeletedAt(LocalDateTime.now());
            user.setStatus("INACTIVE");
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "User deactivated successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // =============== LOT / INVENTORY MANAGEMENT ===============

    @GetMapping("/lots")
    public ResponseEntity<List<ProductLotDTO>> getAllLots(
            @RequestParam(value = "keyword", required = false) String keyword) {
        // Build product name map
        Map<Long, Product> productMap = new HashMap<>();
        productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

        List<ProductLot> rawLots;
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim().toLowerCase();
            // Tìm theo mã lô trong DB
            rawLots = productLotRepository.searchByLotNumber(kw);

            // Bổ sung: tìm theo tên sản phẩm (lọc ở tầng Java vì tên nằm ở bảng khác)
            List<Long> matchedProductIds = productMap.values().stream()
                    .filter(p -> p.getName() != null && p.getName().toLowerCase().contains(kw))
                    .map(Product::getId)
                    .collect(Collectors.toList());

            if (!matchedProductIds.isEmpty()) {
                List<ProductLot> lotsByProduct = productLotRepository.findAllOrderByExpiryDate().stream()
                        .filter(lot -> lot.getProductId() != null && matchedProductIds.contains(lot.getProductId()))
                        .collect(Collectors.toList());
                // Gộp kết quả, loại trùng
                java.util.Set<Long> existingIds = rawLots.stream()
                        .map(ProductLot::getId)
                        .collect(Collectors.toSet());
                lotsByProduct.stream()
                        .filter(lot -> !existingIds.contains(lot.getId()))
                        .forEach(rawLots::add);
            }
        } else {
            rawLots = productLotRepository.findAllOrderByExpiryDate();
        }

        List<ProductLotDTO> lots = rawLots.stream()
                .map(lot -> mapLotToDTO(lot, productMap))
                .collect(Collectors.toList());
        return ResponseEntity.ok(lots);
    }

    @GetMapping("/lots/critical")
    public ResponseEntity<List<ProductLotDTO>> getCriticalLots() {
        Map<Long, Product> productMap = new HashMap<>();
        productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

        List<ProductLotDTO> lots = productLotRepository
                .findLotsExpiringBefore(LocalDate.now().plusDays(30))
                .stream()
                .map(lot -> mapLotToDTO(lot, productMap))
                .collect(Collectors.toList());
        return ResponseEntity.ok(lots);
    }

    @GetMapping("/lots/product/{productId}")
    public ResponseEntity<List<ProductLotDTO>> getLotsByProduct(@PathVariable Long productId) {
        Map<Long, Product> productMap = new HashMap<>();
        productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

        List<ProductLotDTO> lots = productLotRepository.findByProductId(productId)
                .stream()
                .map(lot -> mapLotToDTO(lot, productMap))
                .collect(Collectors.toList());
        return ResponseEntity.ok(lots);
    }

    @PostMapping("/lots")
    public ResponseEntity<ProductLotDTO> createLot(@RequestBody ProductLotRequestDTO request) {
        Map<Long, Product> productMap = new HashMap<>();
        productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

        ProductLot lot = new ProductLot();
        lot.setProductId(request.getProductId());
        lot.setLotNumber(request.getLotNumber());
        lot.setManufactureDate(request.getManufactureDate());
        lot.setExpiryDate(request.getExpiryDate());
        lot.setCurrentQuantity(request.getCurrentQuantity() != null ? request.getCurrentQuantity() : 0);
        lot.setAiExpiryRisk(computeRisk(request.getExpiryDate()));

        ProductLot saved = productLotRepository.save(lot);
        return ResponseEntity.ok(mapLotToDTO(saved, productMap));
    }

    @PutMapping("/lots/{id}")
    public ResponseEntity<?> updateLot(@PathVariable Long id, @RequestBody ProductLotRequestDTO request) {
        return productLotRepository.findById(id).map(lot -> {
            if (request.getLotNumber() != null) lot.setLotNumber(request.getLotNumber());
            if (request.getManufactureDate() != null) lot.setManufactureDate(request.getManufactureDate());
            if (request.getExpiryDate() != null) {
                lot.setExpiryDate(request.getExpiryDate());
                lot.setAiExpiryRisk(computeRisk(request.getExpiryDate()));
            }
            if (request.getCurrentQuantity() != null) lot.setCurrentQuantity(request.getCurrentQuantity());

            ProductLot saved = productLotRepository.save(lot);

            Map<Long, Product> productMap = new HashMap<>();
            productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

            return ResponseEntity.ok(mapLotToDTO(saved, productMap));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/lots/{id}")
    public ResponseEntity<?> deleteLot(@PathVariable Long id) {
        if (!productLotRepository.existsById(id)) return ResponseEntity.notFound().build();
        productLotRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Lot deleted successfully"));
    }

    // =============== HELPERS ===============

    private ProductLotDTO mapLotToDTO(ProductLot lot, Map<Long, Product> productMap) {
        ProductLotDTO dto = new ProductLotDTO();
        dto.setId(lot.getId());
        dto.setProductId(lot.getProductId());
        dto.setWarehouseId(lot.getWarehouseId());
        dto.setLotNumber(lot.getLotNumber());
        dto.setManufactureDate(lot.getManufactureDate());
        dto.setExpiryDate(lot.getExpiryDate());
        dto.setCurrentQuantity(lot.getCurrentQuantity());
        dto.setAiExpiryRisk(lot.getAiExpiryRisk() != null ? lot.getAiExpiryRisk() : computeRisk(lot.getExpiryDate()));

        long days = ChronoUnit.DAYS.between(LocalDate.now(), lot.getExpiryDate());
        dto.setDaysUntilExpiry(days);

        if (lot.getProductId() != null && productMap.containsKey(lot.getProductId())) {
            Product p = productMap.get(lot.getProductId());
            dto.setProductName(p.getName());
            dto.setThumbnailUrl(p.getThumbnailUrl());
        }

        return dto;
    }

    private String computeRisk(LocalDate expiryDate) {
        if (expiryDate == null) return "unknown";
        long days = ChronoUnit.DAYS.between(LocalDate.now(), expiryDate);
        if (days <= 30) return "critical";
        if (days <= 90) return "high";
        if (days <= 180) return "medium";
        return "low";
    }
}
