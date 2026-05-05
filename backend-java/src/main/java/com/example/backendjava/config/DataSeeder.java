package com.example.backendjava.config;

import com.example.backendjava.entity.User;
import com.example.backendjava.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedUser("admin", "admin@nutrawell.com", "admin123", "Quản Trị Viên", "0988888888", "ROLE_ADMIN");
        seedUser("user", "user@nutrawell.com", "user1234", "Người Dùng", "0911111111", "ROLE_USER");
    }

    private void seedUser(String username, String email, String rawPassword, String fullName, String phone, String role) {
        // Tìm user theo email trước
        var byEmail = userRepository.findByEmail(email);
        if (byEmail.isPresent()) {
            // User tồn tại — kiểm tra và sửa password nếu cần
            User user = byEmail.get();
            if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
                user.setPassword(passwordEncoder.encode(rawPassword));
                userRepository.save(user);
                System.out.println("[DataSeeder] Updated password for: " + email);
            }
            return;
        }

        // Tìm user theo username
        var byUsername = userRepository.findByUsername(username);
        if (byUsername.isPresent()) {
            // Username tồn tại nhưng email khác — cập nhật email và password
            User user = byUsername.get();
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(rawPassword));
            user.setFullName(fullName);
            user.setRole(role);
            user.setStatus("ACTIVE");
            userRepository.save(user);
            System.out.println("[DataSeeder] Updated existing username '" + username + "' with email: " + email);
            return;
        }

        // Không tồn tại — tạo mới
        try {
            User user = User.builder()
                    .username(username)
                    .email(email)
                    .password(passwordEncoder.encode(rawPassword))
                    .fullName(fullName)
                    .phone(phone)
                    .role(role)
                    .status("ACTIVE")
                    .build();
            userRepository.save(user);
            System.out.println("[DataSeeder] Created account: " + email + " / " + rawPassword);
        } catch (Exception e) {
            System.out.println("[DataSeeder] Failed to create " + email + ": " + e.getMessage());
        }
    }
}
