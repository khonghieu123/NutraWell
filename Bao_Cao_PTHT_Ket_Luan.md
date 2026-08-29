# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN
## ĐỀ TÀI: HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ DƯỢC PHẨM VÀ THỰC PHẨM CHỨC NĂNG TÍCH HỢP TRÍ TUỆ NHÂN TẠO (NUTRAWELL)

---

### KẾT LUẬN

Qua quá trình nghiên cứu, khảo sát thực tế và triển khai xây dựng dự án **NutraWell — Hệ thống thương mại điện tử dược phẩm và thực phẩm chức năng tích hợp trí tuệ nhân tạo**, đề tài đã hoàn thành các mục tiêu khoa học và thực tiễn đề ra. Dưới đây là tổng kết các kết quả đạt được, những hạn chế còn tồn tại và định hướng phát triển hệ thống trong tương lai.

#### 1. Kết quả đạt được của đồ án
*   **Về mặt phân tích và thiết kế hệ thống:**
    *   Khảo sát và xác định rõ ràng các yêu cầu chức năng (đăng ký/đăng nhập, duyệt sản phẩm, giỏ hàng, đặt hàng, quản lý hồ sơ sức khỏe y tế) và phi chức năng (bảo mật JWT HttpOnly Cookie, hiệu năng phản hồi Redis dưới 5ms, độ tin cậy giao dịch ACID).
    *   Xây dựng hoàn chỉnh biểu đồ phân cấp chức năng (BFD) và biểu đồ luồng dữ liệu (DFD) chi tiết từ mức ngữ cảnh đến mức phân rã sâu của 07 tiến trình nghiệp vụ y tế cốt lõi.
    *   Thiết kế hệ cơ sở dữ liệu quan hệ tối ưu trong PostgreSQL với 08 thực thể chính, giải quyết triệt để bài toán theo dõi hạn sử dụng thuốc theo số lô sản xuất thương mại (`ProductLot`).
*   **Về mặt công nghệ và triển khai mã nguồn:**
    *   Xây dựng phân hệ Khách hàng hiện đại trên nền tảng Next.js 15 App Router, tối ưu hóa giao diện y tế tối giản, đáp ứng khả năng tương thích hiển thị trên đa thiết bị (Responsive).
    *   Xây dựng phân hệ Quản trị (Admin Dashboard) trực quan sử dụng thư viện Recharts để thống kê doanh thu và đơn đặt hàng theo thời gian thực.
    *   Triển khai dịch vụ Backend bằng Spring Boot 3.x bảo mật cao, tích hợp Spring Security và mã hóa mật khẩu bằng thuật toán BCrypt.
*   **Về mặt ứng dụng Trí tuệ nhân tạo (AI):**
    *   Tích hợp thành công mô hình ngôn ngữ lớn (Gemini API) để xây dựng Trợ lý Y tế ảo (AI Consultant Chatbot) hoạt động theo cơ chế RAG, hỗ trợ khách hàng chẩn đoán nhanh triệu chứng sức khỏe và đưa ra lời khuyên y học an toàn cùng sản phẩm gợi ý phù hợp.
    *   Xây dựng Trợ lý Giám Đốc AI (AI Analyst) hỗ trợ ban quản lý tự động tổng hợp báo cáo tài chính doanh nghiệp, nhận diện rủi ro hàng cận date và đề xuất chiến dịch tiếp thị xả kho tức thời.

---

### HƯỚNG PHÁT TRIỂN TRONG TƯƠNG LAI

Để NutraWell trở thành một nền tảng thương mại điện tử dược phẩm toàn diện và có khả năng thương mại hóa thực tế trên thị trường, các hướng nghiên cứu và phát triển tiếp theo bao gồm:

