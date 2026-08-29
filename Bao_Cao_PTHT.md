# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN
## ĐỀ TÀI: HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ DƯỢC PHẨM VÀ THỰC PHẨM CHỨC NĂNG TÍCH HỢP TRÍ TUỆ NHÂN TẠO (NUTRAWELL)

---

### CHƯƠNG 1: KHẢO SÁT VÀ XÁC ĐỊNH YÊU CẦU BÀI TOÁN

#### 1.1 Mô tả bài toán
Trong bối cảnh chất lượng cuộc sống ngày càng nâng cao, nhu cầu bảo vệ sức khỏe chủ động thông qua việc sử dụng thực phẩm chức năng (TPCN), vitamin và các chế phẩm bổ sung dinh dưỡng tăng trưởng mạnh mẽ. Tuy nhiên, thị trường phân phối và tiêu dùng thực phẩm chức năng tại Việt Nam hiện nay đang đối mặt với nhiều bất cập lớn:
1. **Sự quá tải thông tin và rủi ro tự ý sử dụng sản phẩm:** Người tiêu dùng rất khó tự phân biệt các nhóm chất bổ sung, dễ mua phải sản phẩm không phù hợp với thể trạng hoặc tự ý kết hợp sai liều lượng, dẫn đến phản ứng phụ nguy hiểm. Các trang thương mại điện tử (TMĐT) truyền thống chỉ dừng lại ở mức hiển thị giỏ hàng cơ bản mà thiếu đi vai trò tư vấn y tế cá nhân hóa.
2. **Khó khăn trong quản lý hạn dùng sản phẩm (Expiry Date Management):** TPCN và dược phẩm có thời hạn sử dụng nghiêm ngặt. Việc lưu kho và phân phối không được kiểm soát theo lô (Lot) cụ thể dẫn đến nguy cơ bán hàng quá hạn cho người tiêu dùng hoặc hàng tồn kho hết hạn gây thất thoát tài chính lớn cho doanh nghiệp.
3. **Hiệu suất vận hành và phân tích kinh doanh thủ công:** Các nhà quản lý cửa hàng thường tốn nhiều thời gian tổng hợp số liệu báo cáo doanh số, dự báo sức mua và xây dựng các chiến dịch tiếp thị (Flash Sale, giảm giá đẩy hàng tồn) mà không có sự hỗ trợ của các công cụ phân tích dữ liệu tự động.

Nhằm giải quyết các bài toán trên, dự án **NutraWell** được xây dựng dưới dạng một nền tảng TMĐT chuyên biệt cho ngành dược phẩm và TPCN. Điểm đột phá của dự án là việc ứng dụng trí tuệ nhân tạo (AI - sử dụng mô hình Google Gemini 3.5 Flash) kết hợp với kiến trúc Cloud-Native hiện đại (Next.js 15, Spring Boot 3.x, PostgreSQL, Redis, Docker, Nginx) để giải quyết triệt để hai nhóm vấn đề cốt lõi:
- **Trải nghiệm khách hàng thông minh:** Tích hợp mô hình AI Pharmacist (Dược sĩ ảo) sử dụng cơ chế RAG (Retrieval-Augmented Generation) để tư vấn triệu chứng và tự động đối chiếu đề xuất các sản phẩm phù hợp có sẵn trong cơ sở dữ liệu thực tế của cửa hàng; đồng thời xây dựng Hồ sơ sức khỏe (Health Profile) giúp theo dõi thể trạng định kỳ.
- **Quản trị doanh nghiệp thông minh:** Tích hợp hệ thống quản lý lô hàng (Product Lot) đi kèm thuật toán phân tích mức độ rủi ro hết hạn (Expiry Risk Score) và AI Assistant hỗ trợ tự động tóm tắt báo cáo kinh doanh, sinh mô tả sản phẩm chuẩn SEO, dự báo hiệu quả chiến dịch tiếp thị.

---

#### 1.2 Khảo sát và xác định yêu cầu bài toán

##### 1.2.1 Yêu cầu chức năng (Functional Requirements)
Hệ thống được phân chia thành hai phân hệ lớn độc lập về luồng nghiệp vụ và giao diện tương tác: Phân hệ khách hàng (Customer Portal) và Phân hệ quản trị (Admin Panel).

