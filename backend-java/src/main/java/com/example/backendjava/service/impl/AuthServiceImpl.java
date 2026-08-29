package com.example.backendjava.service.impl;

import com.example.backendjava.dto.*;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.UserRepository;
import com.example.backendjava.service.AuthService;
import com.example.backendjava.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email hoặc mật khẩu không đúng"));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new RuntimeException("Tài khoản đã bị khóa");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Email hoặc mật khẩu không đúng");
        }

        String token = jwtService.generateToken(user);
        UserDTO userDTO = UserDTO.fromEntity(user);

        return new AuthResponse(token, userDTO);
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã được sử dụng");
        }

        // Tạo tên người dùng (username) từ địa chỉ email
        String username = request.getEmail().split("@")[0].toLowerCase()
                .replaceAll("[^a-z0-9_]", "_");

        // Đảm bảo tên người dùng là duy nhất
        if (userRepository.existsByUsername(username)) {
            username = username + "_" + System.currentTimeMillis() % 10000;
        }

        User user = User.builder()
                .username(username)
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role("ROLE_USER")
                .status("ACTIVE")
                .build();

        user = userRepository.save(user);

        String token = jwtService.generateToken(user);
        UserDTO userDTO = UserDTO.fromEntity(user);

        return new AuthResponse(token, userDTO);
    }

    @Override
    public UserDTO getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
        return UserDTO.fromEntity(user);
    }
}
