package com.example.backendjava.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * ========================================================================================
 * SecurityConfig — Cấu Hình Bảo Mật Trung Tâm Cho Hệ Thống Thương Mại Điện Tử NutraWell
 * ========================================================================================
 *
 * TỔNG QUAN VỀ KIẾN TRÚC:
 *   Lớp này cấu hình Spring Security 6 bằng cách tiếp cận DỰA TRÊN COMPONENT (thành phần) hiện đại.
 *   Chúng ta sử dụng các phương thức @Bean để định nghĩa các thành phần bảo mật thay vì sử dụng
 *   lớp WebSecurityConfigurerAdapter đã lỗi thời (đã bị loại bỏ trong Spring Security 6.0).
 *
 * CÁC CHÚ THÍCH QUAN TRỌNG (ANNOTATIONS):
 *   @Configuration       — Đánh dấu đây là một lớp cấu hình Spring (nguồn cung cấp định nghĩa @Bean)
 *   @EnableWebSecurity   — Kích hoạt hỗ trợ bảo mật web của Spring Security và cung cấp
 *                          tích hợp Spring MVC. Bắt buộc phải có cho bất kỳ cấu hình Security nào.
 *   @EnableMethodSecurity — Kích hoạt các chú thích bảo mật cấp phương thức (@PreAuthorize, @Secured,
 *                          @RolesAllowed). Cho phép kiểm soát truy cập chi tiết tại
 *                          cấp độ phương thức của controller/service, bổ sung cho các quy tắc dựa trên URL.
 *
 * THIẾT KẾ PHI TRẠNG THÁI (STATELESS):
 *   NutraWell là một API RESTful được tiêu thụ bởi frontend Next.js SPA. Các API REST về bản chất
 *   là phi trạng thái — máy chủ KHÔNG duy trì trạng thái phiên (session) giữa các yêu cầu. Thay vào đó,
 *   máy khách bao gồm một token JWT trong header Authorization của mỗi yêu cầu. Thiết kế này:
 *     1. Cho phép mở rộng theo chiều ngang (bất kỳ instance máy chủ nào cũng có thể xử lý bất kỳ yêu cầu nào)
 *     2. Loại bỏ các lỗ hổng CSRF (không có cookie = không có CSRF)
 *     3. Giảm sử dụng bộ nhớ của máy chủ (không có đối tượng HttpSession)
 *
 * ========================================================================================
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity  // Enables @PreAuthorize("hasRole('ADMIN')") on controller methods
@RequiredArgsConstructor
public class SecurityConfig {

    /**
     * Bộ lọc JWT tùy chỉnh của chúng ta — được Spring tiêm tự động.
     * Bộ lọc này xác minh các token JWT và thiết lập SecurityContext.
     * Nó được đăng ký TRƯỚC UsernamePasswordAuthenticationFilter trong chuỗi.
     */
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    // ========================================================================================
    // 1. CHUỖI BỘ LỌC BẢO MẬT (SECURITY FILTER CHAIN) — Trái Tim Của Cấu Hình Spring Security
    // ========================================================================================

