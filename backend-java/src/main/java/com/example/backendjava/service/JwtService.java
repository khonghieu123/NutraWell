package com.example.backendjava.service;

import com.example.backendjava.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

/**
 * ========================================================================================
 * JwtService — Dịch Vụ Tiện Ích JWT Cốt Lõi Cho Hệ Thống Thương Mại Điện Tử Doanh Nghiệp NutraWell
 * ========================================================================================
 *
 * MỤC ĐÍCH:
 *   Dịch vụ này đóng gói TOÀN BỘ các thao tác liên quan đến JWT (JSON Web Token), tuân thủ
 *   Nguyên Tắc Đơn Trách Nhiệm (Single Responsibility Principle). Đây là lớp DUY NHẤT trong
 *   hệ thống tương tác trực tiếp với thư viện JJWT (io.jsonwebtoken).
 *
 * TRÁCH NHIỆM:
 *   1. Khởi Tạo Token     — Tạo các JWT đã được ký, chứa các thông tin (claims) của người dùng (ID, email, vai trò).
 *   2. Trích Xuất Claim   — Phân giải token để trích xuất các claim riêng lẻ (subject, email, v.v.).
 *   3. Xác Thực Token     — Xác minh tính toàn vẹn của chữ ký token và trạng thái hết hạn.
 *
 * QUYẾT ĐỊNH THIẾT KẾ BẢO MẬT:
 *   - Sử dụng phương thức ký đối xứng HMAC-SHA256 (HS256). Đối với kiến trúc vi dịch vụ (microservice) nơi
 *     chỉ có backend tạo và xác thực token, các khóa đối xứng là đủ an toàn.
 *     Nếu các dịch vụ ngoại vi cần XÁC MINH token (nhưng không tạo chúng), cần chuyển sang
 *     sử dụng khóa bất đối xứng RSA (RS256).
 *   - Khóa ký (signing key) được tiêm từ application.yml thông qua @Value, đảm bảo nó được
 *     cấu hình bên ngoài và có thể được thay thế theo từng môi trường (dev/staging/prod).
 *   - Thời gian hết hạn của token có thể cấu hình được — mặc định là 24 giờ (86400000 ms).
 *
 * GHI CHÚ VỀ PHIÊN BẢN THƯ VIỆN JJWT (0.12.x):
 *   Thư viện JJWT đã trải qua một đợt cải tổ API lớn ở phiên bản 0.12.x:
 *   - Jwts.builder().claims(...) thay thế cho .setClaims() cũ
 *   - Jwts.parser().verifyWith(key) thay thế cho .setSigningKey() cũ
 *   - .parseSignedClaims() thay thế cho .parseClaimsJws() cũ
 *   Mã nguồn này sử dụng ĐỘC QUYỀN API HIỆN ĐẠI của phiên bản 0.12.x — không có các phương thức lỗi thời (deprecated).
 *
 * ========================================================================================
 */
@Slf4j
@Service
public class JwtService {

    /**
     * Chuỗi khóa bí mật, được đọc từ thuộc tính "jwt.secret" trong application.yml.
     * QUAN TRỌNG: Trong môi trường sản xuất (production), khóa này PHẢI:
     *   - Dài ít nhất 256 bit (hơn 32 ký tự) đối với HMAC-SHA256
     *   - Được lưu trữ trong một trình quản lý bí mật (AWS Secrets Manager, HashiCorp Vault, v.v.)
     *   - KHÔNG BAO GIỜ được commit vào hệ thống quản lý mã nguồn
     */
    @Value("${jwt.secret}")
    private String secret;

    /**
     * Thời gian hết hạn của token tính bằng mili giây, được đọc từ thuộc tính "jwt.expiration" trong application.yml.
     * Mặc định: 86400000 ms = 24 giờ.
     * Đối với các môi trường yêu cầu bảo mật cao, hãy xem xét các chu kỳ sống ngắn hơn (ví dụ: 15 phút)
     * kết hợp cùng với chiến lược refresh token.
     */
    @Value("${jwt.expiration}")
    private long expiration;

    // ========================================================================================
    // 1. TẠO TOKEN
    // ========================================================================================