```mermaid
graph TD
    A[Hệ thống NutraWell] --> B[Phân hệ Khách hàng - Customer]
    A --> C[Phân hệ Quản trị viên - Admin]
    
    B --> B1[Đăng ký/Đăng nhập & Auth]
    B --> B2[Tìm kiếm lai & Duyệt sản phẩm]
    B --> B3[AI Chatbot Tư vấn - RAG]
    B --> B4[Hồ sơ sức khỏe - Health Profile]
    B --> B5[Giỏ hàng & Thanh toán]
    B --> B6[Quản lý Đơn hàng & Lịch sử]
    
    C --> C1[Dashboard Thống kê & AI Insights]
    C --> C2[Quản lý Sản phẩm & AI SEO]
    C --> C3[Quản lý Kho hàng theo Lô & Hạn sử dụng]
    C --> C4[Quản lý Đơn hàng & Risk Score]
    C --> C5[Quản lý Marketing & Dự báo hiệu suất]
    C --> C6[Quản lý Người dùng & Phân quyền]
```

###### A. Đối với phân hệ Khách hàng (Customer)
Phân hệ Khách hàng chịu trách nhiệm cung cấp giao diện trực quan, mượt mà và các tính năng hỗ trợ mua sắm, chăm sóc sức khỏe chủ động dưới sự hỗ trợ của AI.

1. **Quản lý tài khoản và Xác thực:**
   - Đăng ký tài khoản mới với các trường thông tin cơ bản: Họ tên, Email, Số điện thoại, Mật khẩu. Hỗ trợ quy trình kiểm tra độ mạnh của mật khẩu theo chuẩn.
   - Đăng nhập hệ thống bằng Email và Mật khẩu. Hỗ trợ đăng nhập thông qua các cổng mạng xã hội (Google, Facebook, Apple).
   - Khôi phục mật khẩu thông qua tính năng "Quên mật khẩu" (Forgot Password).
   - Bảo mật phiên đăng nhập và phân quyền tự động bằng cơ chế Token-based Authentication (JWT).

2. **Duyệt và Tìm kiếm sản phẩm thông minh:**
   - **Tìm kiếm lai (Hybrid Search):** Kết hợp giữa tìm kiếm theo từ khóa thông thường (Lexical) và tìm kiếm ngữ nghĩa sâu. Hệ thống có bộ gõ hỗ trợ gợi ý thời gian thực (Search Auto-suggestions) khi người dùng đang nhập liệu.
   - **Bộ lọc sản phẩm đa tiêu chí:** Cho phép người dùng lọc sản phẩm theo Danh mục (Category), khoảng giá (Price Range), Thương hiệu (Brand) và sắp xếp kết quả linh hoạt (theo giá tăng/giảm dần, sản phẩm mới nhất, sản phẩm bán chạy).
   - **Trang chi tiết sản phẩm nâng cao:** Hiển thị bộ sưu tập hình ảnh dạng Gallery (hỗ trợ kính lúp zoom ảnh), thông tin mô tả chi tiết sản phẩm dạng Accordion, thành phần dinh dưỡng, liều lượng sử dụng và bảng phân tích thành phần thông minh do AI chấm điểm (AI Score).

3. **Trợ lý dược sĩ ảo tư vấn y khoa (AI Chatbot Consultant - RAG):**
   - Người dùng có thể trò chuyện trực tiếp với "Dược sĩ ảo NutraWell" để mô tả các triệu chứng sức khỏe hiện tại (ví dụ: *"Tôi bị đau vai gáy và mất ngủ"* hoặc *"Sản phẩm nào hỗ trợ sáng mắt cho người làm việc máy tính nhiều"*).
   - **Cơ chế RAG (Retrieval-Augmented Generation):** AI sẽ tiếp nhận câu hỏi, kết nối với kho dữ liệu sản phẩm thực tế của hệ thống để phân tích, đưa ra lời khuyên khoa học về lối sống kèm theo khuyến nghị chính xác từ 1 đến 3 sản phẩm phù hợp đang có trong kho của nhà thuốc.
   - Hạn chế tối đa hiện tượng "ảo tưởng AI" (Hallucination), cam kết không tự bịa đặt các sản phẩm không có thật ngoài danh mục NutraWell.