    /**
     * Định nghĩa bean SecurityFilterChain — thay thế cho phương thức configure(HttpSecurity) cũ.
     *
     * Chuỗi bộ lọc xử lý các yêu cầu theo thứ tự sau:
     *   1. Bộ lọc CORS (xử lý các yêu cầu preflight OPTIONS)
     *   2. Bộ lọc CSRF (bị vô hiệu hóa cho kiến trúc JWT phi trạng thái)
     *   3. JwtAuthenticationFilter của chúng ta (xác thực Bearer token)
     *   4. Kiểm tra quyền truy cập (khớp mẫu URL bên dưới)
     *   5. Thực thi phương thức của Controller
     *
     * CÁC QUY TẮC PHÂN QUYỀN YÊU CẦU (được đánh giá từ trên xuống dưới, khớp đầu tiên sẽ được áp dụng):
     *   ┌──────────────────────────────────────┬──────────────────────────────────┐
     *   │ Mẫu Đường Dẫn                        │ Quy Tắc Truy Cập                 │
     *   ├──────────────────────────────────────┼──────────────────────────────────┤
     *   │ /api/v1/auth/**                      │ Công khai (đăng nhập, đăng ký)   │
     *   │ /api/auth/**                         │ Công khai (tương thích ngược)    │
     *   │ GET /api/v1/products/**              │ Công khai (duyệt sản phẩm)       │
     *   │ GET /api/v1/categories/**            │ Công khai (duyệt danh mục)       │
     *   │ GET /api/products/**                 │ Công khai (tương thích ngược)    │
     *   │ GET /api/categories/**               │ Công khai (tương thích ngược)    │
     *   │ /api/v1/admin/**                     │ Chỉ dành cho ROLE_ADMIN          │
     *   │ /api/admin/**                        │ Chỉ dành cho ROLE_ADMIN          │
     *   │ /api/v1/cart/**                      │ Người dùng đã xác thực           │
     *   │ /api/v1/orders/**                    │ Người dùng đã xác thực           │
     *   │ /api/users/**                        │ Người dùng đã xác thực           │
     *   │ Mọi đường dẫn khác                   │ Cho phép tất cả (dự phòng)       │
     *   └──────────────────────────────────────┴──────────────────────────────────┘
     *
     * @param http Bộ xây dựng HttpSecurity do Spring cung cấp
     * @return Chuỗi SecurityFilterChain đã được xây dựng
     * @throws Exception nếu việc cấu hình thất bại
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // ─── Bảo vệ CSRF: VÔ HIỆU HÓA ──────────────────────────────────
            // TẠI SAO LẠI VÔ HIỆU HÓA:
            //   Các cuộc tấn công CSRF (Cross-Site Request Forgery) lợi dụng cookie của trình duyệt.
            //   Vì API phi trạng thái của chúng ta sử dụng token JWT trong header Authorization
            //   (KHÔNG phải cookie), nên các cuộc tấn công CSRF là không thể xảy ra. Trình duyệt sẽ không bao giờ
            //   tự động đính kèm một JWT vào các yêu cầu chéo trang (cross-site) giống như với cookie.
            //
            //   QUAN TRỌNG: Nếu bạn có thêm xác thực dựa trên cookie (ví dụ: refresh
            //   token lưu trong HttpOnly cookie), bạn PHẢI bật lại bảo vệ CSRF.
            .csrf(AbstractHttpConfigurer::disable)

            // ─── Cấu hình CORS ─────────────────────────────────────────
            // Ủy quyền cho bean corsConfigurationSource() của chúng ta bên dưới.
            // TẠI SAO CORS LẠI CẦN THIẾT:
            //   Frontend Next.js chạy trên http://localhost:3000, trong khi API
            //   chạy trên http://localhost:8080. Chính sách Nguồn Gốc Cùng Nhau (Same-Origin Policy)
            //   của trình duyệt chặn các yêu cầu chéo nguồn (cross-origin) theo mặc định.
            //   CORS header báo cho trình duyệt biết: "Có, các yêu cầu từ localhost:3000 được phép."
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // ─── Quản lý Phiên (Session): PHI TRẠNG THÁI (STATELESS) ───────────────
            // TẠI SAO PHI TRẠNG THÁI:
            //   SessionCreationPolicy.STATELESS nói với Spring Security:
            //   "KHÔNG BAO GIỜ tạo HttpSession, và KHÔNG BAO GIỜ sử dụng một session cho việc xác thực."
            //   Điều này BẮT BUỘC ĐỐI VỚI xác thực dựa trên JWT vì:
            //   1. Mỗi yêu cầu đều hoàn toàn độc lập (JWT mang theo tất cả thông tin xác thực)
            //   2. Không cần lưu trữ session ở phía máy chủ (cho phép mở rộng quy mô theo chiều ngang)
            //   3. Không có cookie JSESSIONID nào được gửi đến client
            //
            //   Nếu không có cấu hình này, Spring sẽ tạo các session và cố gắng
            //   lưu SecurityContext vào trong HttpSession, làm mất đi mục đích của việc dùng JWT.
            .sessionManagement(session ->
                    session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // ─── Các Quy Tắc Phân Quyền Dựa Trên URL ──────────────────────────────
            .authorizeHttpRequests(auth -> auth
                // ═══ CÁC ĐIỂM CUỐI CÔNG KHAI (PUBLIC ENDPOINTS) ═══════════════════════════════════════
                // Các điểm cuối xác thực phải có thể truy cập mà không cần token
                // (nếu không người dùng sẽ không bao giờ có thể đăng nhập!)
                .requestMatchers("/api/v1/auth/**").permitAll()
                .requestMatchers("/api/auth/**").permitAll()     // backward compatibility

                // Duyệt Sản Phẩm & Danh Mục — chức năng cốt lõi của thương mại điện tử
                // Chỉ các yêu cầu GET là công khai; POST/PUT/DELETE yêu cầu xác thực quản trị viên (admin)
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/categories/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()

                // ═══ CÁC ĐIỂM CUỐI CHỈ DÀNH CHO QUẢN TRỊ VIÊN ══════════════════════════════════
                // Tất cả các điểm cuối /api/v1/admin/** đều yêu cầu quyền ROLE_ADMIN.
                // hasAuthority() so khớp CHUỖI CHÍNH XÁC được lưu trữ trong claim "role"
                // của JWT (ví dụ: "ROLE_ADMIN"). Điều này khác với
                // hasRole("ADMIN") vì nó sẽ tự động thêm tiền tố "ROLE_".
                .requestMatchers("/api/v1/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")

                // ═══ CÁC ĐIỂM CUỐI DÀNH CHO NGƯỜI DÙNG ĐÃ XÁC THỰC ══════════════════════════
                // Các thao tác giỏ hàng và đơn hàng yêu cầu người dùng phải đăng nhập,
                // nhưng bất kỳ vai trò nào (USER hoặc ADMIN) đều có thể truy cập chúng.
                .requestMatchers("/api/v1/cart/**").authenticated()
                .requestMatchers("/api/cart/**").authenticated()
                .requestMatchers("/api/v1/orders/**").authenticated()
                .requestMatchers("/api/orders/**").authenticated()
                .requestMatchers("/api/users/**").authenticated()

                // ═══ QUY TẮC DỰ PHÒNG (FALLBACK RULE) ═════════════════════════════════════════
                // Cho phép tất cả các yêu cầu khác. Điều này cố ý được nới lỏng để
                // hỗ trợ khả năng tương thích ngược với các điểm cuối chưa được di chuyển
                // sang tiền tố /api/v1/. Trong môi trường sản xuất, hãy cân nhắc thay đổi
                // thành .anyRequest().authenticated() để đạt bảo mật zero-trust (không tin cậy ai).
                .anyRequest().permitAll()
            )

            // ─── Đăng Ký Bộ Lọc JWT ────────────────────────────────────────
            // Chèn JwtAuthenticationFilter của chúng ta TRƯỚC
            // UsernamePasswordAuthenticationFilter mặc định. Điều này đảm bảo các token JWT
            // được xác thực trước khi Spring thử logic form-login mặc định của nó.
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ========================================================================================
    // 2. TRÌNH QUẢN LÝ XÁC THỰC (AUTHENTICATION MANAGER) — Kết nối Cơ sở Hạ tầng Xác thực của Spring
    // ========================================================================================

    /**
     * Xuất AuthenticationManager ra thành một Spring bean.
     *
     * TẠI SAO CHÚNG TA CẦN ĐIỀU NÀY:
     *   AuthenticationManager là giao diện trung tâm cho việc xác thực trong Spring Security.
     *   Nó ủy quyền cho các AuthenticationProvider (ví dụ: DaoAuthenticationProvider) để xác minh
     *   thông tin đăng nhập. Chúng ta xuất nó dưới dạng một bean để AuthService của chúng ta có thể
     *   tiêm nó vào và tự động xác thực người dùng trong quá trình đăng nhập.
     *
     * CÁCH THỨC HOẠT ĐỘNG:
     *   Spring Boot tự động cấu hình một AuthenticationManager với:
     *   - Một DaoAuthenticationProvider (nếu bean UserDetailsService tồn tại)
     *   - Bean PasswordEncoder (BCrypt) của chúng ta
     *   AuthenticationConfiguration.getAuthenticationManager() trả về trình quản lý đã được cấu hình sẵn này.
     *
     * TRONG TRƯỜNG HỢP CỦA CHÚNG TA:
     *   NutraWell hiện đang sử dụng cách tra cứu trực tiếp email/mật khẩu trong AuthServiceImpl thay vì
     *   UserDetailsService của Spring. Bean này được cung cấp nhằm mục đích:
     *   1. Di chuyển sang xác thực dựa trên UserDetailsService trong tương lai
     *   2. Tích hợp với các thành phần nhận thức AuthenticationManager của Spring Security
     *   3. Thử nghiệm với @WithMockUser và các tiện ích kiểm thử khác của Spring Security
     *
     * @param config Cấu hình AuthenticationConfiguration tự động được tạo
     * @return Đối tượng AuthenticationManager
     * @throws Exception nếu trình quản lý không thể được xây dựng
     */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {
        return config.getAuthenticationManager();
    }

