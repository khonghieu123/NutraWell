package com.example.backendjava.dto;

import lombok.Data;

@Data
public class CategoryDTO {
    private Long id;
    private String name;
    private String slug;
    private Long parentId;
    private long productCount;
}
