# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN
## ĐỀ TÀI: HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ DƯỢC PHẨM VÀ THỰC PHẨM CHỨC NĂNG TÍCH HỢP TRÍ TUỆ NHÂN TẠO (NUTRAWELL)

---

### CHƯƠNG 3: THIẾT KẾ CHI TIẾT CƠ SỞ DỮ LIỆU, CHỨC NĂNG VÀ ĐÁNH GIÁ HỆ THỐNG

#### 3.1 Phân tích thiết kế Cơ sở dữ liệu (CSDL)

##### 3.1.1 Lựa chọn hệ quản trị CSDL
Để lưu trữ và quản lý nguồn dữ liệu đặc thù của hệ thống TMĐT dược phẩm, NutraWell đã kết hợp hai giải pháp cơ sở dữ liệu bổ trợ cho nhau: **PostgreSQL** (Cơ sở dữ liệu quan hệ chính) và **Redis** (Cơ sở dữ liệu lưu dữ liệu đệm trên RAM).

```
                 ┌───────────────────────────────────────┐
                 │          Hệ thống NutraWell           │
                 └──────────────────┬────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
      ┌───────────────────────┐           ┌───────────────────────┐
      │  PostgreSQL (Primary) │           │     Redis (Cache)     │
      └───────────┬───────────┘           └───────────┬───────────┘
                  │                                   │
     - Dữ liệu giao dịch (ACID)          - Session & Auth Caching
     - Cấu trúc lô & Hạn dùng            - Giỏ hàng tạm thời (RAM)
     - Dữ liệu bán cấu trúc (JSONB)      - Giảm tải truy cập DB
     - AI Vector Embeddings (PGVector)
```

Lý do lựa chọn chi tiết bao gồm:
1.  **PostgreSQL (Hệ quản trị CSDL quan hệ đối tượng mã nguồn mở):**
    *   *Tính toàn vẹn giao dịch (ACID):* Các nghiệp vụ trừ kho hàng theo lô, ghi nhận đơn hàng và xử lý thanh toán đòi hỏi tính chính xác tuyệt đối. PostgreSQL đảm bảo không xảy ra hiện tượng mất mát dữ liệu hoặc sai lệch số tồn kho khi có hàng ngàn lượt mua đồng thời.
    *   *Hỗ trợ kiểu dữ liệu JSONB:* Cho phép lưu trữ linh hoạt các trường dữ liệu động như mục tiêu sức khỏe (`health_goals` dạng danh sách chất cần bổ sung) và kế hoạch khuyến nghị AI (`ai_recommendation_json`) dưới dạng bán cấu trúc mà vẫn đảm bảo hiệu năng truy vấn và lập chỉ mục tối ưu.
    *   *Khả năng tích hợp PGVector cho AI:* PostgreSQL cung cấp extension **PGVector** hỗ trợ tính toán khoảng cách vector (Cosine, L2 distance) của các chuỗi embedding sản phẩm, đáp ứng nhu cầu phát triển tính năng Tìm kiếm lai (Hybrid Search) trong tương lai.
2.  **Redis (In-memory Key-Value Database):**
    *   *Tốc độ phản hồi cực cao:* Lưu trữ giỏ hàng tạm thời của khách hàng dưới dạng cache lưu trên RAM, giảm thiểu các truy vấn ghi (Write) trực tiếp xuống ổ cứng HDD/SSD của PostgreSQL, giúp tăng trải nghiệm khách hàng và giảm độ trễ giỏ hàng xuống dưới 5ms.

---

##### 3.1.2 Mô tả cấu trúc các thực thể (Entities) chính
Dưới đây là đặc tả chi tiết cấu trúc các bảng vật lý được thiết lập trong PostgreSQL tương ứng với các lớp Entity trong mã nguồn Java Spring Boot của dự án NutraWell:

