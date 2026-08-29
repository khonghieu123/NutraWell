# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN
## ĐỀ TÀI: HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ DƯỢC PHẨM VÀ THỰC PHẨM CHỨC NĂNG TÍCH HỢP TRÍ TUỆ NHÂN TẠO (NUTRAWELL)

---

### CHƯƠNG 2: PHÂN TÍCH, THIẾT KẾ VÀ KIẾN TRÚC CÔNG NGHỆ HỆ THỐNG

#### 2.1 Phân tích & thiết kế hệ thống

##### 2.1.1 Biểu đồ phân cấp chức năng (BFD - Business Function Diagram)
Biểu đồ phân cấp chức năng (BFD) của hệ thống NutraWell mô tả trực quan cấu trúc phân rã chức năng từ cấp cao nhất xuống các chức năng chi tiết, phân định rõ ràng quyền hạn giữa người dùng (Khách hàng) và quản trị viên hệ thống.

```mermaid
graph TD
    %% Root Node
    Root["HỆ THỐNG NUTRAWELL"]
    
    %% Level 1 Nodes
    F_Customer["1. PHÂN HỆ KHÁCH HÀNG (CUSTOMER)"]
    F_Admin["2. PHÂN HỆ QUẢN TRỊ (ADMIN)"]
    
    Root --> F_Customer
    Root --> F_Admin
    
    %% Level 2 - Customer
    C_Auth["1.1 Đăng ký & Xác thực"]
    C_Search["1.2 Tìm kiếm & Duyệt SP"]
    C_AI["1.3 Trợ lý AI Pharmacist"]
    C_Profile["1.4 Hồ sơ sức khỏe"]
    C_Cart["1.5 Giỏ hàng & Thanh toán"]
    C_Order["1.6 Quản lý Đơn hàng"]
    
    F_Customer --> C_Auth
    F_Customer --> C_Search
    F_Customer --> C_AI
    F_Customer --> C_Profile
    F_Customer --> C_Cart
    F_Customer --> C_Order
    
    %% Level 3 - Customer Details
    C_Auth --> C_Auth_1["1.1.1 Đăng ký/Đăng nhập"]
    C_Auth --> C_Auth_2["1.1.2 Quên mật khẩu"]
    C_Auth --> C_Auth_3["1.1.3 Phân quyền JWT Cookie"]
    
    C_Search --> C_Search_1["1.2.1 Hybrid Search"]
    C_Search --> C_Search_2["1.2.2 Lọc theo đa thuộc tính"]
    C_Search --> C_Search_3["1.2.3 Accordion chi tiết SP"]
    
    C_AI --> C_AI_1["1.3.1 Phân tích triệu chứng"]
    C_AI --> C_AI_2["1.3.2 RAG đối chiếu danh mục thực tế"]
    C_AI --> C_AI_3["1.3.3 Khuyến nghị thuốc/TPCN theo ID"]
    
    C_Profile --> C_Profile_1["1.4.1 Khai báo thể trạng (Multi-step)"]
    C_Profile --> C_Profile_2["1.4.2 Vòng điểm sức khỏe (Score)"]
    C_Profile --> C_Profile_3["1.4.3 Kế hoạch bổ sung AI Plan"]
    
    C_Cart --> C_Cart_1["1.5.1 Đồng bộ giỏ hàng (Redis)"]
    C_Cart --> C_Cart_2["1.5.2 Áp dụng mã giảm giá (Promo)"]
    C_Cart --> C_Cart_3["1.5.3 Thanh toán Sandbox multi-step"]
    
    C_Order --> C_Order_1["1.6.1 Lịch sử & Timeline đơn hàng"]
    C_Order --> C_Order_2["1.6.2 Đánh giá & AI viết hộ review"]
    
    %% Level 2 - Admin
    A_Dash["2.1 Dashboard & AI Insights"]
    A_Product["2.2 Quản lý Sản phẩm"]
    A_Inventory["2.3 Quản lý Kho hàng & Lô"]
    A_Order["2.4 Quản lý Đơn hàng"]
    A_Marketing["2.5 Quản lý Marketing"]
    A_User["2.6 Quản lý Người dùng"]
    
    F_Admin --> A_Dash
    F_Admin --> A_Product
    F_Admin --> A_Inventory
    F_Admin --> A_Order
    F_Admin --> A_Marketing
    F_Admin --> A_User
    
    %% Level 3 - Admin Details
    A_Dash --> A_Dash_1["2.1.1 Biểu đồ KPI Recharts"]
    A_Dash --> A_Dash_2["2.1.2 Kéo thả Grid Layout"]
    A_Dash --> A_Dash_3["2.1.3 AI tóm tắt báo cáo nhanh"]
    
    A_Product --> A_Product_1["2.2.1 CRUD sản phẩm"]
    A_Product --> A_Product_2["2.2.2 Xóa mềm & Khôi phục"]
    A_Product --> A_Product_3["2.2.3 AI tự sinh mô tả chuẩn SEO"]
    
    A_Inventory --> A_Inventory_1["2.3.1 Quản lý Lô sản xuất (Lot)"]
    A_Inventory --> A_Inventory_2["2.3.2 Cảnh báo rủi ro hạn dùng AI"]
    A_Inventory --> A_Inventory_3["2.3.3 Thao tác thanh lý nhanh (Clearance)"]
    
    A_Order --> A_Order_1["2.4.1 Tìm kiếm & Lọc trạng thái"]
    A_Order --> A_Order_2["2.4.2 Cập nhật timeline & Mail trigger"]
    A_Order --> A_Order_3["2.4.3 Chỉ số rủi ro (Risk) & In hóa đơn"]
    
    A_Marketing --> A_Marketing_1["2.5.1 Quản lý Banner trang chủ"]
    A_Marketing --> A_Marketing_2["2.5.2 Cấu hình Flash Sale"]
    A_Marketing --> A_Marketing_3["2.5.3 AI gợi ý chiến dịch & ROI"]
    
    A_User --> A_User_1["2.6.1 Xem danh sách & Phân quyền"]
    A_User --> A_User_2["2.6.2 Khóa/Mở khóa tài khoản"]
```