4. **Thiết lập Hồ sơ Sức khỏe Cá nhân (Health Profile & Score):**
   - Cho phép người dùng khai báo thông tin sinh trắc học cá nhân theo từng bước (Multi-step Form) bao gồm: Tuổi, Giới tính, Chiều cao, Cân nặng, Tiền sử bệnh lý, Dị ứng thuốc, Thói quen sinh hoạt và Mục tiêu sức khỏe cải thiện.
   - **Điểm sức khỏe (Health Score Ring):** Hệ thống tự động tính toán chỉ số sức khỏe tổng quan của người dùng dưới dạng biểu đồ vòng tròn và lưu trữ lịch sử đánh giá.
   - **Kế hoạch bổ sung dinh dưỡng (AI Health Supplement Plan):** AI tự động phân tích hồ sơ và đưa ra lộ trình khuyến nghị các nhóm dưỡng chất cần bổ sung hàng ngày kèm theo danh sách sản phẩm thích hợp.

5. **Quản lý Giỏ hàng (Real-time Shopping Cart):**
   - Cho phép thêm sản phẩm vào giỏ hàng từ trang danh sách hoặc trang chi tiết.
   - Đồng bộ trạng thái số lượng sản phẩm trong giỏ hàng theo thời gian thực (xử lý qua bộ nhớ đệm Redis để tối ưu hóa hiệu năng).
   - Áp dụng mã giảm giá (Promo Code/Coupon) đi kèm hiệu ứng pháo hoa chúc mừng (Confetti) khi áp dụng thành công.
   - Hiển thị thanh tiến trình khuyến mãi (ví dụ: *"Mua thêm 50,000đ để được miễn phí vận chuyển"*).

6. **Quy trình Thanh toán đa bước (Multi-step Checkout):**
   - Bước 1: Nhập và xác nhận thông tin giao nhận hàng (Họ tên, Số điện thoại nhận hàng, Địa chỉ chi tiết).
   - Bước 2: Lựa chọn phương thức vận chuyển và thanh toán (Thanh toán khi nhận hàng COD, Chuyển khoản ngân hàng trực tiếp, Ví điện tử Momo, VNPAY, Thẻ tín dụng).
   - Bước 3: Xem tóm tắt đơn hàng và xác nhận thanh toán. Tích hợp Sandbox cổng thanh toán trực tuyến để giả lập giao dịch an toàn.

7. **Quản lý Đơn hàng cá nhân:**
   - Theo dõi danh sách đơn hàng đã đặt kèm trạng thái xử lý tương ứng thông qua Timeline (Chờ xác nhận -> Đang xử lý -> Đang giao -> Đã giao -> Đã hủy).
   - Đánh giá sản phẩm đã mua (Star Rating từ 1-5 sao) và viết phản hồi y khoa, hỗ trợ tính năng AI viết hộ đánh giá sản phẩm nhanh chóng, khách quan.
   - Lưu trữ danh mục sản phẩm yêu thích (Wishlist) để mua lại trong tương lai.

---

###### B. Đối với phân hệ Quản trị viên (Admin)
Phân hệ Quản trị viên cung cấp các công cụ kiểm soát, quản lý toàn bộ vòng đời sản phẩm, luồng hàng hóa trong kho, điều phối đơn hàng và phân tích tối ưu hóa kinh doanh.

1. **Dashboard thống kê và Phân tích nghiệp vụ thông minh (Admin Dashboard):**
   - Cung cấp các biểu đồ động trực quan (sử dụng thư viện Recharts) thống kê về Doanh thu (Revenue Chart), số lượng Đơn hàng theo trạng thái (Orders Chart), tổng số sản phẩm và số lượng người dùng hoạt động.
   - **Tùy biến giao diện (Dashboard Grid Layout):** Cho phép admin kéo thả, sắp xếp lại vị trí các widget thống kê trên màn hình theo sở thích cá nhân.
   - **AI Insights:** Trích xuất tự động các báo cáo dưới dạng văn bản tóm tắt từ AI (ví dụ: *"Doanh thu tuần này tăng 15% nhờ dòng sản phẩm Vitamin C, nhóm hàng bổ não đang có xu hướng tăng mua"*).

2. **Quản lý Sản phẩm (Product Lifecycle Management):**
   - Thực hiện đầy đủ các chức năng CRUD (Thêm, Đọc, Sửa, Xóa) thông tin sản phẩm: Tên sản phẩm, Slug (đường dẫn thân thiện), Danh mục, Giá bán lẻ, Giá gốc (Original Price), Hướng dẫn sử dụng và Điểm chất lượng AI.
   - Áp dụng cơ chế **Xóa mềm (Soft Delete)** để đảm bảo tính toàn vẹn dữ liệu đơn hàng cũ và cho phép **Khôi phục (Restore)** sản phẩm khi cần thiết.
   - **AI SEO Description Generator:** Hỗ trợ tính năng viết mô tả sản phẩm chuẩn SEO tự động bằng AI chỉ từ thông tin tên sản phẩm và danh mục do admin cung cấp.