###### 1. Thực thể `User` (Bảng `users`)
*   **Vai trò:** Quản lý thông tin tài khoản đăng nhập, họ tên và phân quyền người dùng.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng (GenerationType.IDENTITY) | Khóa chính duy nhất |
| `username` | VARCHAR(50) | | UNIQUE, NOT NULL | Tên đăng nhập (sử dụng Email) |
| `password` | VARCHAR(255) | | NOT NULL | Mật khẩu đã mã hóa BCrypt |
| `full_name` | VARCHAR(100) | | | Họ và tên khách hàng |
| `email` | VARCHAR(100) | | UNIQUE, NOT NULL | Địa chỉ thư điện tử nhận hóa đơn |
| `phone` | VARCHAR(20) | | | Số điện thoại liên lạc |
| `role` | VARCHAR(20) | | DEFAULT 'ROLE_USER' | Quyền truy cập (`ROLE_USER`, `ROLE_ADMIN`) |
| `status` | VARCHAR(20) | | DEFAULT 'ACTIVE' | Trạng thái hoạt động (`ACTIVE`, `INACTIVE`) |
| `avatar_url` | VARCHAR(500) | | | Đường dẫn ảnh đại diện |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày giờ đăng ký tài khoản |
| `updated_at` | TIMESTAMP | | | Ngày giờ cập nhật tài khoản |
| `deleted_at` | TIMESTAMP | | | Ngày giờ xóa mềm tài khoản |

###### 2. Thực thể `Product` (Bảng `products`)
*   **Vai trò:** Quản lý thông tin hiển thị, giá bán và đánh giá y khoa của các loại thực phẩm chức năng.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính sản phẩm |
| `category_id` | BIGINT | FK | Khóa ngoại | Liên kết danh mục sản phẩm |
| `name` | VARCHAR(255) | | NOT NULL | Tên thương mại của sản phẩm |
| `slug` | VARCHAR(255) | | UNIQUE, NOT NULL | Đường dẫn SEO thân thiện |
| `price` | DECIMAL(12,2) | | NOT NULL | Giá bán hiện tại của sản phẩm |
| `original_price`| DECIMAL(12,2)| | | Giá gốc khi chưa khuyến mại |
| `thumbnail_url` | VARCHAR(500) | | | Đường dẫn ảnh minh họa chính |
| `description` | TEXT | | | Bài mô tả chi tiết sản phẩm |
| `usage_instruction`| TEXT | | | Hướng dẫn sử dụng y tế |
| `ai_score` | DOUBLE | | DEFAULT 0.0 | Điểm chất lượng do AI đánh giá |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày đăng ký sản phẩm |
| `deleted_at` | TIMESTAMP | | | Ngày xóa mềm sản phẩm |

###### 3. Thực thể `ProductLot` (Bảng `product_lots`)
*   **Vai trò:** Quản lý số lượng hàng tồn kho chia theo lô sản xuất cụ thể, gắn liền với ngày sản xuất và hạn dùng y tế.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính lô hàng |
| `product_id` | BIGINT | FK | Khóa ngoại (`products.id`) | Mã sản phẩm thuộc lô hàng |
| `warehouse_id` | BIGINT | | | Mã nhà kho lưu kho |
| `lot_number` | VARCHAR(100) | | NOT NULL | Số lô sản xuất thương mại |
| `manufacture_date`| DATE | | | Ngày sản xuất |
| `expiry_date` | DATE | | NOT NULL | Ngày hết hạn sử dụng của lô |
| `current_quantity`| INTEGER | | DEFAULT 0, >= 0 | Số lượng tồn kho hiện tại của lô |
| `ai_expiry_risk` | VARCHAR(20) | | | Mức rủi ro hết hạn (`critical`, `high`, `medium`, `low`) |