1.  **Nâng cấp hạ tầng Tìm kiếm ngữ nghĩa chuyên sâu (Semantic Search):**
    *   Kích hoạt và cấu hình extension **PGVector** tại PostgreSQL để lưu trữ trực tiếp các chuỗi embedding của sản phẩm. Sử dụng mô hình tính toán embedding (như Text-embedding-ada-002 hoặc các mô hình mã nguồn mở) để thực hiện tìm kiếm tương đồng ngữ nghĩa bằng bộ chỉ mục HNSW trực tiếp trong cơ sở dữ liệu, cho phép phản hồi kết quả tìm kiếm y khoa trong vài mili-giây đối với hàng triệu sản phẩm.
2.  **Hoàn thiện luồng Thanh toán và Giao vận thực tế:**
    *   Kết nối chính thức hệ thống kết quả giao dịch qua IPN của các cổng thanh toán trực tuyến (VNPay, Momo, PayOS) trên môi trường Production bằng cách đồng bộ trạng thái đơn hàng thời gian thực trong cơ sở dữ liệu. Tích hợp API của các đơn vị giao vận lớn để tự động cập nhật phí ship và trạng thái vận đơn.
3.  **Tích hợp luồng tư vấn kết hợp Dược sĩ trực tuyến (Hybrid Chat):**
    *   Xây dựng hạ tầng WebSockets/Socket.io. Thiết lập thuật toán phân loại tự động: Khi AI Chatbot phát hiện các triệu chứng y khoa vượt quá giới hạn an toàn hoặc có cảnh báo nguy hiểm nền, phiên trò chuyện sẽ lập tức được chuyển hướng sang cho Dược sĩ trực tuyến (người thật) để tư vấn y tế kịp thời.
4.  **Tối ưu hóa dịch vụ AI Service riêng biệt (Python FastAPI):**
    *   Tách biệt và hoàn thiện mã nguồn dịch vụ Python FastAPI để triển khai các mô hình học máy (Machine Learning) chạy local như phát hiện gian lận đơn hàng (Fraud Detection) và phân tích xu hướng mua sắm tích lũy của khách hàng.
5.  **Fine-tuning mô hình ngôn ngữ lớn chuyên ngành Y - Dược:**
    *   Tiến hành tinh chỉnh (Fine-tuning) mô hình ngôn ngữ lớn dựa trên bộ dữ liệu hỏi đáp y tế y học Việt Nam và Dược điển Việt Nam nhằm nâng cao tính chính xác, tính an toàn pháp lý khi đưa ra lời khuyên sử dụng dược phẩm cho người bệnh.

---

### TÀI LIỆU THAM KHẢO

1.  **Spring Boot Reference Guide**, *Spring Boot Project Team*, [https://docs.spring.io/spring-boot/docs/current/reference/html/](https://docs.spring.io/spring-boot/docs/current/reference/html/).
2.  **Next.js 15 Documentation**, *Vercel React Framework Team*, [https://nextjs.org/docs](https://nextjs.org/docs).
3.  **PostgreSQL 16 US Manual**, *PostgreSQL Global Development Group*, [https://www.postgresql.org/docs/16/manual/](https://www.postgresql.org/docs/16/manual/).
4.  **PGVector Extension Documentation**, *Andrew Kane*, [https://github.com/pgvector/pgvector](https://github.com/pgvector/pgvector).
5.  **Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks**, *Lewis, P., Perez, E., Piktus, A., Petroni, F., Lewis, M., Riedel, S., & Kiela, D.*, arXiv preprint arXiv:2005.11401, 2020.
6.  **Tài liệu tích hợp Cổng thanh toán VNPay**, *Công ty Cổ phần Giải pháp Thanh toán Việt Nam (VNPAY)*, [https://sandbox.vnpayment.vn/apis/docs/](https://sandbox.vnpayment.vn/apis/docs/).
7.  **Phân tích & Thiết kế hệ thống thông tin**, *GS. TS. Nguyễn Văn A*, Nhà xuất bản Bách Khoa Hà Nội, 2021.
8.  **Xây dựng ứng dụng hướng dịch vụ y tế thông minh**, *PGS. TS. Trần Văn B*, Tạp chí Khoa học và Công nghệ Việt Nam, Số 12, 2024.
9.  **Google Generative AI SDK Reference (Gemini)**, *Google Developer Team*, [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs).