3. **Quản lý Kho hàng theo Lô sản xuất và Hạn sử dụng (Inventory & Lot Management):**
   - Quản lý sản phẩm tồn kho chi tiết đến từng Lô sản xuất (Lot Number) đi kèm ngày sản xuất (Manufacture Date) và hạn sử dụng (Expiry Date).
   - **Tính toán rủi ro hết hạn (Expiry Risk Matrix):** Thuật toán tự động xếp hạng rủi ro lô hàng dựa trên số ngày còn lại đến hạn dùng:
     - **Critical (Nguy kịch):** Còn lại $\le 30$ ngày.
     - **High (Cao):** Còn lại $\le 90$ ngày.
     - **Medium (Trung bình):** Còn lại $\le 180$ ngày.
     - **Low (Thấp):** Còn lại $> 180$ ngày.
   - **Xử lý nhanh hàng cận hạn (Clearance Modal):** Khi phát hiện các lô hàng có mức rủi ro *Critical* hoặc *High*, hệ thống cung cấp nút thao tác nhanh để Admin thiết lập chiến dịch thanh lý (giảm giá sâu hoặc gom nhóm bán Flash Sale) nhằm đẩy hàng trước khi hết hạn.

4. **Quản lý Đơn hàng chuyên sâu (Order Processing):**
   - Hiển thị danh sách toàn bộ đơn hàng của hệ thống có phân trang (Pagination) và hỗ trợ tìm kiếm nhanh theo mã đơn hàng, tên khách hàng hoặc lọc trạng thái đơn hàng.
   - Cập nhật trạng thái đơn hàng (PENDING -> PROCESSING -> SHIPPED -> DELIVERED -> CANCELLED).
   - Hệ thống tự động kích hoạt tiến trình gửi email thông báo trạng thái đơn hàng (Email Service) cho khách hàng mỗi khi trạng thái đơn được thay đổi.
   - **Chỉ số rủi ro đơn hàng (Risk Score Indicator):** Đánh giá mức độ rủi ro của đơn hàng (ví dụ: rủi ro bùng hàng dựa trên lịch sử mua sắm của tài khoản).
   - Hỗ trợ in hóa đơn, in phiếu giao hàng nhanh dưới dạng xem trước (Print Preview Modal).

5. **Quản lý Marketing & Chiến dịch khuyến mãi:**
   - Quản lý Banner quảng cáo: CRUD các banner hiển thị ngoài trang chủ, thứ tự xuất hiện và cấu hình màu chủ đạo banner.
   - **Quản lý Flash Sale:** Thiết lập các chiến dịch Flash Sale theo khung giờ bắt đầu/kết thúc và tỷ lệ phần trăm chiết khấu cho từng sản phẩm cụ thể.
   - **Dự báo chiến dịch tiếp thị (AI Campaign Suggestion & Prediction):** AI hỗ trợ gợi ý các chiến dịch marketing phù hợp dựa trên dữ liệu sản phẩm cận hạn trong kho, đồng thời tính toán dự báo các chỉ số hiệu suất như: Doanh thu kỳ vọng, lượng khách hàng tiếp cận và tỷ lệ hoàn vốn đầu tư (ROI).

6. **Quản lý Người dùng và Phân quyền:**
   - Xem danh sách và tìm kiếm người dùng trong hệ thống.
   - Phân quyền tài khoản (chuyển đổi giữa tài khoản người dùng thường `ROLE_USER` và tài khoản quản trị `ROLE_ADMIN`).
   - Khóa (Deactivate) tài khoản người dùng vi phạm quy chế hoạt động của hệ thống (chuyển trạng thái sang `INACTIVE`) và mở khóa lại khi cần.

---

##### 1.2.2 Yêu cầu phi chức năng (Non-functional Requirements)
Bên cạnh các yêu cầu nghiệp vụ trực tiếp, hệ thống NutraWell phải đảm bảo các tiêu chí kỹ thuật nghiêm ngặt về mặt kiến trúc, hiệu năng, bảo mật và trải nghiệm người dùng để vận hành ổn định trong môi trường thực tế.

