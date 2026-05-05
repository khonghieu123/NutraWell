package com.example.backendjava.dto;

import lombok.Data;

@Data
public class UpdateUserRoleRequest {
    private String role;   // "ROLE_USER" or "ROLE_ADMIN"
    private String status; // "ACTIVE" or "INACTIVE"
}
