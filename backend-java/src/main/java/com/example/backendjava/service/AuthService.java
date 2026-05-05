package com.example.backendjava.service;

import com.example.backendjava.dto.*;

public interface AuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    UserDTO getCurrentUser(Long userId);
}
