package com.example.backendjava.controller;

import com.example.backendjava.dto.CategoryDTO;
import com.example.backendjava.entity.Category;
import com.example.backendjava.repository.CategoryRepository;
import com.example.backendjava.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<List<CategoryDTO>> getAllCategories() {
        List<Category> categories = categoryRepository.findByIsActiveTrue();
        List<CategoryDTO> dtos = categories.stream().map(c -> {
            CategoryDTO dto = new CategoryDTO();
            dto.setId(c.getId());
            dto.setName(c.getName());
            dto.setSlug(c.getSlug());
            dto.setParentId(c.getParentId());
            dto.setProductCount(productRepository.countByCategoryIdAndDeletedAtIsNull(c.getId()));
            return dto;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
}