    /**
     * Khởi tạo một JWT đã được ký cho thực thể Người Dùng (User) được cung cấp.
     *
     * CẤU TRÚC TOKEN (sau khi giải mã Base64):
     * {
     *   "sub": "42",                          // Subject = ID Người dùng (định danh duy nhất)
     *   "email": "user@nutrawell.com",        // Claim tùy chỉnh để truy cập nhanh
     *   "role": "ROLE_ADMIN",                 // Định dạng phân quyền của Spring Security
     *   "fullName": "John Doe",               // Tên hiển thị dành cho frontend
     *   "iat": 1714780800,                    // Thời điểm phát hành (Issued-at timestamp)
     *   "exp": 1714867200                     // Thời điểm hết hạn (Expiration timestamp)
     * }
     *
     * LÝ DO chúng ta nhúng role & email vào trong token:
     *   - Bộ lọc JWT có thể thiết lập SecurityContext MÀ KHÔNG CẦN truy vấn cơ sở dữ liệu.
     *   - Điều này mang ý nghĩa sống còn đối với một kiến trúc phi trạng thái (stateless architecture) — mỗi request là một thực thể hoàn toàn độc lập.
     *   - Sự đánh đổi: Nếu vai trò của một người dùng thay đổi, token cũ vẫn sẽ mang vai trò cũ
     *     cho đến khi nó hết hạn. Đối với NutraWell, cửa sổ thời gian 24 giờ của token là mức độ rủi ro có thể chấp nhận được.
     *
     * @param user Thực thể Người dùng đã được xác thực
     * @return Một chuỗi JWT chuẩn URL, nhỏ gọn (header.payload.signature)
     */
    public String generateToken(User user) {
        // Các claim tùy chỉnh (Custom claims) mang dữ liệu đặc tả của ứng dụng vào trong payload JWT
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", user.getEmail());
        claims.put("role", user.getRole());
        claims.put("fullName", user.getFullName());

        return Jwts.builder()
                // Thiết lập các claim tùy chỉnh ĐẦU TIÊN — .claims() sẽ thay thế bất kỳ map claim nào hiện có
                .claims(claims)
                // Subject là định danh chính của đối tượng — chúng ta sử dụng User.id để đảm bảo tính duy nhất
                // (email có thể thay đổi; ID là bất biến)
                .subject(String.valueOf(user.getId()))
                // Thời điểm phát hành — hữu ích để kiểm tra độ mới của token
                .issuedAt(new Date())
                // Hết hạn = thời điểm hiện tại + khoảng thời gian được cấu hình (mặc định 24h)
                .expiration(new Date(System.currentTimeMillis() + expiration))
                // Ký bằng khóa HMAC-SHA của chúng ta — JJWT tự động phát hiện HS256 từ kích thước khóa
                .signWith(getSigningKey())
                // Chuyển đổi (Serialize) thành định dạng nhỏ gọn "xxxxx.yyyyy.zzzzz"
                .compact();
    }

    // ========================================================================================
    // 2. TRÍCH XUẤT CLAIM
    // ========================================================================================

    /**
     * Trích xuất ID Người Dùng từ claim "sub" (subject) của token.
     * Subject luôn là khóa chính (primary key) trong cơ sở dữ liệu của Người dùng, được lưu dưới dạng Chuỗi (String) trong JWT
     * nhưng được phân giải lại thành Long cho các truy vấn JPA.
     *
     * @param token Chuỗi JWT (không chứa tiền tố "Bearer ")
     * @return ID cơ sở dữ liệu của người dùng
     */
    public Long extractUserId(String token) {
        Claims claims = extractAllClaims(token);
        return Long.parseLong(claims.getSubject());
    }

    /**
     * Trích xuất tên người dùng (subject) từ token.
     * Trong NutraWell, subject là ID Người dùng dưới dạng Chuỗi (String).
     * Phương thức này rất hữu ích cho quá trình tích hợp với UserDetails của Spring Security.
     *
     * @param token Chuỗi JWT
     * @return Claim subject (ID Người Dùng dưới dạng String)
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Trích xuất vai trò của người dùng từ claim "role" tùy chỉnh.
     * Trả về chuỗi phân quyền theo định dạng Spring Security (ví dụ: "ROLE_ADMIN", "ROLE_USER").
     *
     * @param token Chuỗi JWT
     * @return Chuỗi vai trò, hoặc null nếu không tồn tại
     */
    public String extractRole(String token) {
        Claims claims = extractAllClaims(token);
        return claims.get("role", String.class);
    }

    /**
     * Trích xuất email của người dùng từ claim "email" tùy chỉnh.
     *
     * @param token Chuỗi JWT
     * @return Địa chỉ email
     */
    public String extractEmail(String token) {
        Claims claims = extractAllClaims(token);
        return claims.get("email", String.class);
    }

