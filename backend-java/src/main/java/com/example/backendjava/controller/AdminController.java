package com.example.backendjava.controller;

import com.example.backendjava.dto.*;
import com.example.backendjava.entity.Campaign;
import com.example.backendjava.entity.Product;
import com.example.backendjava.entity.ProductLot;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.CampaignRepository;
import com.example.backendjava.repository.ProductLotRepository;
import com.example.backendjava.repository.OrderRepository;
import com.example.backendjava.repository.ProductRepository;
import com.example.backendjava.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * AdminController — Tất cả endpoints đều yêu cầu quyền ADMIN.
 * 
 * @PreAuthorize("hasRole('ADMIN')") ở cấp class đảm bảo rằng:
 * - Mỗi phương thức trong controller này đều tự động yêu cầu người dùng có role
 * ADMIN
 * - Nếu một user thường (ROLE_USER) cố truy cập bất kỳ endpoint nào → trả về
 * 403 Forbidden
 * - Hoạt động ở tầng method-level security, bổ sung cho URL-level security
 * trong SecurityConfig
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductLotRepository productLotRepository;
    private final OrderRepository orderRepository;
    private final CampaignRepository campaignRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.example.backendjava.service.EmailService emailService;

    // =============== DASHBOARD STATS ===============

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardStatsDTO> getDashboardStats() {
        LocalDate now = LocalDate.now();
        long totalProducts = productRepository.countByDeletedAtIsNull();
        long totalUsers = userRepository.countActiveUsers();
        long totalLots = productLotRepository.count();
        long totalOrders = orderRepository.count();
        long criticalLots = productLotRepository.countLotsExpiringBefore(now.plusDays(30));
        long highRiskLots = productLotRepository.countLotsExpiringBefore(now.plusDays(90));
        long lowStockLots = productLotRepository.countLowStockLots(20);

        // Tính doanh thu thực từ các đơn hàng
        java.math.BigDecimal revenue = orderRepository.sumTotalRevenue();
        double estimatedRevenue = revenue != null ? revenue.doubleValue() : 0;

        // Thống kê đơn hàng theo trạng thái
        long pendingOrders = orderRepository.countByStatus("PENDING");
        long processingOrders = orderRepository.countByStatus("PROCESSING");
        long shippedOrders = orderRepository.countByStatus("SHIPPED");
        long deliveredOrders = orderRepository.countByStatus("DELIVERED");

        AdminDashboardStatsDTO stats = AdminDashboardStatsDTO.builder()
                .totalProducts(totalProducts)
                .totalUsers(totalUsers)
                .totalOrders(totalOrders)
                .totalLots(totalLots)
                .criticalExpiryLots(criticalLots)
                .highRiskLots(highRiskLots)
                .lowStockLots(lowStockLots)
                .estimatedRevenue(estimatedRevenue)
                .pendingOrders(pendingOrders)
                .processingOrders(processingOrders)
                .shippedOrders(shippedOrders)
                .deliveredOrders(deliveredOrders)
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

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody AdminUserRequestDTO request) {
        if (userRepository.findByUsername(request.getEmail()).isPresent() || userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already in use"));
        }
        User user = new User();
        user.setUsername(request.getEmail());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setRole(request.getRole() != null && !request.getRole().isBlank() ? request.getRole() : "ROLE_USER");
        user.setStatus("ACTIVE");
        user.setCreatedAt(LocalDateTime.now());
        
        User saved = userRepository.save(user);
        return ResponseEntity.ok(AdminUserDTO.fromEntity(saved));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UpdateUserRoleRequest request) {
        return userRepository.findById(id).map(user -> {
            if (request.getRole() != null && !request.getRole().isBlank()) {
                user.setRole(request.getRole());
            }
            if (request.getStatus() != null && !request.getStatus().isBlank()) {
                user.setStatus(request.getStatus().trim().toUpperCase());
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
            if (request.getLotNumber() != null)
                lot.setLotNumber(request.getLotNumber());
            if (request.getManufactureDate() != null)
                lot.setManufactureDate(request.getManufactureDate());
            if (request.getExpiryDate() != null) {
                lot.setExpiryDate(request.getExpiryDate());
                lot.setAiExpiryRisk(computeRisk(request.getExpiryDate()));
            }
            if (request.getCurrentQuantity() != null)
                lot.setCurrentQuantity(request.getCurrentQuantity());

            ProductLot saved = productLotRepository.save(lot);

            Map<Long, Product> productMap = new HashMap<>();
            productRepository.findAll().forEach(p -> productMap.put(p.getId(), p));

            return ResponseEntity.ok(mapLotToDTO(saved, productMap));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/lots/{id}")
    public ResponseEntity<?> deleteLot(@PathVariable Long id) {
        if (!productLotRepository.existsById(id))
            return ResponseEntity.notFound().build();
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
        if (expiryDate == null)
            return "unknown";
        long days = ChronoUnit.DAYS.between(LocalDate.now(), expiryDate);
        if (days <= 30)
            return "critical";
        if (days <= 90)
            return "high";
        if (days <= 180)
            return "medium";
        return "low";
    }
    // =============== ORDERS MANAGEMENT ===============

    /**
     * Lấy tất cả đơn hàng — hỗ trợ tìm kiếm theo keyword và lọc theo status
     */
    @GetMapping("/orders")
    public ResponseEntity<List<OrderDTO>> getAllOrders(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "status", required = false) String status) {

        List<com.example.backendjava.entity.Order> orders;

        if (keyword != null && !keyword.trim().isEmpty()) {
            orders = orderRepository.searchOrders(keyword.trim());
        } else if (status != null && !status.trim().isEmpty()) {
            orders = orderRepository.findByStatusOrderByCreatedAtDesc(status.trim().toUpperCase());
        } else {
            orders = orderRepository.findAllByOrderByCreatedAtDesc();
        }

        List<OrderDTO> result = orders.stream()
                .map(this::mapOrderToDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    /**
     * Xem chi tiết 1 đơn hàng theo ID
     */
    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        return orderRepository.findById(id)
                .map(order -> ResponseEntity.ok(mapOrderToDTO(order)))
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Cập nhật trạng thái đơn hàng (PENDING → PROCESSING → SHIPPED → DELIVERED →
     * CANCELLED)
     */
    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody UpdateOrderStatusRequest request) {

        if (request.getStatus() == null || request.getStatus().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Status is required"));
        }

        String newStatus = request.getStatus().trim().toUpperCase();
        List<String> validStatuses = List.of("PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED");
        if (!validStatuses.contains(newStatus)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid status. Valid values: " + validStatuses));
        }

        return orderRepository.findById(id).map(order -> {
            order.setStatus(newStatus);
            orderRepository.save(order);
            OrderDTO orderDTO = mapOrderToDTO(order);
            try {
                emailService.sendOrderEmail(order.getUser().getEmail(), orderDTO, "🏥 [NutraWell] Cập Nhật Trạng Thái Đơn Hàng");
            } catch (Exception e) {
                System.err.println("Không thể kích hoạt luồng gửi mail trạng thái: " + e.getMessage());
            }
            return ResponseEntity.ok(orderDTO);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Xóa đơn hàng (hard delete)
     */
    @DeleteMapping("/orders/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        if (!orderRepository.existsById(id))
            return ResponseEntity.notFound().build();
        orderRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Order deleted successfully"));
    }

    /**
     * Thống kê đơn hàng theo trạng thái
     */
    @GetMapping("/orders/stats")
    public ResponseEntity<?> getOrderStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", orderRepository.count());
        stats.put("pending", orderRepository.countByStatus("PENDING"));
        stats.put("processing", orderRepository.countByStatus("PROCESSING"));
        stats.put("shipped", orderRepository.countByStatus("SHIPPED"));
        stats.put("delivered", orderRepository.countByStatus("DELIVERED"));
        stats.put("cancelled", orderRepository.countByStatus("CANCELLED"));
        stats.put("totalRevenue", orderRepository.sumTotalRevenue());
        stats.put("deliveredRevenue", orderRepository.sumRevenueByStatus("DELIVERED"));
        return ResponseEntity.ok(stats);
    }

    // =============== PRODUCT MANAGEMENT (Admin) ===============

    /**
     * Danh sách tất cả sản phẩm cho Admin (bao gồm cả sản phẩm đã xóa mềm)
     */
    @GetMapping("/products")
    public ResponseEntity<List<AdminProductDTO>> getAllProducts(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "includeDeleted", defaultValue = "false") boolean includeDeleted) {

        List<Product> products;
        if (includeDeleted) {
            products = productRepository.findAll();
        } else {
            products = productRepository.findByDeletedAtIsNull();
        }

        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim().toLowerCase();
            products = products.stream()
                    .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(kw))
                            || (p.getSlug() != null && p.getSlug().toLowerCase().contains(kw)))
                    .collect(Collectors.toList());
        }

        // Build stock map from lots
        Map<Long, Integer> stockMap = new HashMap<>();
        productLotRepository.findAll().forEach(lot -> {
            stockMap.merge(lot.getProductId(), lot.getCurrentQuantity(), Integer::sum);
        });

        List<AdminProductDTO> result = products.stream().map(p -> {
            AdminProductDTO dto = new AdminProductDTO();
            dto.setId(p.getId());
            dto.setName(p.getName());
            dto.setSlug(p.getSlug());
            dto.setCategoryId(p.getCategoryId());
            dto.setPrice(p.getPrice());
            dto.setOriginalPrice(p.getOriginalPrice());
            dto.setThumbnailUrl(p.getThumbnailUrl());
            dto.setDescription(p.getDescription());
            dto.setUsageInstruction(p.getUsageInstruction());
            dto.setAiScore(p.getAiScore());
            dto.setStock(stockMap.getOrDefault(p.getId(), 0));
            dto.setCreatedAt(p.getCreatedAt());
            dto.setDeletedAt(p.getDeletedAt());
            dto.setActive(p.getDeletedAt() == null);
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    /**
     * Xem chi tiết 1 sản phẩm
     */
    @GetMapping("/products/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        return productRepository.findById(id).map(p -> {
            int stock = productLotRepository.findByProductId(id).stream()
                    .mapToInt(ProductLot::getCurrentQuantity).sum();

            AdminProductDTO dto = new AdminProductDTO();
            dto.setId(p.getId());
            dto.setName(p.getName());
            dto.setSlug(p.getSlug());
            dto.setCategoryId(p.getCategoryId());
            dto.setPrice(p.getPrice());
            dto.setOriginalPrice(p.getOriginalPrice());
            dto.setThumbnailUrl(p.getThumbnailUrl());
            dto.setDescription(p.getDescription());
            dto.setUsageInstruction(p.getUsageInstruction());
            dto.setAiScore(p.getAiScore());
            dto.setStock(stock);
            dto.setCreatedAt(p.getCreatedAt());
            dto.setDeletedAt(p.getDeletedAt());
            dto.setActive(p.getDeletedAt() == null);
            return ResponseEntity.ok(dto);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Tạo sản phẩm mới
     */
    @PostMapping("/products")
    public ResponseEntity<?> createProduct(@RequestBody ProductRequestDTO request) {
        Product p = new Product();
        p.setName(request.getName());
        p.setSlug(request.getSlug());
        p.setCategoryId(request.getCategoryId());
        p.setPrice(request.getPrice());
        p.setOriginalPrice(request.getOriginalPrice());
        p.setThumbnailUrl(request.getThumbnailUrl());
        p.setDescription(request.getDescription());
        p.setUsageInstruction(request.getUsageInstruction());

        Product saved = productRepository.save(p);

        AdminProductDTO dto = new AdminProductDTO();
        dto.setId(saved.getId());
        dto.setName(saved.getName());
        dto.setSlug(saved.getSlug());
        dto.setCategoryId(saved.getCategoryId());
        dto.setPrice(saved.getPrice());
        dto.setOriginalPrice(saved.getOriginalPrice());
        dto.setThumbnailUrl(saved.getThumbnailUrl());
        dto.setDescription(saved.getDescription());
        dto.setUsageInstruction(saved.getUsageInstruction());
        dto.setAiScore(saved.getAiScore());
        dto.setStock(0);
        dto.setCreatedAt(saved.getCreatedAt());
        dto.setActive(true);
        return ResponseEntity.ok(dto);
    }

    /**
     * Cập nhật sản phẩm
     */
    @PutMapping("/products/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody ProductRequestDTO request) {
        return productRepository.findById(id).map(p -> {
            if (request.getName() != null)
                p.setName(request.getName());
            if (request.getSlug() != null)
                p.setSlug(request.getSlug());
            if (request.getCategoryId() != null)
                p.setCategoryId(request.getCategoryId());
            if (request.getPrice() != null)
                p.setPrice(request.getPrice());
            if (request.getOriginalPrice() != null)
                p.setOriginalPrice(request.getOriginalPrice());
            if (request.getThumbnailUrl() != null)
                p.setThumbnailUrl(request.getThumbnailUrl());
            if (request.getDescription() != null)
                p.setDescription(request.getDescription());
            if (request.getUsageInstruction() != null)
                p.setUsageInstruction(request.getUsageInstruction());

            Product saved = productRepository.save(p);
            int stock = productLotRepository.findByProductId(id).stream()
                    .mapToInt(ProductLot::getCurrentQuantity).sum();

            AdminProductDTO dto = new AdminProductDTO();
            dto.setId(saved.getId());
            dto.setName(saved.getName());
            dto.setSlug(saved.getSlug());
            dto.setCategoryId(saved.getCategoryId());
            dto.setPrice(saved.getPrice());
            dto.setOriginalPrice(saved.getOriginalPrice());
            dto.setThumbnailUrl(saved.getThumbnailUrl());
            dto.setDescription(saved.getDescription());
            dto.setUsageInstruction(saved.getUsageInstruction());
            dto.setAiScore(saved.getAiScore());
            dto.setStock(stock);
            dto.setCreatedAt(saved.getCreatedAt());
            dto.setDeletedAt(saved.getDeletedAt());
            dto.setActive(saved.getDeletedAt() == null);
            return ResponseEntity.ok(dto);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Xóa mềm sản phẩm (soft delete)
     */
    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        return productRepository.findById(id).map(p -> {
            p.setDeletedAt(LocalDateTime.now());
            productRepository.save(p);
            return ResponseEntity.ok(Map.of("message", "Product deleted successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Khôi phục sản phẩm đã xóa mềm
     */
    @PutMapping("/products/{id}/restore")
    public ResponseEntity<?> restoreProduct(@PathVariable Long id) {
        return productRepository.findById(id).map(p -> {
            p.setDeletedAt(null);
            productRepository.save(p);
            return ResponseEntity.ok(Map.of("message", "Product restored successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // =============== ORDER → DTO HELPER ===============

    private OrderDTO mapOrderToDTO(com.example.backendjava.entity.Order order) {
        List<OrderItemDTO> itemDTOs = order.getItems().stream().map(item -> OrderItemDTO.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImage(item.getProduct().getThumbnailUrl())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .build()).collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .shippingAddress(order.getShippingAddress())
                .phone(order.getPhone())
                .customerName(order.getUser().getFullName() != null && !order.getUser().getFullName().isEmpty()
                        ? order.getUser().getFullName()
                        : order.getUser().getUsername())
                .createdAt(order.getCreatedAt())
                .items(itemDTOs)
                .build();
    }

    // =============== ORDERS — PHÂN TRANG (PAGINATION) ===============

    /**
     * Lấy danh sách đơn hàng có phân trang
     */
    @GetMapping("/orders/page")
    public ResponseEntity<PageDTO<OrderDTO>> getOrdersPage(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "status", required = false) String status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<com.example.backendjava.entity.Order> orderPage;

        if (status != null && !status.trim().isEmpty()) {
            orderPage = orderRepository.findByStatus(status.trim().toUpperCase(), pageable);
        } else {
            orderPage = orderRepository.findAll(pageable);
        }

        List<OrderDTO> content = orderPage.getContent().stream()
                .map(this::mapOrderToDTO)
                .collect(Collectors.toList());

        PageDTO<OrderDTO> result = new PageDTO<>(
                content, orderPage.getNumber(), orderPage.getSize(),
                orderPage.getTotalElements(), orderPage.getTotalPages(),
                orderPage.isFirst(), orderPage.isLast());
        return ResponseEntity.ok(result);
    }

    // =============== PRODUCTS — PHÂN TRANG (PAGINATION) ===============

    /**
     * Lấy danh sách sản phẩm có phân trang
     */
    @GetMapping("/products/page")
    public ResponseEntity<PageDTO<AdminProductDTO>> getProductsPage(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "includeDeleted", defaultValue = "false") boolean includeDeleted) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        Page<Product> productPage;
        if (keyword == null || keyword.trim().isEmpty()) {
            if (includeDeleted) {
                productPage = productRepository.findAll(pageable);
            } else {
                productPage = productRepository.findByDeletedAtIsNull(pageable);
            }
        } else {
            productPage = productRepository.searchAdminProducts(keyword.trim(), includeDeleted, pageable);
        }

        // Build stock map
        Map<Long, Integer> stockMap = new HashMap<>();
        productLotRepository.findAll().forEach(lot -> {
            stockMap.merge(lot.getProductId(), lot.getCurrentQuantity(), Integer::sum);
        });

        List<AdminProductDTO> content = productPage.getContent().stream()
                .map(p -> {
                    AdminProductDTO dto = new AdminProductDTO();
                    dto.setId(p.getId());
                    dto.setName(p.getName());
                    dto.setSlug(p.getSlug());
                    dto.setCategoryId(p.getCategoryId());
                    dto.setPrice(p.getPrice());
                    dto.setOriginalPrice(p.getOriginalPrice());
                    dto.setThumbnailUrl(p.getThumbnailUrl());
                    dto.setDescription(p.getDescription());
                    dto.setUsageInstruction(p.getUsageInstruction());
                    dto.setAiScore(p.getAiScore());
                    dto.setStock(stockMap.getOrDefault(p.getId(), 0));
                    dto.setCreatedAt(p.getCreatedAt());
                    dto.setDeletedAt(p.getDeletedAt());
                    dto.setActive(p.getDeletedAt() == null);
                    return dto;
                })
                .collect(Collectors.toList());

        PageDTO<AdminProductDTO> result = new PageDTO<>(
                content, productPage.getNumber(), productPage.getSize(),
                productPage.getTotalElements(), productPage.getTotalPages(),
                productPage.isFirst(), productPage.isLast());
        return ResponseEntity.ok(result);
    }

    /**
     * Lấy tất cả chiến dịch marketing
     */
    @GetMapping("/campaigns")
    public ResponseEntity<List<CampaignDTO>> getAllCampaigns(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "status", required = false) String status) {

        List<Campaign> campaigns;
        if (keyword != null && !keyword.trim().isEmpty()) {
            campaigns = campaignRepository.searchCampaigns(keyword.trim());
        } else if (status != null && !status.trim().isEmpty()) {
            campaigns = campaignRepository.findByStatusOrderByCreatedAtDesc(status.trim().toUpperCase());
        } else {
            campaigns = campaignRepository.findAllByOrderByCreatedAtDesc();
        }

        List<CampaignDTO> result = campaigns.stream()
                .map(this::mapCampaignToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    /**
     * Chi tiết 1 chiến dịch
     */
    @GetMapping("/campaigns/{id}")
    public ResponseEntity<?> getCampaignById(@PathVariable Long id) {
        return campaignRepository.findById(id)
                .map(c -> ResponseEntity.ok(mapCampaignToDTO(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Tạo chiến dịch mới
     */
    @PostMapping("/campaigns")
    public ResponseEntity<?> createCampaign(@RequestBody CampaignDTO request) {
        Campaign c = Campaign.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .productName(request.getProductName())
                .productId(request.getProductId())
                .originalPrice(request.getOriginalPrice())
                .salePrice(request.getSalePrice())
                .discount(request.getDiscount())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(request.getStatus() != null ? request.getStatus().toUpperCase() : "SCHEDULED")
                .impressions(0L)
                .conversions(0L)
                .expiryReason(request.getExpiryReason())
                .bannerColor(request.getBannerColor())
                .build();
        Campaign saved = campaignRepository.save(c);
        return ResponseEntity.ok(mapCampaignToDTO(saved));
    }

    /**
     * Cập nhật chiến dịch
     */
    @PutMapping("/campaigns/{id}")
    public ResponseEntity<?> updateCampaign(@PathVariable Long id, @RequestBody CampaignDTO request) {
        return campaignRepository.findById(id).map(c -> {
            if (request.getTitle() != null)
                c.setTitle(request.getTitle());
            if (request.getDescription() != null)
                c.setDescription(request.getDescription());
            if (request.getProductName() != null)
                c.setProductName(request.getProductName());
            if (request.getProductId() != null)
                c.setProductId(request.getProductId());
            if (request.getOriginalPrice() != null)
                c.setOriginalPrice(request.getOriginalPrice());
            if (request.getSalePrice() != null)
                c.setSalePrice(request.getSalePrice());
            if (request.getDiscount() != null)
                c.setDiscount(request.getDiscount());
            if (request.getStartDate() != null)
                c.setStartDate(request.getStartDate());
            if (request.getEndDate() != null)
                c.setEndDate(request.getEndDate());
            if (request.getStatus() != null)
                c.setStatus(request.getStatus().toUpperCase());
            if (request.getExpiryReason() != null)
                c.setExpiryReason(request.getExpiryReason());
            if (request.getBannerColor() != null)
                c.setBannerColor(request.getBannerColor());
            Campaign saved = campaignRepository.save(c);
            return ResponseEntity.ok(mapCampaignToDTO(saved));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Xóa chiến dịch
     */
    @DeleteMapping("/campaigns/{id}")
    public ResponseEntity<?> deleteCampaign(@PathVariable Long id) {
        if (!campaignRepository.existsById(id))
            return ResponseEntity.notFound().build();
        campaignRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Campaign deleted successfully"));
    }

    /**
     * Thống kê chiến dịch
     */
    @GetMapping("/campaigns/stats")
    public ResponseEntity<?> getCampaignStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", campaignRepository.count());
        stats.put("active", campaignRepository.countByStatus("ACTIVE"));
        stats.put("scheduled", campaignRepository.countByStatus("SCHEDULED"));
        stats.put("ended", campaignRepository.countByStatus("ENDED"));
        return ResponseEntity.ok(stats);
    }

    // ── Campaign → DTO helper ──
    private CampaignDTO mapCampaignToDTO(Campaign c) {
        return CampaignDTO.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .productName(c.getProductName())
                .productId(c.getProductId())
                .originalPrice(c.getOriginalPrice())
                .salePrice(c.getSalePrice())
                .discount(c.getDiscount())
                .startDate(c.getStartDate())
                .endDate(c.getEndDate())
                .status(c.getStatus())
                .impressions(c.getImpressions())
                .conversions(c.getConversions())
                .expiryReason(c.getExpiryReason())
                .bannerColor(c.getBannerColor())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