---

##### 2.1.2 Biểu đồ luồng dữ liệu (DFD - Data Flow Diagram)

###### A. THÀNH PHẦN KIẾN TRÚC HỆ THỐNG CHI TIẾT 07 TIẾN TRÌNH NGHIỆP VỤ SÂU
Dưới đây là sơ đồ dòng chảy dữ liệu kỹ thuật qua các tầng nghiệp vụ sâu của hệ thống, bao gồm các tác nhân, tiến trình xử lý, và các kho dữ liệu (Database Tables).

```
Tác nhân (Khách hàng/Admin) ──[Dữ liệu yêu cầu]──> [Tiến trình xử lý] ──[Truy vấn/Ghi]──> Kho dữ liệu (PostgreSQL/Redis)
```

**1. Tiến trình 1: Đăng ký & Xác thực bảo mật (Auth & JWT Process)**
*   **Mô tả luồng dữ liệu:** Khách hàng điền thông tin đăng ký/đăng nhập từ giao diện Next.js -> Gửi yêu cầu qua Nginx Gateway -> Spring Boot API.
*   **Tầng xử lý:** `AuthController` tiếp nhận -> Sử dụng `PasswordEncoder` để băm mật khẩu bằng thuật toán BCrypt -> Lưu/đối chiếu trong kho dữ liệu `Users`.
*   **Kết quả:** Sau khi đăng nhập thành công, Spring Boot sinh JWT Token chứa thông tin định danh và quyền hạn (Role), đóng gói token vào Cookie dạng `HttpOnly` và gửi ngược lại trình duyệt qua giao thức HTTPS.

**2. Tiến trình 2: Tư vấn y khoa y tế bằng AI và RAG (AI Consultant & Retrieval Process)**
*   **Mô tả luồng dữ liệu:** Người dùng nhập triệu chứng trên giao diện Chat -> API Route `/api/chat` trên Next.js tiếp nhận -> Next.js gửi yêu cầu HTTP Get sang Backend Spring Boot (`http://localhost:8080/api/products`) lấy danh mục thuốc và TPCN hiện có.
*   **Tầng xử lý:** Spring Boot truy vấn bảng `Products` và trả về danh sách rút gọn (ID, tên, danh mục). Next.js đóng gói danh mục sản phẩm và triệu chứng của người dùng vào một prompt có cấu trúc (System Instruction) gửi tới Google Gemini 3.5 Flash API.
*   **Kết quả:** Gemini API phân tích, đưa ra lời khuyên y học dạng JSON có chứa mảng ID sản phẩm khuyến khích. Next.js thực hiện phân tích cú pháp (parse JSON), kết hợp thông tin sản phẩm đầy đủ để hiển thị dạng thẻ tương tác trực quan cho người dùng.