    // ========================================================================================
    // 3. BỘ MÃ HÓA MẬT KHẨU (PASSWORD ENCODER) — Băm bằng thuật toán BCrypt để Lưu trữ Chứng chỉ
    // ========================================================================================

    /**
     * Định nghĩa bean PasswordEncoder được sử dụng trong toàn bộ ứng dụng.
     *
     * TẠI SAO SỬ DỤNG BCrypt:
     *   BCrypt là một hàm băm THÍCH ỨNG (ADAPTIVE) — hệ số công việc (work factor) của nó có thể tăng lên
     *   khi phần cứng trở nên nhanh hơn, duy trì khả năng chống lại các cuộc tấn công brute-force.
     *   - Độ mạnh mặc định: 10 vòng lặp (2^10 = 1,024 vòng)
     *   - Mỗi chuỗi băm (hash) bao gồm một chuỗi muối (salt) ngẫu nhiên (ngăn chặn các cuộc tấn công rainbow table)
     *   - Định dạng đầu ra: $2a$10$<22-char-salt><31-char-hash>
     *
     * BCrypt cố tình CHẬM (~100ms cho mỗi lượt băm với độ mạnh là 10). Đây là một TÍNH NĂNG,
     * không phải lỗi — nó làm cho các cuộc tấn công brute-force trở nên đắt đỏ về mặt tính toán.
     *
     * CÁCH SỬ DỤNG:
     *   - Đăng ký: passwordEncoder.encode(rawPassword) → được lưu trữ vào Cơ sở dữ liệu
     *   - Đăng nhập: passwordEncoder.matches(rawPassword, storedHash) → trả về true/false
     *
     * @return Một BCryptPasswordEncoder với độ mạnh mặc định (10 vòng lặp)
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // ========================================================================================
    // 4. CẤU HÌNH CORS — Các Quy Tắc Chia Sẻ Tài Nguyên Nguồn Gốc Chéo (Cross-Origin Resource Sharing)
    // ========================================================================================

    /**
     * Định nghĩa cấu hình CORS (Cross-Origin Resource Sharing).
     *
     * VẤN ĐỀ VỀ CORS:
     *   Các trình duyệt áp dụng Chính sách Nguồn Gốc Cùng Nhau (Same-Origin Policy): JavaScript chạy trên http://localhost:3000
     *   không thể thực hiện các yêu cầu HTTP tới http://localhost:8080 trừ khi máy chủ đích cho phép
     *   điều đó một cách tường minh thông qua các header CORS.
     *
     * CÁCH CORS HOẠT ĐỘNG:
     *   1. Trình duyệt gửi một yêu cầu PREFLIGHT (phương thức OPTIONS) kèm theo:
     *      - Origin: http://localhost:3000
     *      - Access-Control-Request-Method: POST
     *      - Access-Control-Request-Headers: Authorization, Content-Type
     *
     *   2. Máy chủ phản hồi với các header CORS:
     *      - Access-Control-Allow-Origin: http://localhost:3000
     *      - Access-Control-Allow-Methods: GET, POST, PUT, DELETE
     *      - Access-Control-Allow-Headers: *
     *      - Access-Control-Allow-Credentials: true
     *
     *   3. Nếu phản hồi preflight đạt yêu cầu, trình duyệt sẽ gửi yêu cầu thực sự.
     *
     * LƯU Ý CHO MÔI TRƯỜNG SẢN XUẤT:
     *   - Thay thế các origin localhost bằng (các) tên miền thực tế của bạn
     *   - Cân nhắc sử dụng biến môi trường (environment variables) cho các origin được phép
     *   - setAllowedHeaders(List.of("*")) khá dễ dãi — hãy hạn chế lại khi đưa lên sản xuất
     *   - setAllowCredentials(true) cho phép gửi kèm cookie/header xác thực qua các nguồn gốc khác nhau
     *
     * @return Đối tượng cấu hình CORS được áp dụng cho tất cả các điểm cuối
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // ─── Nguồn Gốc Được Phép (Allowed Origins) ────────────────────────────────────────────────
        // Liệt kê rõ ràng các nguồn gốc được phép. KHÔNG BAO GIỜ sử dụng "*" khi credentials=true.
        // Trong môi trường sản xuất, hãy thêm tên miền của bạn: "https://nutrawell.com"
        configuration.setAllowedOrigins(List.of(
                "http://localhost:3000",    // Next.js development server
                "http://localhost:80",      // Nginx reverse proxy (port 80)
                "http://localhost"          // Nginx reverse proxy (default port)
        ));

        // ─── Phương Thức HTTP Được Phép ───────────────────────────────────────────
        // Chỉ cho phép các phương thức mà API của chúng ta thực sự sử dụng.
        // Phương thức OPTIONS là bắt buộc cho các yêu cầu preflight của CORS.
        configuration.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"
        ));

        // ─── Header Được Phép ────────────────────────────────────────────────
        // "*" cho phép tất cả các header. Trong sản xuất, hãy giới hạn thành:
        // "Authorization", "Content-Type", "Accept", "X-Requested-With"
        configuration.setAllowedHeaders(List.of("*"));

        // ─── Cho Phép Gửi Chứng Chỉ (Credentials) ──────────────────────────────────────────────
        // Phải đặt là true để trình duyệt có thể đính kèm header Authorization
        // vào các yêu cầu chéo nguồn (cross-origin). Cũng bắt buộc nếu sử dụng cookie HttpOnly.
        configuration.setAllowCredentials(true);

        // ─── Header Được Phơi Bày (Exposed Headers) ────────────────────────────────────────────────
        // Những header mà JavaScript phía trình duyệt có thể truy cập được từ phản hồi.
        // Mặc định, trình duyệt chỉ phơi bày các header "đơn giản" (như Cache-Control,
        // Content-Language, Content-Type, Expires, Last-Modified, Pragma).
        // Chúng ta phơi bày header "Authorization" để frontend có thể đọc token từ các phản hồi.
        configuration.setExposedHeaders(List.of("Authorization"));

        // ─── Thời Gian Lưu Cache (Max Age) ────────────────────────────────────────────────────────
        // Lưu trữ bộ nhớ đệm (cache) cho các phản hồi preflight trong 1 giờ (3600 giây).
        // Điều này giúp giảm thiểu số lượng yêu cầu OPTIONS mà trình duyệt phải tạo ra.
        configuration.setMaxAge(3600L);

        // ─── Áp Dụng Cho Tất Cả Các Đường Dẫn ─────────────────────────────────────────────
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
