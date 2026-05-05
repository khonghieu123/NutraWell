package com.example.backendjava.controller;

import com.example.backendjava.dto.*;
import com.example.backendjava.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * ========================================================================================
 * AuthController — API REST Xác Thực Cho Hệ Thống Thương Mại Điện Tử NutraWell
 * ========================================================================================
 *
 * MỤC ĐÍCH:
 *   Controller này phơi bày các điểm cuối (endpoints) xác thực cho phép người dùng:
 *   1. ĐĂNG NHẬP  — Xác thực bằng email/mật khẩu và nhận về token JWT
 *   2. ĐĂNG KÝ    — Tạo tài khoản mới và nhận về token JWT
 *   3. LẤY THÔNG TIN NGƯỜI DÙNG HIỆN TẠI — Truy xuất hồ sơ của người dùng hiện đang được xác thực
 *
 * BẢO MẬT:
 *   - /api/v1/auth/login    → Cho phép tất cả (permitAll) trong SecurityConfig (không yêu cầu token)
 *   - /api/v1/auth/register → Cho phép tất cả (permitAll) trong SecurityConfig (không yêu cầu token)
 *   - /api/v1/auth/me       → Yêu cầu JWT hợp lệ (chỉ dành cho người dùng đã xác thực)
 *
 * ÁNH XẠ ĐƯỜNG DẪN KÉP (DUAL PATH MAPPING):
 *   Controller này phản hồi cho CẢ HAI đường dẫn /api/auth/** và /api/v1/auth/**.
 *   Tiền tố /api/auth/** được duy trì để đảm bảo tính tương thích ngược với mã nguồn frontend
 *   hiện tại, trong khi /api/v1/auth/** tuân theo các thực hành tốt nhất về phiên bản hóa REST.
 *
 * XỬ LÝ LỖI:
 *   Các lỗi trả về một phản hồi JSON có cấu trúc bao gồm dấu thời gian (timestamp), trạng thái HTTP, và thông báo.
 *   Điều này cung cấp các phản hồi lỗi nhất quán để frontend có thể phân tích cú pháp.
 *
 * ========================================================================================
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")  // Base path (also handles /api/v1/auth via additional mappings)
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // ========================================================================================
    // 1. ĐIỂM CUỐI ĐĂNG NHẬP (LOGIN ENDPOINT)
    // ========================================================================================

    /**
     * Xác thực một người dùng bằng email và mật khẩu, trả về token JWT nếu thành công.
     *
     * LUỒNG HOẠT ĐỘNG:
     *   1. Client gửi yêu cầu POST với { "email": "...", "password": "..." }
     *   2. @Valid kích hoạt quá trình Xác thực Bean (Bean Validation) trên LoginRequest (kiểm tra @NotBlank, @Email)
     *   3. AuthService.login() xác minh thông tin đăng nhập với cơ sở dữ liệu
     *   4. Nếu hợp lệ: Trả về 200 OK với { "token": "...", "type": "Bearer", "user": {...} }
     *   5. Nếu không hợp lệ: Trả về 401 UNAUTHORIZED kèm thông báo lỗi
     *
     * CÁC CÂN NHẮC VỀ BẢO MẬT:
     *   - Thông báo lỗi cố ý KHÔNG tiết lộ liệu email đó có tồn tại hay không
     *     (trả về "Email hoặc mật khẩu không đúng" cho cả hai trường hợp). Điều này ngăn chặn
     *     các cuộc tấn công dò quét email (email enumeration attacks).
     *   - @Valid đảm bảo các yêu cầu sai định dạng sẽ bị từ chối trước khi đi vào lớp dịch vụ (service layer).
     *   - Mật khẩu được so sánh bằng phương pháp so sánh thời gian hằng số (time-constant) của BCrypt (passwordEncoder.matches())
     *     để ngăn chặn các cuộc tấn công định thời (timing attacks).
     *
     * @param request Thông tin đăng nhập (được tự động xác thực bởi Spring)
     * @return 200 OK với AuthResponse, hoặc 401 UNAUTHORIZED với chi tiết lỗi
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            log.info("Login attempt for email: {}", request.getEmail());
            AuthResponse response = authService.login(request);
            log.info("Login successful for email: {}", request.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.warn("Login failed for email: {} — Reason: {}", request.getEmail(), e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "timestamp", LocalDateTime.now().toString(),
                            "status", 401,
                            "error", "Unauthorized",
                            "message", e.getMessage()
                    ));
        }
    }

    /**
     * Điểm cuối đăng nhập có phiên bản (versioned endpoint) — ánh xạ /api/v1/auth/login tới cùng một logic.
     * Điều này cho phép quá trình chuyển đổi dần dần từ /api/auth sang /api/v1/auth.
     */
    @PostMapping("/v1/auth/login")
    public ResponseEntity<?> loginV1(@Valid @RequestBody LoginRequest request) {
        return login(request);
    }

    // ========================================================================================
    // 2. ĐIỂM CUỐI ĐĂNG KÝ (REGISTRATION ENDPOINT)
    // ========================================================================================

    /**
     * Đăng ký một tài khoản người dùng mới và trả về một token JWT để có thể đăng nhập ngay lập tức.
     *
     * LUỒNG HOẠT ĐỘNG:
     *   1. Client gửi yêu cầu POST với { "email": "...", "password": "...", "fullName": "...", "phone": "..." }
     *   2. @Valid kích hoạt xác thực (kiểm tra @NotBlank, @Email, @Size(min=8) cho mật khẩu)
     *   3. AuthService.register() kiểm tra tính duy nhất của email, tạo người dùng, băm mật khẩu
     *   4. Nếu thành công: Trả về 200 OK với AuthResponse (token + hồ sơ người dùng)
     *   5. Nếu email đã tồn tại: Trả về 400 BAD REQUEST kèm theo thông báo lỗi
     *
     * CÁC CÂN NHẮC VỀ BẢO MẬT:
     *   - Mật khẩu được băm bằng thuật toán BCrypt trước khi lưu trữ (KHÔNG BAO GIỜ được lưu dưới dạng văn bản thuần túy)
     *   - Độ dài tối thiểu của mật khẩu là 8 ký tự được bắt buộc thông qua chú thích @Size
     *   - Tên người dùng (username) tự động được tạo duy nhất nhằm ngăn chặn việc trùng lặp tên người dùng
     *   - Người dùng mới mặc định có quyền ROLE_USER (không thể tự gán quyền ROLE_ADMIN)
     *
     * @param request Dữ liệu đăng ký (được tự động xác thực bởi Spring)
     * @return 200 OK với AuthResponse, hoặc 400 BAD REQUEST với chi tiết lỗi
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            log.info("Registration attempt for email: {}", request.getEmail());
            AuthResponse response = authService.register(request);
            log.info("Registration successful for email: {}", request.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.warn("Registration failed for email: {} — Reason: {}", request.getEmail(), e.getMessage());
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "timestamp", LocalDateTime.now().toString(),
                            "status", 400,
                            "error", "Bad Request",
                            "message", e.getMessage()
                    ));
        }
    }

    // ========================================================================================
    // 3. ĐIỂM CUỐI NGƯỜI DÙNG HIỆN TẠI (CURRENT USER ENDPOINT)
    // ========================================================================================

    /**
     * Trả về hồ sơ của người dùng hiện đang được xác thực.
     *
     * LUỒNG HOẠT ĐỘNG:
     *   1. Client gửi yêu cầu GET cùng với header "Authorization: Bearer <token>"
     *   2. JwtAuthenticationFilter xác thực token và thiết lập Authentication vào trong SecurityContext
     *   3. Spring tiêm đối tượng Authentication này vào tham số của phương thức
     *   4. Chúng ta trích xuất userId từ Authentication.getPrincipal() (đã được bộ lọc JWT của chúng ta thiết lập)
     *   5. AuthService.getCurrentUser() lấy thông tin hồ sơ người dùng từ cơ sở dữ liệu
     *
     * TẠI SAO KHÔNG CHỈ GIẢI MÃ TOKEN Ở PHÍA FRONTEND?
     *   - Frontend CÓ THỂ giải mã JWT để lấy các thông tin cơ bản (vai trò, email)
     *   - Nhưng điểm cuối này cung cấp dữ liệu MỚI NHẤT từ cơ sở dữ liệu (ví dụ: hồ sơ đã được cập nhật)
     *   - Nó cũng xác nhận rằng token vẫn còn hiệu lực (người dùng chưa bị vô hiệu hóa)
     *
     * @param authentication Đối tượng Authentication của Spring Security (được tự động tiêm vào)
     * @return 200 OK kèm theo UserDTO, hoặc 401 UNAUTHORIZED nếu chưa được xác thực
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        try {
            // Mệnh đề bảo vệ (Guard clause): Nếu không có thông tin xác thực, nghĩa là người dùng chưa đăng nhập.
            // Thông thường điều này không nên xảy ra đối với các điểm cuối yêu cầu xác thực,
            // nhưng nó đóng vai trò là một mạng lưới an toàn cho các quy tắc bảo mật bị cấu hình sai.
            if (authentication == null || authentication.getPrincipal() == null) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "timestamp", LocalDateTime.now().toString(),
                                "status", 401,
                                "error", "Unauthorized",
                                "message", "Chưa đăng nhập"
                        ));
            }

            // Trích xuất userId đã được thiết lập làm principal trong JwtAuthenticationFilter
            Long userId = (Long) authentication.getPrincipal();
            UserDTO user = authService.getCurrentUser(userId);
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            log.error("Error fetching current user: {}", e.getMessage());
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "timestamp", LocalDateTime.now().toString(),
                            "status", 400,
                            "error", "Bad Request",
                            "message", e.getMessage()
                    ));
        }
    }
}
