package com.example.backendjava.service;

import com.example.backendjava.dto.*;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    List<ProductDTO> getAllProducts();
    PageDTO<ProductDTO> getProductsPaginated(int page, int size, String sort);
    ProductDTO getProductById(Long id);
    ProductDTO getProductBySlug(String slug);
    PageDTO<ProductDTO> searchProducts(String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, int page, int size, String sort);
    PriceRangeDTO getPriceRange();
    ProductDTO createProduct(ProductRequestDTO request);
    ProductDTO updateProduct(Long id, ProductRequestDTO request);
    void deleteProduct(Long id);
}