**3. Tiến trình 3: Tạo lập hồ sơ và Đánh giá Điểm sức khỏe (Health Profiling & Scoring)**
*   **Mô tả luồng dữ liệu:** Khách hàng hoàn thành form khai báo thể trạng (Tuổi, chiều cao, cân nặng, tiền sử bệnh lý) -> Request truyền tải dữ liệu đến API Route `/api/health-profile`.
*   **Tầng xử lý:** Dữ liệu thể trạng được lưu trữ trong bảng `health_profiles`. Cùng lúc đó, thông tin này được chuyển đến mô hình Gemini AI để tính toán điểm số sức khỏe khách quan và sinh kế hoạch bổ sung chất chi tiết (định dạng JSON).
*   **Kết quả:** Điểm số và khuyến nghị dinh dưỡng được ghi nhận vào bảng `health_assessments`. Frontend vẽ biểu đồ vòng tròn hiển thị điểm số sức khỏe (Health Score) thời gian thực của người dùng.

**4. Tiến trình 4: Mua hàng và Đồng bộ giỏ hàng thời gian thực (Real-time Cart Sync & Checkout)**
*   **Mô tả luồng dữ liệu:** Khách hàng chọn "Thêm vào giỏ" -> Gửi request chứa ID sản phẩm và số lượng -> Next.js gửi API lưu trữ tạm thời.
*   **Tầng xử lý:** Dữ liệu giỏ hàng được đồng bộ hóa và lưu trữ trực tiếp trên **Redis Cache** theo cặp Key-Value định danh bằng User ID để tối ưu hóa tốc độ. Khi người dùng thực hiện thanh toán (Checkout), dữ liệu được kéo từ Redis và ghi nhận chính thức vào hai bảng quan hệ `orders` và `order_items` trong PostgreSQL.
*   **Kết quả:** Trạng thái giỏ hàng được làm sạch trên Redis, giao dịch thanh toán được xử lý qua Sandbox và đơn hàng chuyển sang trạng thái `PENDING`.

**5. Tiến trình 5: Nhập kho theo lô và Cảnh báo rủi ro cận hạn (Inventory Lotting & AI Expiry Warning)**
*   **Mô tả luồng dữ liệu:** Quản trị viên nhập thông tin lô hàng mới (Mã lô, ngày sản xuất, hạn sử dụng, số lượng nhập) -> Gửi yêu cầu qua phân hệ Admin -> Spring Boot Admin API.
*   **Tầng xử lý:** `AdminController` lưu trữ thông tin vào bảng `product_lots`. Hệ thống chạy một tiến trình ngầm (Scheduler hoặc trigger xử lý thời gian thực) so sánh hạn sử dụng (`expiry_date`) với thời điểm hiện tại để tính toán cột chỉ số rủi ro `ai_expiry_risk` (critical, high, medium, low).
*   **Kết quả:** Dữ liệu lô hàng kèm mức cảnh báo rủi ro được cập nhật thời gian thực trên giao diện Quản lý Kho của Admin. Nếu rủi ro đạt mức *Critical* hoặc *High*, hệ thống tự động đưa ra gợi ý xử lý nhanh (Clearance).

**6. Tiến trình 6: Cập nhật trạng thái đơn hàng & Kích hoạt Email thông báo (Order Workflow & Email Trigger)**
*   **Mô tả luồng dữ liệu:** Admin thay đổi trạng thái đơn hàng trong trang quản trị đơn (ví dụ: chuyển từ `PROCESSING` sang `SHIPPED`) -> Gửi PUT request tới endpoint `/api/admin/orders/{id}/status`.
*   **Tầng xử lý:** `AdminController` kiểm tra quyền quản trị -> Ghi nhận trạng thái mới vào bảng `orders` -> Đồng thời kích hoạt dịch vụ `EmailService` không đồng bộ (Asynchronous Email Processing).
*   **Kết quả:** Hệ thống gửi một email HTML định dạng hóa chuyên nghiệp (thông tin sản phẩm, địa chỉ giao hàng, mã vận đơn) tới địa chỉ email của khách hàng để thông báo trạng thái đơn hàng tự động mà không gây nghẽn tiến trình API chính.

