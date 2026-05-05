package com.example.backendjava.config;

import com.example.backendjava.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * ========================================================================================
 * JwtAuthenticationFilter — Cổng Xác Thực JWT Không Trạng Thái cho NutraWell
 * ========================================================================================
 *
 * MỤC ĐÍCH:
 *   Filter này là tuyến phòng thủ ĐẦU TIÊN trong chuỗi bảo mật. Nó chặn MỌI
 *   yêu cầu HTTP gửi đến, kiểm tra token JWT Bearer hợp lệ, và thiết lập ngữ cảnh
 *   xác thực Spring Security nếu token đó hợp lệ.
 *
 * VỊ TRÍ TRONG CHUỖI FILTER:
 *   Filter này được đăng ký TRƯỚC UsernamePasswordAuthenticationFilter của Spring trong
 *   SecurityConfig. Điều này có nghĩa là:
 *     Yêu cầu HTTP → CorsFilter → JwtAuthenticationFilter → UsernamePasswordAuthFilter → Controller
 *
 *   Nếu filter của chúng ta thiết lập một đối tượng Authentication hợp lệ vào SecurityContext,
 *   filter mặc định của Spring sẽ bỏ qua (nó kiểm tra "đã được xác thực chưa?" trước).
 *
 * TẠI SAO LẠI DÙNG OncePerRequestFilter?
 *   Các filter tiêu chuẩn của Jakarta Servlet có thể thực thi nhiều lần cho mỗi request (ví dụ:
 *   khi xảy ra chuyển tiếp nội bộ hoặc bao gồm). OncePerRequestFilter đảm bảo logic xác thực JWT
 *   của chúng ta chỉ chạy CHÍNH XÁC MỘT LẦN cho mỗi request, ngăn chặn việc xử lý trùng lặp
 *   và các vấn đề bảo mật tiềm ẩn từ việc tái xác thực.
 *
 * CÁC QUYẾT ĐỊNH THIẾT KẾ:
 *   1. KHÔNG TRA CỨU CƠ SỞ DỮ LIỆU — Chúng ta trích xuất thông tin người dùng (ID, role) trực tiếp từ các claim của JWT.
 *      Đây là lợi ích hiệu suất chính của xác thực dựa trên JWT: không truy vấn DB cho mỗi request.
 *      Đánh đổi: Nếu người dùng bị vô hiệu hóa, họ vẫn có thể sử dụng token của mình cho đến khi hết hạn.
 *      Giảm thiểu rủi ro: Sử dụng token có thời gian sống ngắn + danh sách đen token để thu hồi ngay lập tức.
 *
 *   2. FAIL-OPEN cho các request chưa xác thực — Nếu không có token, filter chỉ đơn giản
 *      chuyển request tiếp tục đi mà KHÔNG thiết lập xác thực. Các quy tắc phân quyền của SecurityFilterChain
 *      sau đó sẽ quyết định cho phép hay từ chối truy cập.
 *
 *   3. FAIL-CLOSED cho các token không hợp lệ — Nếu CÓ token nhưng không hợp lệ (hết hạn,
 *      bị can thiệp, sai định dạng), chúng ta sẽ xóa SecurityContext để đảm bảo không có trạng thái xác thực
 *      một phần nào bị rò rỉ qua.
 *
 * ========================================================================================
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    /**
     * Phương thức filter cốt lõi — thực thi một lần cho mỗi request HTTP.
     *
     * LUỒNG HOẠT ĐỘNG:
     *   1. Trích xuất header "Authorization"
     *   2. Kiểm tra xem nó có bắt đầu bằng "Bearer " không (chuẩn OAuth 2.0 Bearer Token, RFC 6750)
     *   3. Bỏ tiền tố "Bearer " để lấy JWT gốc
     *   4. Xác thực token (chữ ký + thời gian hết hạn)
     *   5. Nếu hợp lệ: Tạo một đối tượng Authentication và đặt nó vào SecurityContext
     *   6. Nếu không hợp lệ: Xóa SecurityContext (fail-closed)
     *   7. Luôn gọi filterChain.doFilter() để tiếp tục chuỗi filter
     *
     * QUAN TRỌNG: Chúng ta kiểm tra SecurityContextHolder.getContext().getAuthentication() == null
     * trước khi thiết lập xác thực. Việc này ngăn chặn việc ghi đè lên xác thực
     * đã được thiết lập bởi một cơ chế khác (ví dụ: các bài kiểm tra tích hợp, các filter khác).
     */
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        // ─── Bước 1: Trích xuất header Authorization ───────────────────────
        // RFC 6750 quy định chuẩn Bearer token: "Authorization: Bearer <token>"
        final String authHeader = request.getHeader("Authorization");

        // ─── Bước 2: Thoát nhanh nếu không có Bearer token ───────────────
        // Đây KHÔNG phải là lỗi — nhiều endpoint là công khai (ví dụ: danh sách sản phẩm).
        // Chúng ta chỉ đơn giản là chuyển request tiếp tục đi mà không cần thiết lập xác thực.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // ─── Bước 3: Trích xuất JWT gốc (tất cả những gì sau "Bearer ") ───────
        final String jwt = authHeader.substring(7);

        try {
            // ─── Bước 4: Xác thực token ─────────────────────────────────
            if (jwtService.isTokenValid(jwt)) {

                // ─── Bước 5: Trích xuất các claim từ token đã xác thực ────────
                final Long userId = jwtService.extractUserId(jwt);
                final String role = jwtService.extractRole(jwt);
                final String email = jwtService.extractEmail(jwt);

                // Chỉ thiết lập xác thực nếu không có cơ chế nào khác đã thực hiện điều đó.
                // Điều kiện bảo vệ này ngăn ngừa việc ghi đè xác thực từ các bài kiểm tra tích hợp
                // hoặc các bộ filter bảo mật khác trong chuỗi.
                if (SecurityContextHolder.getContext().getAuthentication() == null) {

                    // ─── Bước 6: Xây dựng đối tượng Spring Security Authentication ─
                    // UsernamePasswordAuthenticationToken có HAI constructor:
                    //   - 2 tham số (principal, credentials)      → isAuthenticated() = false
                    //   - 3 tham số (principal, credentials, authorities) → isAuthenticated() = true
                    // Chúng ta sử dụng constructor 3 tham số vì chúng ta ĐÃ xác thực token.
                    // "principal" được đặt thành userId (Long) để truy cập ở các lớp dưới.
                    // "credentials" là null — chúng ta không cần mật khẩu sau khi xác thực JWT.
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userId,                          // principal — truy cập được thông qua Authentication.getPrincipal()
                                    null,                            // credentials — không cần thiết cho xác thực JWT
                                    List.of(new SimpleGrantedAuthority(
                                            role != null ? role : "ROLE_USER"  // mặc định là ROLE_USER nếu thiếu claim về role
                                    ))
                            );

                    // Gắn các chi tiết cụ thể của request (địa chỉ IP, session ID, v.v.)
                    // vào đối tượng Authentication. Những chi tiết này có thể hữu ích cho việc kiểm toán.
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );

                    // ─── Bước 7: Lưu trữ xác thực vào SecurityContext ─────
                    // Đây LÀ dòng quan trọng nhất — nó cho Spring Security biết:
                    // "Request này đã được xác thực dưới danh tính userId với role là ROLE_XXX"
                    // Tất cả các kiểm tra @PreAuthorize, hasRole(), v.v. sau này sẽ
                    // tham chiếu đến SecurityContext này.
                    SecurityContextHolder.getContext().setAuthentication(authToken);

                    log.debug("JWT authentication successful — userId: {}, role: {}, email: {}",
                            userId, role, email);
                }
            } else {
                // Token có tồn tại nhưng không hợp lệ (hết hạn, sai chữ ký, v.v.)
                log.debug("JWT validation failed for request to: {}", request.getRequestURI());
            }
        } catch (Exception e) {
            // ─── FAIL-CLOSED: Xóa mọi trạng thái xác thực chưa hoàn chỉnh ────────
            // Nếu có bất kỳ ngoại lệ nào xảy ra trong quá trình xử lý token, chúng ta phải đảm bảo
            // SecurityContext hoàn toàn trống. Điều này ngăn chặn kịch bản mà
            // một token được parse một nửa lại để lại trạng thái xác thực dư thừa.
            SecurityContextHolder.clearContext();
            log.warn("JWT processing error for request to {}: {}", request.getRequestURI(), e.getMessage());
        }

        // ─── Bước 8: Tiếp tục chuỗi filter ──────────────────────────────
        // LUÔN LUÔN gọi doFilter() — ngay cả khi xác thực không thành công.
        // Lớp phân quyền (các quy tắc trong SecurityFilterChain) sẽ xử lý
        // việc từ chối quyền truy cập vào các endpoint được bảo vệ đối với các request chưa xác thực.
        filterChain.doFilter(request, response);
    }

    /**
     * Tối ưu hóa: Bỏ qua hoàn toàn việc xử lý JWT đối với các endpoint công khai đã biết.
     *
     * TẠI SAO ĐIỀU NÀY QUAN TRỌNG:
     *   Mặc dù filter xử lý việc thiếu token một cách gọn gàng, nhưng việc parse header
     *   Authorization và thực hiện các thao tác xử lý chuỗi cho mọi request tới /api/v1/auth/** là
     *   lãng phí. Phương thức này sẽ ngắt sớm filter đối với các đường dẫn KHÔNG BAO GIỜ cần
     *   xác thực JWT.
     *
     * LƯU Ý: Các đường dẫn ở đây phải được giữ đồng bộ với các quy tắc permitAll() trong SecurityConfig.
     * Nếu chúng khác nhau, bạn có thể nhận các lỗi 401 không mong muốn hoặc việc xử lý filter không cần thiết.
     *
     * @param request Request HTTP gửi đến
     * @return true nếu filter này KHÔNG nên xử lý request
     */
    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/api/v1/auth/login")
                || path.startsWith("/api/v1/auth/register")
                || path.startsWith("/api/auth/login")
                || path.startsWith("/api/auth/register");
    }
}
