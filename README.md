## Enterprise E-commerce System with AI

Dự án phát triển hệ thống thương mại điện tử chuyên biệt cho Thực phẩm chức năng, ứng dụng kiến trúc Microservices và tích hợp trí tuệ nhân tạo (AI) để tối ưu hóa trải nghiệm người dùng và quản trị hệ thống.

## 🛠 1. Công nghệ sử dụng (Tech Stack)

Hệ thống được xây dựng trên mô hình Cloud-Native với các công nghệ hiện đại nhất năm 2026:

| Thành phần | Công nghệ | Vai trò |
|------------|-----------|---------|
| Frontend | Next.js 15+ (React) | Giao diện phía khách hàng và Admin, tối ưu SEO và Server-side Rendering (SSR). |
| Backend | Java Spring Boot 3.x | Xử lý logic nghiệp vụ, quản lý đơn hàng, thanh toán và bảo mật. |
| AI Service | FastAPI (Python) | Xử lý ngôn ngữ tự nhiên, tính toán Vector Embedding và kết nối Gemini API. |
| Gateway | NGINX | Reverse Proxy, điều phối traffic, quản lý SSL và bảo mật cổng vào. |
| Database | PostgreSQL | Cơ sở dữ liệu quan hệ chính, sử dụng PGVector để lưu trữ dữ liệu AI. |
| Caching | Redis | Lưu trữ Session, giỏ hàng tạm thời và tối ưu tốc độ phản hồi. |
| DevOps | Docker & Compose | Đóng gói ứng dụng thành các Container độc lập, dễ dàng triển khai. |

## 🚀 2. Chức năng hệ thống

### A. Dành cho khách hàng (Customer)

- **Tìm kiếm lai (Hybrid Search):** Kết hợp tìm kiếm theo từ khóa (Lexical) và tìm kiếm theo ý nghĩa (Semantic).
- **Lọc sản phẩm thông minh:** Lọc theo danh mục (Bổ não, tăng cơ...), thương hiệu, và đối tượng sử dụng.
- **Hệ thống giỏ hàng:** Xử lý thời gian thực, đồng bộ hóa qua Redis.
- **Thanh toán trực tuyến:** Tích hợp cổng thanh toán (VNPAY/Momo/Stripe Sandbox).
- **Quản lý lịch sử:** Theo dõi trạng thái đơn hàng và lịch sử tư vấn của AI.

### B. Dành cho quản trị viên (Admin)

- **Quản lý kho thông minh:** Quản lý sản phẩm theo lô hàng và ngày hết hạn (Expiry Date).
- **Tách biệt cổng đăng nhập:** Hệ thống Admin chạy trên luồng riêng, đảm bảo khả năng quản trị ngay cả khi hệ thống người dùng bị quá tải.
- **Cấu hình Marketing:** Quản lý Banner quảng cáo, chương trình Flash Sale.

## 🤖 3. Chức năng AI (AI-Powered Features)

Dự án này vượt trội nhờ việc ứng dụng AI vào sâu trong quy trình vận hành:

### 🌟 AI Chatbot Consultant (RAG - Retrieval-Augmented Generation)

- **Cơ chế:** AI không trả lời dựa trên kiến thức chung mà dựa trên danh mục sản phẩm thực tế của Shop.
- **Tính năng:** Khách hàng nhập triệu chứng (vd: "Tôi bị mỏi mắt, hay làm việc đêm"), AI sẽ tự động tra cứu trong Database và gợi ý sản phẩm phù hợp nhất (vd: Dầu cá, Vitamin A).

### 🌟 AI Admin Assistant (Dự báo & Quản lý)

- **Dự báo tồn kho:** AI phân tích tốc độ bán hàng và cảnh báo: "Lô hàng Vitamin C sẽ hết hạn sau 2 tháng, đề xuất chạy Flash Sale 20% để đẩy hàng".
- **Tóm tắt báo cáo:** Admin không cần đọc bảng số liệu phức tạp, AI sẽ viết báo cáo: "Hôm nay doanh thu tăng 15%, sản phẩm bổ não đang được quan tâm nhiều nhất".

## 🛡 4. Bảo mật và Hiệu năng

- **Xác thực & Phân quyền:** Sử dụng Spring Security & JWT. Token được lưu trữ bảo mật để chống tấn công XSS.
- **Cô lập tài nguyên (Isolation):** Admin Service và User Service chạy trên các Container riêng biệt. Nếu User Service sập do DDoS, Admin vẫn có thể truy cập để xử lý.
- **Cấu hình NGINX:** Chặn các truy cập trái phép vào các cổng API nội bộ, chỉ mở cổng 80/443 ra bên ngoài.
- **Database Optimization:** Sử dụng GIN Index cho tìm kiếm văn bản và HNSW Index cho tìm kiếm Vector (PGVector).

## 📝 5. Lưu ý quan trọng cho nhà phát triển

- **Môi trường:** Tất cả các biến môi trường nhạy cảm (API Key, DB Password) phải được lưu tại file `.env`, tuyệt đối không push lên GitHub.
- **Đóng gói:** Luôn kiểm tra file Dockerfile của từng service trước khi chạy `docker-compose up`.
- **Hạn sử dụng TPCN:** Đây là đặc thù ngành hàng, logic nghiệp vụ của Java phải luôn kiểm tra `expiry_date` trước khi hiển thị sản phẩm cho khách.
- **AI Latency:** Sử dụng kỹ thuật Debounce ở Frontend khi gọi AI gợi ý để tránh làm quá tải API Gemini.