    /**
     * Trích xuất ngày hết hạn của token.
     *
     * @param token Chuỗi JWT
     * @return Đối tượng Date đại diện cho thời điểm hết hạn
     */
    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    /**
     * Trình trích xuất claim tổng quát sử dụng một hàm giải quyết (Function resolver).
     * Mẫu thiết kế này giúp tránh lặp lại mã nguồn — mỗi trình trích xuất cụ thể sẽ ủy quyền cho phương thức này.
     *
     * VÍ DỤ CÁCH SỬ DỤNG:
     *   String subject = extractClaim(token, Claims::getSubject);
     *   Date expiration = extractClaim(token, Claims::getExpiration);
     *
     * @param token          Chuỗi JWT
     * @param claimsResolver Hàm trích xuất claim mong muốn từ đối tượng Claims
     * @param <T>            Kiểu trả về của claim
     * @return Giá trị claim đã được giải quyết
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    // ========================================================================================
    // 3. XÁC THỰC TOKEN
    // ========================================================================================

    /**
     * Xác thực tính toàn vẹn và độ mới của một token JWT.
     *
     * CÁC BƯỚC XÁC THỰC:
     *   1. Xác Minh Chữ Ký — JJWT tự động xác minh chữ ký HMAC
     *      trong quá trình phân giải. Nếu có ai đó can thiệp vào payload, chữ ký sẽ
     *      không khớp và phương thức parseSignedClaims() sẽ ném ra ngoại lệ SignatureException.
     *   2. Kiểm Tra Hết Hạn — Chúng ta kiểm tra một cách rõ ràng để đảm bảo token chưa hết hạn.
     *
     * LÝ DO bắt ngoại lệ Exception tổng quát:
     *   JJWT có thể ném ra một số loại ngoại lệ (ExpiredJwtException, MalformedJwtException,
     *   UnsupportedJwtException, IllegalArgumentException, SignatureException). Thay vì
     *   bắt từng loại một cách riêng lẻ trong phương thức boolean này, chúng ta coi BẤT KỲ lỗi phân giải nào
     *   như là "token không hợp lệ". Ngoại lệ cụ thể sẽ được ghi log để gỡ lỗi.
     *
     * @param token Chuỗi JWT cần xác thực
     * @return true nếu token hợp lệ và chưa hết hạn; false trong trường hợp ngược lại
     */
    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractAllClaims(token);
            boolean isNotExpired = !claims.getExpiration().before(new Date());
            if (!isNotExpired) {
                log.debug("JWT token has expired for subject: {}", claims.getSubject());
            }
            return isNotExpired;
        } catch (ExpiredJwtException e) {
            log.debug("JWT token expired: {}", e.getMessage());
            return false;
        } catch (SignatureException e) {
            log.warn("JWT signature verification failed — possible token tampering: {}", e.getMessage());
            return false;
        } catch (JwtException e) {
            log.warn("JWT token parsing failed: {}", e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Unexpected error during JWT validation: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Phương thức xác thực nạp chồng (overloaded) đồng thời xác minh xem token có thuộc về một người dùng cụ thể hay không.
     * Điều này cung cấp thêm một lớp bảo mật bằng cách đảm bảo subject của token khớp với
     * UserDetails đang được xác thực.
     *
     * @param token       Chuỗi JWT cần xác thực
     * @param userDetails Đối tượng UserDetails để so khớp
     * @return true nếu token hợp lệ VÀ thuộc về người dùng đã cho
     */
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && isTokenValid(token);
    }

    // ========================================================================================
    // 4. CÁC HÀM TRỢ GIÚP NỘI BỘ
    // ========================================================================================

    /**
     * Phân giải JWT và trích xuất TẤT CẢ các claim từ payload.
     *
     * LUỒNG API CỦA JJWT 0.12.x:
     *   1. Jwts.parser()           — Tạo một JwtParserBuilder mới
     *   2. .verifyWith(key)        — Thiết lập khóa ký để xác minh chữ ký
     *   3. .build()                — Xây dựng một đối tượng JwtParser bất biến
     *   4. .parseSignedClaims(jwt) — Phân giải token VÀ xác minh chữ ký
     *   5. .getPayload()           — Trả về đối tượng Claims (payload)
     *
     * Nếu chữ ký không khớp, bước 4 sẽ ném ra ngoại lệ SignatureException.
     * Nếu token bị sai định dạng, bước 4 sẽ ném ra ngoại lệ MalformedJwtException.
     * Nếu token đã hết hạn, bước 4 sẽ ném ra ngoại lệ ExpiredJwtException.
     *
     * @param token Chuỗi JWT
     * @return Đối tượng Claims chứa toàn bộ dữ liệu payload
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Xuất ra khóa ký HMAC-SHA từ chuỗi bí mật được cấu hình.
     *
     * TẠI SAO SỬ DỤNG Keys.hmacShaKeyFor():
     *   - Chuyển đổi một mảng byte thành một đối tượng SecretKey chuẩn
     *   - Tự động chọn thuật toán HMAC chính xác (HS256/HS384/HS512)
     *     dựa trên chiều dài của khóa
     *   - Đối với khóa bí mật dài 70 ký tự của chúng ta, hàm này tạo ra một khóa HS256 (256+ bit)
     *
     * QUAN TRỌNG: Khóa bí mật phải dài ít nhất 32 byte (256 bit) cho thuật toán HS256.
     * Các khóa ngắn hơn sẽ gây ra ngoại lệ WeakKeyException khi chạy (runtime).
     *
     * @return Khóa SecretKey dùng để ký và xác minh bằng thuật toán HMAC-SHA
     */
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
}