| Thuộc tính phi chức năng | Tiêu chuẩn đặc tả kỹ thuật của hệ thống |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------|
| **1. Hiệu năng (Performance)** | - Thời gian tải trang ban đầu (First Contentful Paint - FCP) dưới 1.5 giây nhờ cơ chế Server-side Rendering (SSR) của Next.js.<br>- Thời gian phản hồi của các API nghiệp vụ thông thường trên Spring Boot phải dưới 500ms.<br>- **Kiểm soát độ trễ AI (AI Latency Mitigation):** Do thời gian xử lý ngôn ngữ tự nhiên của Gemini API thường mất từ 1.5 - 3 giây, phía Frontend phải áp dụng kỹ thuật **Debounce** (trì hoãn gửi request khi người dùng nhập liệu) và hiển thị **Skeleton Loading** cùng **Micro-animations** để duy trì trải nghiệm liền mạch, tránh tạo cảm giác ứng dụng bị đóng băng.<br>- Sử dụng **Redis Caching** để lưu trữ thông tin sản phẩm tĩnh, session người dùng giúp giảm tải truy vấn trực tiếp vào database. |
| **2. Khả năng mở rộng & Chịu tải (Scalability & Reliability)** | - Thiết kế theo mô hình **Cloud-Native Containerization** thông qua Docker. Các dịch vụ Frontend, Backend-Java, AI-Service và Database được tách biệt hoàn toàn vào các container riêng biệt.<br>- **Cô lập tài nguyên (Resource Isolation):** Cổng Admin Service và User Service được cấu hình chạy trên hai luồng độc lập qua NGINX Reverse Proxy. Trong trường hợp hệ thống khách hàng bị quá tải lượng truy cập đột biến (DDoS), luồng quản trị của Admin vẫn được đảm bảo thông suốt để xử lý đơn hàng và vận hành kho hàng.<br>- Hệ thống đảm bảo tính sẵn sàng hoạt động (Availability) đạt tối thiểu 99.9%. |
| **3. Bảo mật thông tin (Security)** | - Xác thực bằng giao thức **JWT (JSON Web Token)**. Token được lưu trữ trong Cookie cấu hình thuộc tính `HttpOnly` và `Secure` để ngăn chặn triệt để nguy cơ tấn công đánh cắp phiên đăng nhập qua mã độc XSS (Cross-Site Scripting).<br>- Mã hóa một chiều mật khẩu người dùng lưu trong cơ sở dữ liệu bằng thuật toán **BCrypt** độ phức tạp cao.<br>- Thiết lập tường lửa cổng vào thông qua **NGINX Reverse Proxy**, cấu hình chặn toàn bộ truy cập trực tiếp từ bên ngoài vào các cổng API nội bộ (ví dụ: chặn truy cập trực tiếp cổng 8080 của Java hay 6379 của Redis), chỉ mở duy nhất cổng tiêu chuẩn 80/443 ra internet.<br>- Áp dụng kiểm tra kiểu dữ liệu chặt chẽ bằng TypeScript ở Frontend và Validation Annotations ở Backend để phòng chống lỗi bảo mật SQL Injection và Input Manipulation. |
| **4. Tính khả dụng & Trải nghiệm (Usability)** | - Thiết kế giao diện tuân thủ chuẩn responsive, hiển thị tối ưu trên nhiều kích thước màn hình (Mobile, Tablet, Desktop).<br>- Màu sắc giao diện thiết kế theo tông chủ đạo chuẩn Y tế & Dược phẩm (màu Xanh Emerald `#10B981`, màu Cyan `#06B6D4` phối cùng Slate xám đậm `#0F172A`).<br>- Hỗ trợ các chỉ dẫn lỗi rõ ràng khi người dùng nhập sai dữ liệu trong form checkout hoặc form đăng ký.<br>- Các nút thao tác quan trọng có hiệu ứng hover phản hồi ngay lập tức để tăng tính tương tác. |
| **5. Tính toàn vẹn dữ liệu (Data Integrity)** | - Hệ thống phải đảm bảo tính nhất quán dữ liệu giữa số lượng sản phẩm thực tế trong các lô hàng (`ProductLot`) và số lượng hiển thị trên trang chi tiết sản phẩm khách hàng.<br>- **Ràng buộc hạn sử dụng:** Logic nghiệp vụ ở tầng Backend bắt buộc phải tự động loại bỏ hoặc không hiển thị các sản phẩm có lô hàng đã hết hạn (`expiry_date` < ngày hiện tại) ra trang chủ của người dùng, đảm bảo an toàn tuyệt đối cho người tiêu dùng.<br>- Đảm bảo toàn vẹn dữ liệu đơn hàng (không được phép xóa cứng đơn hàng đã thanh toán thành công, thay vào đó sử dụng các cờ trạng thái giao dịch). |