**7. Tiến trình 7: Gợi ý chiến dịch Marketing & Dự báo hiệu quả (AI Marketing Campaign & Prediction)**
*   **Mô tả luồng dữ liệu:** Hệ thống quét các lô hàng có mức rủi ro cận hạn cao từ bảng `product_lots` -> Gửi danh sách sản phẩm cận hạn này đến AI Route tiếp thị.
*   **Tầng xử lý:** Gemini AI tiếp nhận danh sách sản phẩm, tự động phân tích hành vi mua sắm trong quá khứ để thiết lập các đề xuất marketing (ví dụ: chạy chương trình Flash Sale 25% cho Vitamin C trong 3 ngày). Đồng thời, AI tính toán mô phỏng doanh thu ước tính và lượng khách hàng tiếp cận.
*   **Kết quả:** Giao diện quản trị marketing hiển thị bảng gợi ý chiến dịch kèm theo nút "Tạo nhanh chiến dịch", ghi dữ liệu trực tiếp vào bảng `campaigns` để áp dụng chương trình ưu đãi ra trang chủ của khách hàng.

---

###### B. ĐÁNH GIÁ CHUNG VỀ SỰ TẬP TRUNG DỮ LIỆU TRÊN BIỂU ĐỒ BFD VÀ DFD
Qua quá trình phân tích luồng đi của dữ liệu (DFD) kết hợp với cấu trúc phân cấp chức năng (BFD), chúng ta rút ra các nhận định khoa học về tính tập trung và hiệu quả xử lý dữ liệu của hệ thống NutraWell như sau:
*   **Tính liên kết cao giữa các thực thể cốt lõi:** Bảng dữ liệu `products` đóng vai trò là "mỏ neo" trung tâm của toàn hệ thống. Nó vừa liên kết chặt chẽ với kho hàng (`product_lots` để tính số lượng tồn khả dụng), vừa liên kết với nghiệp vụ bán hàng (`order_items`), vừa liên kết với tiếp thị (`campaigns`) và các tiến trình AI tư vấn (`health_assessments`).
*   **Kiểm soát tối ưu hóa tranh chấp ghi dữ liệu:** Các tiến trình AI hoạt động theo nguyên lý **Đọc nhiều - Ghi ít** (Read-heavy, Write-light). AI chỉ đọc danh mục sản phẩm tĩnh (`products`) và thông tin hồ sơ sức khỏe (`health_profiles`), tính toán trên RAM/External API rồi ghi kết quả tóm tắt vào các bảng lưu vết độc lập (`health_assessments`, `campaigns`). Thiết kế này giúp hạn chế tối đa việc khóa bảng (Table Locking), tránh làm chậm hoặc treo các tác vụ ghi dữ liệu quan trọng như thanh toán đơn hàng.
*   **Phân lớp dữ liệu đệm hợp lý:** Sự xuất hiện của **Redis** đóng vai trò giảm tải áp lực tập trung dữ liệu vào PostgreSQL. Các dữ liệu mang tính tạm thời và tần suất thay đổi cao (như phiên đăng nhập, giỏ hàng tạm thời) được cô lập hoàn toàn tại Redis, chỉ các dữ liệu mang tính nghiệp vụ pháp lý và tài chính (User, Order, Lot) mới được ghi xuống PostgreSQL.

---

#### 2.2 Quản trị hệ thống

