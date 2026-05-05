package com.example.backendjava.service.impl;

import com.example.backendjava.dto.*;
import com.example.backendjava.entity.Product;
import com.example.backendjava.repository.CategoryRepository;
import com.example.backendjava.repository.ProductLotRepository;
import com.example.backendjava.repository.ProductRepository;
import com.example.backendjava.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductLotRepository productLotRepository;

    // Cache category names to avoid repeated queries
    private Map<Long, String> getCategoryNameMap() {
        Map<Long, String> map = new HashMap<>();
        categoryRepository.findAll().forEach(c -> map.put(c.getId(), c.getName()));
        return map;
    }

    @Override
    public List<ProductDTO> getAllProducts() {
        Map<Long, String> categoryMap = getCategoryNameMap();
        return productRepository.findByDeletedAtIsNull().stream()
                .map(p -> mapToDTO(p, categoryMap))
                .collect(Collectors.toList());
    }

    @Override
    public PageDTO<ProductDTO> getProductsPaginated(int page, int size, String sort) {
        Pageable pageable = createPageable(page, size, sort);
        Page<Product> productPage = productRepository.findByDeletedAtIsNull(pageable);
        return toPageDTO(productPage);
    }

    @Override
    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        Map<Long, String> categoryMap = getCategoryNameMap();
        return mapToDTO(product, categoryMap);
    }

    @Override
    public ProductDTO getProductBySlug(String slug) {
        Product product = productRepository.findBySlugAndDeletedAtIsNull(slug)
                .orElseThrow(() -> new RuntimeException("Product not found with slug: " + slug));
        Map<Long, String> categoryMap = getCategoryNameMap();
        return mapToDTO(product, categoryMap);
    }

    @Override
    public PageDTO<ProductDTO> searchProducts(String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, int page, int size, String sort) {
        Pageable pageable = createPageable(page, size, sort);
        Page<Product> productPage = productRepository.searchProducts(
                keyword != null && keyword.isEmpty() ? null : keyword,
                categoryId,
                minPrice,
                maxPrice,
                pageable
        );
        return toPageDTO(productPage);
    }

    @Override
    public PriceRangeDTO getPriceRange() {
        BigDecimal min = productRepository.findMinPrice();
        BigDecimal max = productRepository.findMaxPrice();
        return new PriceRangeDTO(
                min != null ? min : BigDecimal.ZERO,
                max != null ? max : BigDecimal.ZERO
        );
    }

    @Override
    public ProductDTO createProduct(ProductRequestDTO request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setSlug(request.getSlug() != null ? request.getSlug() : generateSlug(request.getName()));
        product.setCategoryId(request.getCategoryId());
        product.setPrice(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO);
        product.setOriginalPrice(request.getOriginalPrice());
        product.setThumbnailUrl(request.getThumbnailUrl());
        product.setDescription(request.getDescription());
        product.setUsageInstruction(request.getUsageInstruction());
        product.setAiScore(70.0);

        Product saved = productRepository.save(product);
        Map<Long, String> categoryMap = getCategoryNameMap();
        return mapToDTO(saved, categoryMap);
    }

    @Override
    public ProductDTO updateProduct(Long id, ProductRequestDTO request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        if (request.getName() != null) product.setName(request.getName());
        if (request.getSlug() != null) product.setSlug(request.getSlug());
        if (request.getCategoryId() != null) product.setCategoryId(request.getCategoryId());
        if (request.getPrice() != null) product.setPrice(request.getPrice());
        if (request.getOriginalPrice() != null) product.setOriginalPrice(request.getOriginalPrice());
        if (request.getThumbnailUrl() != null) product.setThumbnailUrl(request.getThumbnailUrl());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getUsageInstruction() != null) product.setUsageInstruction(request.getUsageInstruction());

        Product saved = productRepository.save(product);
        Map<Long, String> categoryMap = getCategoryNameMap();
        return mapToDTO(saved, categoryMap);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        product.setDeletedAt(LocalDateTime.now());
        productRepository.save(product);
    }

    // ---- Helper methods ----

    private ProductDTO mapToDTO(Product p, Map<Long, String> categoryMap) {
        ProductDTO dto = new ProductDTO();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setSlug(p.getSlug());
        dto.setDescription(p.getDescription() != null ? p.getDescription() : "");
        dto.setUsageInstruction(p.getUsageInstruction());
        dto.setPrice(p.getPrice() != null ? p.getPrice() : BigDecimal.ZERO);
        dto.setOriginalPrice(p.getOriginalPrice());
        dto.setThumbnailUrl(p.getThumbnailUrl());
        dto.setCategoryId(p.getCategoryId());
        dto.setCategoryName(p.getCategoryId() != null ? categoryMap.getOrDefault(p.getCategoryId(), "Chưa phân loại") : "Chưa phân loại");
        dto.setStock(productLotRepository.getTotalStockByProductId(p.getId()));
        dto.setAiScore(p.getAiScore() != null ? p.getAiScore() : 0.0);
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }

    private PageDTO<ProductDTO> toPageDTO(Page<Product> productPage) {
        Map<Long, String> categoryMap = getCategoryNameMap();
        List<ProductDTO> content = productPage.getContent().stream()
                .map(p -> mapToDTO(p, categoryMap))
                .collect(Collectors.toList());

        return new PageDTO<>(
                content,
                productPage.getNumber(),
                productPage.getSize(),
                productPage.getTotalElements(),
                productPage.getTotalPages(),
                productPage.isFirst(),
                productPage.isLast()
        );
    }

    private Pageable createPageable(int page, int size, String sort) {
        Sort sortOrder;
        if (sort == null || sort.isEmpty()) {
            sortOrder = Sort.by(Sort.Direction.DESC, "createdAt");
        } else {
            switch (sort) {
                case "price_asc":
                    sortOrder = Sort.by(Sort.Direction.ASC, "price");
                    break;
                case "price_desc":
                    sortOrder = Sort.by(Sort.Direction.DESC, "price");
                    break;
                case "name_asc":
                    sortOrder = Sort.by(Sort.Direction.ASC, "name");
                    break;
                case "name_desc":
                    sortOrder = Sort.by(Sort.Direction.DESC, "name");
                    break;
                case "newest":
                    sortOrder = Sort.by(Sort.Direction.DESC, "createdAt");
                    break;
                case "oldest":
                    sortOrder = Sort.by(Sort.Direction.ASC, "createdAt");
                    break;
                default:
                    sortOrder = Sort.by(Sort.Direction.DESC, "createdAt");
            }
        }
        return PageRequest.of(page, size, sortOrder);
    }

    private String generateSlug(String name) {
        if (name == null) return "";
        return name.toLowerCase()
                .replaceAll("[àáạảãâầấậẩẫăằắặẳẵ]", "a")
                .replaceAll("[èéẹẻẽêềếệểễ]", "e")
                .replaceAll("[ìíịỉĩ]", "i")
                .replaceAll("[òóọỏõôồốộổỗơờớợởỡ]", "o")
                .replaceAll("[ùúụủũưừứựửữ]", "u")
                .replaceAll("[ỳýỵỷỹ]", "y")
                .replaceAll("[đ]", "d")
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");
    }
}
