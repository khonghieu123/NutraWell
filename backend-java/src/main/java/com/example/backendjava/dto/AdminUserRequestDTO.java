package com.example.backendjava.dto;

import lombok.Data;

@Data
public class AdminUserRequestDTO {
    private String email;
    private String password;
    private String fullName;
    private String phone;
    private String role;
}