##### 2.2.1 Phân quyền và bảo mật tài khoản
Để bảo vệ tài nguyên hệ thống TMĐT chuyên nghiệp, NutraWell thiết lập kiến trúc bảo mật đa tầng từ ngoài vào trong:
1. **Phân quyền người dùng dựa trên vai trò (Role-based Access Control - RBAC):**
   - Hệ thống chia làm hai vai trò chính: `ROLE_USER` (Khách hàng) và `ROLE_ADMIN` (Quản trị viên).
   - Tầng ứng dụng Java Spring Boot áp dụng bảo mật phương thức ở cấp độ chú thích (Method-level Security) bằng `@PreAuthorize("hasRole('ADMIN')")` tại `AdminController`. Mọi yêu cầu gọi API quản trị bắt buộc phải kiểm tra quyền hành trong chuỗi lọc bảo mật (Security Filter Chain).
2. **Bảo mật phiên làm việc với JWT lưu trên HttpOnly Cookie:**
   - JWT được lưu trữ an toàn trong Cookie của trình duyệt thay vì `localStorage` hay `sessionStorage`. Cookie này được gán cờ `HttpOnly` (ngăn chặn Javascript đọc token, phòng ngừa tuyệt đối mã độc XSS) và cờ `Secure` (chỉ truyền qua kênh mã hóa HTTPS).
3. **Mã hóa dữ liệu nhạy cảm:**
   - Sử dụng thuật toán băm mật khẩu nâng cao **BCrypt** để băm toàn bộ mật khẩu người dùng trước khi ghi xuống DB. BCrypt tích hợp cơ chế tự sinh muối ngẫu nhiên (Salt) chống lại các cuộc tấn công dò mật khẩu (Rainbow Table).
4. **Bảo mật mạng và điều phối Nginx:**
   - Cấu hình NGINX đóng vai trò là API Gateway chặn toàn bộ các kết nối bên ngoài truy cập trực tiếp vào cổng 8080 (Java API), 6379 (Redis) hay 5432 (PostgreSQL). Tất cả luồng traffic bắt buộc phải đi qua cổng SSL tiêu chuẩn 80/443 của NGINX.

##### 2.2.2 Quản trị nghiệp vụ cửa hàng
Nghiệp vụ cốt lõi của nhà thuốc NutraWell được quản trị tự động hóa thông qua các cơ chế kiểm soát lỗi sau:
1. **Kiểm soát hạn dùng sản phẩm tự động ở tầng Backend:**
   - Đối với mặt hàng đặc thù như TPCN, logic ở `ProductService` và các câu truy vấn cơ sở dữ liệu luôn áp dụng bộ lọc ngày hết hạn (`expiry_date > CURRENT_DATE`). Nếu toàn bộ các lô hàng của sản phẩm đó đã hết hạn hoặc số lượng trong kho bằng 0, sản phẩm đó sẽ tự động bị ẩn khỏi danh mục mua sắm của khách hàng.
2. **Tách biệt luồng nghiệp vụ tránh quá tải hệ thống:**
   - Hệ thống giao diện Admin chạy trên các route riêng biệt có tối ưu hóa tải trang độc lập với phía Client. Trong trường hợp luồng giao dịch của khách hàng quá tải, các tác vụ quản trị kho, xử lý đóng gói đơn hàng của Admin vẫn diễn ra độc lập, đảm bảo chuỗi cung ứng không bị đứt gãy.

---

#### 2.3 Cơ sở dữ liệu

##### 2.3.1 Ưu điểm khi áp dụng PostgreSQL
NutraWell lựa chọn hệ quản trị cơ sở dữ liệu quan hệ PostgreSQL vì những lợi ích công nghệ vượt trội:
1. **Hỗ trợ xử lý dữ liệu bán cấu trúc (JSONB):**
   - Các bảng dữ liệu phức tạp như `health_profiles` (chứa các mục tiêu sức khỏe năng động) và `health_assessments` (lưu trữ kết quả phân tích đa chiều của AI) được lưu trữ dưới dạng cột kiểu `JSONB`. PostgreSQL cho phép lập chỉ mục trên các trường JSON này để truy vấn với tốc độ cực nhanh mà không cần tạo quá nhiều bảng quan hệ dư thừa.
2. **Khả năng tích hợp mở rộng PGVector hỗ trợ AI:**
   - PostgreSQL hỗ trợ extension **PGVector**, cho phép lưu trữ trực tiếp các Vector Embedding (mảng số thực nhiều chiều biểu diễn ý nghĩa của từ ngữ) sinh ra từ sản phẩm và câu hỏi của người dùng. Từ đó hỗ trợ thực hiện tìm kiếm tương đồng (Cosine Similarity) bằng các bộ chỉ mục tiên tiến như HNSW, giúp thực hiện tìm kiếm lai (Hybrid Search) hiệu quả vượt trội.