###### 4. Thực thể `Order` (Bảng `orders`)
*   **Vai trò:** Quản lý thông tin tổng quan của các giao dịch mua sắm của khách hàng.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính đơn hàng |
| `order_code` | VARCHAR(50) | | UNIQUE, NOT NULL | Mã hóa đơn duy nhất |
| `user_id` | BIGINT | FK | Khóa ngoại (`users.id`) | Mã tài khoản mua hàng |
| `total_amount` | DECIMAL(12,2)| | NOT NULL | Tổng số tiền cần thanh toán |
| `status` | VARCHAR(20) | | DEFAULT 'PENDING' | Trạng thái (`PENDING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |
| `shipping_address`| VARCHAR(255)| | NOT NULL | Địa chỉ giao nhận hàng |
| `phone` | VARCHAR(20) | | NOT NULL | Số điện thoại nhận hàng |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày giờ đặt đơn hàng |

###### 5. Thực thể `OrderItem` (Bảng `order_items`)
*   **Vai trò:** Lưu trữ thông tin chi tiết từng sản phẩm và mức giá giao dịch trong một đơn hàng cụ thể.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính chi tiết đơn |
| `order_id` | BIGINT | FK | Khóa ngoại (`orders.id`), CASCADE | Mã đơn hàng cha |
| `product_id` | BIGINT | FK | Khóa ngoại (`products.id`) | Mã sản phẩm mua |
| `quantity` | INTEGER | | NOT NULL, > 0 | Số lượng sản phẩm đặt mua |
| `price` | DECIMAL(12,2)| | NOT NULL | Đơn giá tại thời điểm giao dịch |

###### 6. Thực thể `Campaign` (Bảng `campaigns`)
*   **Vai trò:** Quản lý các chương trình Flash Sale, đẩy hàng tồn kho cận hạn theo đề xuất của AI.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính chiến dịch |
| `title` | VARCHAR(255) | | NOT NULL | Tiêu đề chương trình khuyến mại |
| `description` | TEXT | | | Nội dung chi tiết chương trình |
| `product_name` | VARCHAR(255) | | | Tên sản phẩm được áp dụng ưu đãi |
| `product_id` | BIGINT | FK | Khóa ngoại (`products.id`) | Mã sản phẩm được áp dụng ưu đãi |
| `original_price`| DECIMAL(12,2)| | | Giá bán gốc ban đầu |
| `sale_price` | DECIMAL(12,2)| | | Giá sau khi áp dụng chiết khấu |
| `discount` | INTEGER | | Mức từ 0 - 100 | Tỷ lệ giảm giá (%) |
| `start_date` | TIMESTAMP | | | Ngày giờ bắt đầu chiến dịch |
| `end_date` | TIMESTAMP | | | Ngày giờ kết thúc chiến dịch |
| `status` | VARCHAR(20) | | DEFAULT 'SCHEDULED' | Trạng thái (`ACTIVE`, `SCHEDULED`, `ENDED`) |
| `impressions` | BIGINT | | DEFAULT 0 | Lượt hiển thị banner quảng cáo |
| `conversions` | BIGINT | | DEFAULT 0 | Lượt mua hàng thành công từ banner |
| `expiry_reason` | BOOLEAN | | DEFAULT FALSE | Xác định nếu đây là chiến dịch đẩy hàng cận hạn |
| `banner_color` | VARCHAR(100) | | | Màu sắc CSS hiển thị trên giao diện |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày tạo chiến dịch tiếp thị |

###### 7. Thực thể `HealthProfile` (Bảng `health_profiles`)
*   **Vai trò:** Lưu trữ dữ liệu sinh trắc học và lịch sử thể trạng của khách hàng phục vụ cho tư vấn y khoa cá nhân hóa.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính hồ sơ |
| `user_id` | BIGINT | FK | Khóa ngoại (`users.id`), UNIQUE | Liên kết duy nhất 1-1 với tài khoản người dùng |
| `age` | INTEGER | | NOT NULL | Tuổi của người dùng |
| `weight` | DOUBLE | | NOT NULL | Cân nặng hiện tại (kg) |
| `height` | DOUBLE | | NOT NULL | Chiều cao hiện tại (cm) |
| `gender` | VARCHAR(20) | | | Giới tính người dùng |
| `activity_level` | VARCHAR(50) | | | Mức độ hoạt động (`LOW`, `MODERATE`, `HIGH`) |
| `health_goals` | TEXT | | | Mục tiêu cải thiện sức khỏe (định dạng JSON) |
| `medical_history`| TEXT | | | Lịch sử bệnh lý nền hoặc dị ứng thuốc |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày khởi tạo hồ sơ |
| `updated_at` | TIMESTAMP | | | Ngày cập nhật hồ sơ |

###### 8. Thực thể `HealthAssessment` (Bảng `health_assessments`)
*   **Vai trò:** Lưu trữ điểm số sức khỏe và kế hoạch dinh dưỡng y học sinh ra bởi AI từ hồ sơ thể trạng.

| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `id` | BIGINT | PK | Tự tăng | Khóa chính lượt đánh giá |
| `user_id` | BIGINT | FK | Khóa ngoại (`users.id`) | Tài khoản được đánh giá |
| `health_score` | INTEGER | | NOT NULL | Điểm số sức khỏe tính toán từ 0 - 100 |
| `ai_recommendation_json`| TEXT| | | Lời khuyên và kế hoạch khuyên dùng (JSON) |
| `created_at` | TIMESTAMP | | DEFAULT CURRENT_TIMESTAMP | Ngày giờ đánh giá y tế |

---

#### 3.2 Phân tích thiết kế chức năng

##### 3.2.1 Phân hệ Khách hàng (Frontend Website)
Giao diện khách hàng được triển khai dựa trên Next.js 15 App Router, tập trung tối ưu hóa hành trình mua sắm của người dùng thông qua các trang chức năng chính:

1.  **Trang chủ (`/`):**
    *   *Thiết kế:* Áp dụng phong cách tối giản chuẩn y học với màu xanh ngọc chủ đạo, sử dụng `framer-motion` tạo hiệu ứng xuất hiện mịn màng cho các phần: Hero section quảng cáo sản phẩm chính, danh sách sản phẩm Flash Sale đi kèm đồng hồ đếm ngược (`countdown-timer.tsx`), và khu vực giới thiệu Trợ lý y tế AI.
2.  **Trang danh sách & Tìm kiếm sản phẩm (`/products`):**
    *   *Tính năng:* Tích hợp bộ tìm kiếm lai (`smart-search.tsx`). Phía bên trái màn hình cung cấp Sidebar bộ lọc động (`filter-sidebar.tsx`) cho phép lọc nhanh sản phẩm theo danh mục và khoảng giá được cập nhật tự động từ database.
3.  **Trang tư vấn y tế AI Chatbot (`/chat` hoặc Chat Widget):**
    *   *Thiết kế:* Giao diện chat dạng cửa sổ trượt mượt mà. Hệ thống truyền câu hỏi của khách hàng qua route API `/api/chat` để xử lý RAG. Trong khi AI tính toán lời khuyên y tế, giao diện sẽ hiển thị `skeleton.tsx` (khung xương tải dữ liệu) để người dùng không cảm thấy ứng dụng bị treo do độ trễ của API Gemini.
4.  **Trang Hồ sơ sức khỏe cá nhân (`/health-profile`):**
    *   *Tính năng:* Giao diện nhập liệu chia làm nhiều bước (Multi-step Form Stepper) thân thiện. Sau khi gửi thông tin thể trạng thành công, giao diện hiển thị Điểm sức khỏe dạng vòng tròn màu sắc thay đổi theo mức điểm (ví dụ: đỏ < 50 điểm, xanh lục > 80 điểm) kèm theo danh sách sản phẩm khuyến nghị hiển thị dưới dạng thẻ slider trượt ngang.
5.  **Trang Giỏ hàng (`/cart`) và Thanh toán (`/checkout`):**
    *   *Tính năng:* Trang giỏ hàng hiển thị danh sách sản phẩm đang mua, thay đổi số lượng bằng bộ chọn +/- (`quantity-stepper.tsx`) và áp dụng mã giảm giá. Trang thanh toán hiển thị form nhập thông tin giao nhận và bảng tóm tắt đơn hàng rõ ràng, hướng dẫn thanh toán Sandbox trực quan.

---

##### 3.2.2 Phân hệ Quản trị viên (Admin Dashboard)
Phân hệ quản trị được cấu trúc cô lập hoàn toàn tại đường dẫn `/admin` hoặc các route `/dashboard`, sử dụng bố cục Sidebar điều hướng (`admin-sidebar.tsx`) cố định bên trái màn hình.

1.  **Trang Tổng quan Dashboard (`/dashboard`):**
    *   *Tính năng:* Quản trị viên theo dõi các chỉ số KPI tài chính và hoạt động dưới dạng thẻ tóm tắt. Biểu đồ doanh thu (`revenue-chart.tsx`) được vẽ tự động bằng Recharts lấy dữ liệu thống kê từ Spring Boot. Các thẻ AI Insight hiển thị các văn bản phân tích kinh doanh nhanh bằng trí tuệ nhân tạo.
2.  **Trang Quản lý Sản phẩm (`/product-management`):**
    *   *Tính năng:* Bảng dữ liệu sản phẩm hiển thị có phân trang. Khi thêm/sửa sản phẩm, Admin có thể sử dụng nút "AI Generate" (`ai-description-generator.tsx`) để điền tự động nội dung mô tả sản phẩm tối ưu SEO y học chỉ trong 2 giây dựa trên tên sản phẩm.
3.  **Trang Quản lý Kho hàng (`/inventory`):**
    *   *Tính năng:* Hiển thị trực quan mức độ rủi ro hết hạn của từng lô hàng thông qua màu sắc của nhãn cảnh báo (`expiry-badge.tsx`): Màu đỏ cho lô hàng cần thanh lý khẩn cấp (dưới 30 ngày), màu cam cho mức rủi ro cao (dưới 90 ngày). Admin có thể nhấn trực tiếp vào lô hàng để mở cửa sổ thanh lý nhanh (Clearance Modal).
4.  **Trang Quản lý Đơn hàng (`/order-management`):**
    *   *Tính năng:* Quản trị viên có thể nhấp vào từng dòng đơn hàng để hiển thị slide panel chi tiết đơn (`order-detail-panel.tsx`), cập nhật trạng thái giao hàng, kiểm tra mức rủi ro bùng hàng và in hóa đơn giao hàng nhanh.

---

#### 3.3 Đánh giá hệ thống và Các chức năng chưa hoàn thiện

##### 3.3.1 Các chức năng chưa làm được trong phạm vi đồ án
Mặc dù hệ thống NutraWell đã đáp ứng tốt các yêu cầu nghiệp vụ cốt lõi và tích hợp thành công trí tuệ nhân tạo (AI) vào việc hỗ trợ ra quyết định kinh doanh cũng như tư vấn y học, quá trình rà soát và đánh giá thực tế mã nguồn cho thấy dự án vẫn tồn tại một số giới hạn kỹ thuật và chức năng chưa được hoàn thiện hoàn toàn:

1.  **Quy trình đối soát tự động kết quả thanh toán trực tuyến (VNPay IPN Callback):**
    *   *Hiện trạng thực tế:* Phân hệ thanh toán qua VNPay mới chỉ hoàn thành ở bước sinh liên kết thanh toán (Payment URL) và kiểm tra chữ ký bảo mật (Checksum) của IPN. Logic đối soát thông tin đơn hàng tại lớp `PaymentController.java` của Java Backend hiện đang được giả lập thông qua các cờ logic cứng (`checkOrderId = true`, `checkAmount = true`, `checkOrderStatus = true`), các tác vụ tự động ghi nhận và thay đổi trạng thái đơn hàng thành `PAID` hoặc `FAILED` trong cơ sở dữ liệu hiện vẫn ở dạng ghi chú kỹ thuật (`// TODO`) và chưa được kết nối hoàn chỉnh xuống lớp tầng Service.
    *   *Hạn chế:* Hệ thống chưa thể tự động chuyển đổi trạng thái đơn hàng sau khi có phản hồi giao dịch thành công từ cổng thanh toán thực tế ở môi trường Production mà vẫn cần sự can thiệp thủ công từ quản trị viên.

2.  **Truy vấn ngữ nghĩa Vector cục bộ dưới Cơ sở dữ liệu (Database Vector Search):**
    *   *Hiện trạng thực tế:* Dù cấu trúc cơ sở dữ liệu vật lý (`schema.sql`) đã định nghĩa sẵn các cột kiểu dữ liệu `vector(384)` cho bảng sản phẩm và hồ sơ sức khỏe, nhưng mã nguồn Java Backend hiện chưa triển khai các thuật toán sinh Vector Embedding từ văn bản hoặc các câu lệnh SQL tính toán độ tương đồng Cosine (Cosine Similarity) bằng extension **PGVector**. 
    *   *Hạn chế:* Chatbot AI tư vấn y tế hiện đang sử dụng cơ chế lai gián tiếp: Tải toàn bộ danh mục sản phẩm dưới dạng chuỗi JSON thô từ Backend lên Client rồi gửi kèm làm ngữ cảnh cho API Gemini. Giải pháp này gây ra nghẽn hiệu năng (Performance Bottleneck) khi quy mô sản phẩm lớn và làm tăng chi phí vận hành do chạm giới hạn token (Token Limit) của mô hình ngôn ngữ lớn.

3.  **Tách biệt dịch vụ phân tích AI độc lập (FastAPI Service):**
    *   *Hiện trạng thực tế:* Dịch vụ `ai-service` viết bằng Python FastAPI hiện tại mới chỉ dừng lại ở mức khung sườn kiểm tra kết nối (Skeleton Service) với duy nhất một endpoint `/health`. Toàn bộ các tác vụ xử lý trí tuệ nhân tạo hiện tại đều đang được dồn lên API Routes của Next.js (phía Client-side) gọi trực tiếp đến API Gemini.
    *   *Hạn chế:* Hệ thống thiếu đi một dịch vụ AI độc lập hoạt động cục bộ trên máy chủ để thực hiện các bài toán phân tích chuyên sâu đòi hỏi tài nguyên tính toán lớn (như phát hiện gian lận giao dịch `ai_fraud_score` hoặc dự báo hành vi người dùng).

4.  **Nhật ký kiểm toán hành vi của Quản trị viên (Audit Logging):**
    *   *Hiện trạng thực tế:* Mặc dù bảng `audit_logs` đã được định nghĩa trong schema để giám sát các thao tác chỉnh sửa nhạy cảm của Admin (INSERT, UPDATE, DELETE) trên danh mục dược phẩm và lô hàng cận hạn, cấu trúc mã nguồn của lớp `AdminController.java` ở Spring Boot Backend vẫn chưa được cấu hình các bộ chặn (Interceptors), AOP (Aspect-Oriented Programming) hay Trigger để thực hiện ghi nhận các sự kiện thay đổi dữ liệu này xuống bảng kiểm toán thực tế.
    *   *Hạn chế:* Hệ thống chưa đáp ứng đầy đủ tiêu chuẩn an toàn thông tin y khoa về mặt truy vết và kiểm toán hành vi người dùng có đặc quyền cao.

5.  **Mô phỏng cục bộ các tính năng AI phụ trợ trên Dashboard:**
    *   *Hiện trạng thực tế:* Các tính năng phụ trợ AI như "Trình tạo mô tả sản phẩm thông minh" (`ai-description-generator.tsx`) hay "Đề xuất tiếp thị cận Expiry" (`ai-campaign-suggestion.tsx`) trên giao diện Admin hiện đang sử dụng tập dữ liệu tĩnh có sẵn ở phía Client (`mockAIDescriptions`, `MOCK_SUGGESTIONS`) kết hợp với hiệu ứng giao diện (Typewriter effect) thay vì thực hiện gọi API Gemini hoặc API dự đoán dữ liệu thời gian thực từ Backend.

6.  **Hạ tầng tư vấn kết hợp Dược sĩ trực tuyến (Hybrid Chat) và Kênh thông báo tức thời:**
    *   *Hiện trạng thực tế:* Hệ thống chưa tích hợp giao thức truyền thông tin thời gian thực bằng WebSockets/Socket.io để xây dựng tính năng chuyển tiếp phòng chat tự động từ AI chatbot sang Dược sĩ thật khi phát hiện các tình huống khẩn cấp y tế.
    *   *Hạn chế:* Thiếu các kênh thông báo đơn hàng trực tiếp và bảo mật cao thông qua tin nhắn di động (SMS/Zalo Cloud API) do rào cản về chi phí duy trì đầu số (Brandname) và thủ tục pháp lý.


---

##### 3.3.2 Hướng phát triển trong tương lai
Để phát triển NutraWell thành một nền tảng TMĐT dược phẩm hoàn chỉnh, có khả năng thương mại hóa thực tế, các hướng nâng cấp tiếp theo bao gồm:
1.  **Xây dựng cơ sở dữ liệu Vector chuyên biệt trên PostgreSQL:**
    *   Kích hoạt và cấu hình extension **PGVector** tại PostgreSQL để lưu trữ trực tiếp các chuỗi embedding của sản phẩm. Sử dụng mô hình tính toán embedding (như Text-embedding-ada-002 hoặc các mô hình mã nguồn mở) để thực hiện tìm kiếm tương đồng ngữ nghĩa bằng bộ chỉ mục HNSW trực tiếp trong cơ sở dữ liệu, cho phép phản hồi kết quả tìm kiếm y khoa trong vài mili-giây đối với hàng triệu sản phẩm.
2.  **Kết nối các dịch vụ giao vận thực tế:**
    *   Tích hợp API của các đơn vị vận chuyển lớn (như Giao Hàng Nhanh - GHN, Giao Hàng Tiết Kiệm - GHTK) để tự động tính toán phí vận chuyển dựa trên vị trí địa lý của khách hàng và đồng bộ hóa mã vận đơn tự động.
3.  **Xây dựng luồng hỗ trợ trực tiếp từ Dược sĩ thật (Hybrid Chat):**
    *   Thiết lập luồng chat thời gian thực bằng WebSockets. Khi AI chatbot phát hiện câu hỏi của khách hàng vượt quá giới hạn kiến thức y khoa thông thường hoặc có tính chất khẩn cấp y tế, hệ thống sẽ tự động chuyển tiếp cuộc trò chuyện sang hàng đợi của Dược sĩ trực tuyến (người thật) để tư vấn kịp thời.
4.  **Tối ưu hóa và Fine-tune mô hình AI y tế:**
    *   Thực hiện huấn luyện tinh chỉnh (Fine-tuning) mô hình ngôn ngữ lớn dựa trên tập dữ liệu câu hỏi và câu trả lời chuyên ngành dược phẩm Việt Nam để nâng cao độ chính xác trong việc chẩn đoán triệu chứng và đưa ra lời khuyên y học an toàn cho khách hàng.
