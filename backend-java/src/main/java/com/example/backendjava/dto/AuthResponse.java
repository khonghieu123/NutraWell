package com.example.backendjava.dto;

import lombok.Data;

@Data
public class AuthResponse {
    private String token;
    private final String type = "Bearer";
    private UserDTO user;

    public AuthResponse() {}

    public AuthResponse(String token, UserDTO user) {
        this.token = token;
        this.user = user;
    }
}