3. **Đảm bảo tính toàn vẹn giao dịch tuyệt đối (ACID):**
   - Đảm bảo các giao dịch đặt hàng, trừ số lượng tồn kho trong các lô hàng và thanh toán trực tuyến diễn ra đồng bộ, không bao giờ xảy ra lỗi sai lệch số liệu tồn kho hoặc mất đơn hàng.

---

##### 2.3.2 Cấu trúc các bảng dữ liệu chính
Hệ thống NutraWell được thiết kế chuẩn hóa cơ sở dữ liệu quan hệ gồm các bảng dữ liệu chính sau:

###### 1. Bảng `users` (Quản lý thông tin người dùng)
*   Lưu trữ thông tin tài khoản, thông tin liên lạc và quyền truy cập hệ thống.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `username` | VARCHAR(50) | UNIQUE, NOT NULL | Tên tài khoản (sử dụng email đăng nhập) |
| `password` | VARCHAR(255) | NOT NULL | Mật khẩu đã băm bằng BCrypt |
| `full_name` | VARCHAR(100) | | Họ và tên đầy đủ |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | Địa chỉ email liên lạc chính |
| `phone` | VARCHAR(20) | | Số điện thoại |
| `role` | VARCHAR(20) | DEFAULT 'ROLE_USER' | Quyền hạn truy cập (`ROLE_USER`, `ROLE_ADMIN`) |
| `status` | VARCHAR(20) | DEFAULT 'ACTIVE' | Trạng thái tài khoản (`ACTIVE`, `INACTIVE`) |
| `avatar_url` | VARCHAR(500) | | Đường dẫn ảnh đại diện |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo tài khoản |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật tài khoản |
| `deleted_at` | TIMESTAMP | | Thời điểm xóa mềm tài khoản |

###### 2. Bảng `products` (Quản lý thông tin sản phẩm)
*   Lưu trữ thông tin chi tiết của các mặt hàng thuốc, thực phẩm chức năng.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `category_id` | BIGINT | FOREIGN KEY | Liên kết với danh mục sản phẩm |
| `name` | VARCHAR(255) | NOT NULL | Tên sản phẩm hiển thị |
| `slug` | VARCHAR(255) | UNIQUE, NOT NULL | Đường dẫn thân thiện với SEO |
| `price` | DECIMAL(12,2) | NOT NULL | Giá bán thực tế |
| `original_price`| DECIMAL(12,2) | | Giá bán gốc chưa giảm |
| `thumbnail_url` | VARCHAR(500) | | Đường dẫn ảnh minh họa sản phẩm |
| `description` | TEXT | | Bài viết mô tả chi tiết sản phẩm |
| `usage_instruction`| TEXT | | Hướng dẫn sử dụng y khoa |
| `ai_score` | DOUBLE PRECISION| DEFAULT 0.0 | Điểm đánh giá chất lượng sản phẩm từ AI |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo sản phẩm trên hệ thống |
| `deleted_at` | TIMESTAMP | | Thời điểm xóa mềm sản phẩm |

###### 3. Bảng `product_lots` (Quản lý lô hàng và hạn sử dụng)
*   Quản lý vòng đời sản phẩm chi tiết theo lô, kiểm soát hạn dùng.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `product_id` | BIGINT | FOREIGN KEY (`products.id`) | Mã sản phẩm |
| `warehouse_id` | BIGINT | | Mã nhà kho lưu trữ |
| `lot_number` | VARCHAR(100) | NOT NULL | Số lô sản xuất |
| `manufacture_date`| DATE | | Ngày sản xuất |
| `expiry_date` | DATE | NOT NULL | Hạn sử dụng sản phẩm |
| `current_quantity`| INTEGER | DEFAULT 0 | Số lượng sản phẩm hiện có trong lô |
| `ai_expiry_risk` | VARCHAR(20) | | Mức độ rủi ro hết hạn (`critical`, `high`, `medium`, `low`) |

###### 4. Bảng `orders` (Quản lý thông tin đơn hàng tổng quát)
*   Lưu trữ thông tin các giao dịch mua sắm của khách hàng.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `order_code` | VARCHAR(50) | UNIQUE, NOT NULL | Mã đơn hàng sinh ngẫu nhiên |
| `user_id` | BIGINT | FOREIGN KEY (`users.id`) | Mã khách hàng đặt đơn |
| `total_amount` | DECIMAL(12,2) | NOT NULL | Tổng giá trị đơn hàng |
| `status` | VARCHAR(20) | DEFAULT 'PENDING' | Trạng thái đơn (`PENDING`, `PROCESSING`, `SHIPPED`, etc.) |
| `shipping_address`| VARCHAR(255) | NOT NULL | Địa chỉ nhận hàng |
| `phone` | VARCHAR(20) | NOT NULL | Số điện thoại nhận hàng |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm đặt hàng |

###### 5. Bảng `order_items` (Quản lý chi tiết sản phẩm trong đơn hàng)
*   Lưu thông tin chi tiết từng sản phẩm và mức giá tại thời điểm mua trong mỗi đơn hàng.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `order_id` | BIGINT | FOREIGN KEY (`orders.id`) | Mã đơn hàng cha |
| `product_id` | BIGINT | FOREIGN KEY (`products.id`)| Mã sản phẩm mua |
| `quantity` | INTEGER | NOT NULL | Số lượng mua |
| `price` | DECIMAL(12,2) | NOT NULL | Giá bán tại thời điểm giao dịch |

###### 6. Bảng `campaigns` (Quản lý chiến dịch khuyến mại tiếp thị)
*   Lưu trữ thông tin các chương trình marketing và Flash Sale.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `title` | VARCHAR(255) | NOT NULL | Tiêu đề chiến dịch marketing |
| `description` | TEXT | | Mô tả chi tiết chiến dịch |
| `product_name` | VARCHAR(255) | | Tên sản phẩm được tiếp thị |
| `product_id` | BIGINT | FOREIGN KEY (`products.id`)| Mã sản phẩm được tiếp thị |
| `original_price`| DECIMAL(12,2) | | Giá gốc ban đầu |
| `sale_price` | DECIMAL(12,2) | | Giá bán khuyến mãi áp dụng |
| `discount` | INTEGER | | Tỷ lệ giảm giá (%) |
| `start_date` | TIMESTAMP | | Thời điểm bắt đầu chiến dịch |
| `end_date` | TIMESTAMP | | Thời điểm kết thúc chiến dịch |
| `status` | VARCHAR(20) | DEFAULT 'SCHEDULED' | Trạng thái (`ACTIVE`, `SCHEDULED`, `ENDED`) |
| `impressions` | BIGINT | DEFAULT 0 | Lượt hiển thị chiến dịch |
| `conversions` | BIGINT | DEFAULT 0 | Lượt chuyển đổi thành đơn hàng |
| `expiry_reason` | BOOLEAN | DEFAULT FALSE | Xác định nếu đây là chiến dịch đẩy hàng cận hạn |
| `banner_color` | VARCHAR(100) | | Lớp màu hiển thị giao diện banner |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Ngày tạo chiến dịch |

###### 7. Bảng `health_profiles` (Lưu trữ hồ sơ sức khỏe cá nhân người dùng)
*   Quản lý thông tin thể trạng cơ bản phục vụ tư vấn y tế.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `user_id` | BIGINT | FOREIGN KEY (`users.id`) | Khóa ngoại kết nối duy nhất 1-1 với người dùng |
| `age` | INTEGER | NOT NULL | Tuổi của người dùng |
| `weight` | DOUBLE PRECISION| NOT NULL | Cân nặng (kg) |
| `height` | DOUBLE PRECISION| NOT NULL | Chiều cao (cm) |
| `gender` | VARCHAR(20) | | Giới tính |
| `activity_level` | VARCHAR(50) | | Mức độ vận động hàng ngày |
| `health_goals` | TEXT | | Các mục tiêu sức khỏe cải thiện |
| `medical_history`| TEXT | | Tiền sử bệnh lý của người dùng |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo hồ sơ sức khỏe |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật hồ sơ |

###### 8. Bảng `health_assessments` (Lịch sử đánh giá điểm sức khỏe và lời khuyên AI)
*   Lưu trữ kết quả chẩn đoán, đánh giá sức khỏe và các kế hoạch đề xuất từ AI.

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL | PRIMARY KEY | Khóa chính tự tăng |
| `user_id` | BIGINT | FOREIGN KEY (`users.id`) | Người dùng được đánh giá |
| `health_score` | INTEGER | NOT NULL | Điểm số sức khỏe tính toán (0 - 100) |
| `ai_recommendation_json`| TEXT | | Lời khuyên và kế hoạch bổ sung AI dạng cấu trúc JSON |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm đánh giá sức khỏe |

---

#### 2.4 Ngôn ngữ lập trình và công nghệ

##### 2.4.1 Công nghệ Frontend (Client-side)
Phân hệ giao diện khách hàng và admin được phát triển trên nền tảng:
*   **Next.js 15 (App Router):** Framework tối ưu SEO xuất sắc thông qua cơ chế Server-side Rendering (SSR) và Incremental Static Regeneration (ISR). Cho phép cấu hình build dự án ở chế độ độc lập (`standalone output`) tối ưu hóa dung lượng khi đóng gói Docker.
*   **React 19 & TypeScript:** Sử dụng ngôn ngữ lập trình TypeScript chặt chẽ về mặt kiểu dữ liệu giúp giảm 90% lỗi runtime tại client. Sử dụng các React Hook tiên tiến của React 19 để tối ưu hóa việc quản lý luồng dữ liệu UI.
*   **Zustand (Global State Management):** Quản lý trạng thái ứng dụng gọn nhẹ, tốc độ xử lý nhanh hơn Redux, được chia nhỏ thành các store độc lập như `cart-store` (quản lý giỏ hàng), `product-filter-store` (quản lý tìm kiếm bộ lọc).
*   **TailwindCSS 3.4 & Framer Motion:** Tối ưu hóa tốc độ viết CSS, hỗ trợ Responsive trực quan. Thư viện Framer Motion tạo ra các hiệu ứng viền chuyển màu động, micro-animations và các chuyển động trượt mượt mà cho trải nghiệm người dùng cao cấp.
*   **Recharts:** Vẽ biểu đồ doanh thu dạng đường thẳng (Line/Area Chart), biểu đồ hình tròn (Pie Chart) hiển thị thống kê chuyên nghiệp trực tiếp trên dashboard của Admin.

##### 2.4.2 Công nghệ Backend (Server-side)
*   **Java Spring Boot 3.x (Spring Framework):**
    - Đóng vai trò là nhân hệ thống (Core Engine). Sử dụng Spring Security để lọc và phân quyền các luồng API an toàn.
    - Dùng **Spring Data JPA** để làm việc trực quan với cơ sở dữ liệu PostgreSQL qua giao diện đối tượng (ORM), kết hợp **Lombok** giúp mã nguồn Java ngắn gọn, dễ bảo trì.
*   **Google Generative AI (Gemini 3.5 Flash SDK):**
    - Được tích hợp trực tiếp qua SDK để tiếp nhận các yêu cầu tư vấn y học, xử lý tự động phân tích định dạng JSON thông qua cấu hình tham số `responseMimeType: "application/json"`. 
    - Nhờ có tốc độ phản hồi cực nhanh của phiên bản Gemini 3.5 Flash, hệ thống đạt hiệu năng tư vấn thời gian thực rất tốt.
*   **Redis Caching (In-Memory Database):**
    - Tối ưu hóa giỏ hàng của người dùng, lưu trữ tạm thời token xác thực để giảm thiểu độ trễ kết nối cơ sở dữ liệu.
*   **FastAPI (Python Service - Tùy chọn):**
    - Đóng vai trò là vi dịch vụ phụ trợ hỗ trợ phân tích ngôn ngữ tự nhiên nâng cao và tính toán các Vector Embedding nhanh chóng nhờ thư viện Python tối ưu.
*   **Docker & NGINX Reverse Proxy:**
    - Dockerizing toàn bộ ứng dụng thành 4 container chính (`frontend`, `backend-java`, `postgres`, `redis`). Nginx phân luồng, định tuyến và mã hóa SSL an toàn.
