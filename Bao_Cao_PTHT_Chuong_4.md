# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN
## ĐỀ TÀI: HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ DƯỢC PHẨM VÀ THỰC PHẨM CHỨC NĂNG TÍCH HỢP TRÍ TUỆ NHÂN TẠO (NUTRAWELL)

---

### CHƯƠNG IV: CÀI ĐẶT VÀ HƯỚNG DẪN SỬ DỤNG

#### 4.1 Cài đặt Cơ sở dữ liệu (CSDL)

Để hệ thống NutraWell vận hành chính xác với các tính năng liên quan đến bảo mật tài khoản, đồng bộ giỏ hàng và tư vấn y tế thông minh bằng AI, việc thiết lập cơ sở dữ liệu (PostgreSQL tích hợp PGVector và Redis) là điều kiện tiên quyết.

Dưới đây là đặc tả chi tiết và hướng dẫn các bước cài đặt hệ thống CSDL theo hai phương pháp phổ biến: Sử dụng Docker Containerization (Khuyến nghị cho triển khai nhanh) và Thiết lập thủ công (Local Installation).

##### 4.1.1 Yêu cầu chuẩn bị và các Extension cơ sở dữ liệu
CSDL chính của hệ thống chạy trên nền tảng **PostgreSQL 16**. Để phục vụ cho các thuật toán AI và bảo mật dữ liệu, cơ sở dữ liệu yêu cầu kích hoạt 3 Extensions hệ thống bắt buộc tại tệp khởi tạo `schema.sql`:
1.  `uuid-ossp`: Hỗ trợ sinh tự động các mã định danh dạng chuỗi UUID (Universally Unique Identifier) cho các phiên hội thoại tư vấn AI của khách hàng (`ai_conversations`).
2.  `vector`: Extension **PGVector** hỗ trợ cấu trúc dữ liệu kiểu vector (ví dụ: `vector(384)`) cho phép lưu trữ và tính toán khoảng cách cosine giữa các vector thể trạng sức khỏe (`health_embedding`) và vector mô tả sản phẩm (`embedding`), phục vụ cho chức năng Tìm kiếm ngữ nghĩa lai (Hybrid Semantic Search).
3.  `pg_trgm` (Trigram): Hỗ trợ tìm kiếm mờ (fuzzy search) và lập chỉ mục tối ưu hóa tốc độ tìm kiếm gợi ý tự động (auto-suggestions) khi khách hàng gõ từ khóa chưa hoàn chỉnh trên thanh tìm kiếm.

---

##### 4.1.2 Phương pháp 1: Cài đặt tự động qua Docker Compose (Khuyến nghị)
Đây là giải pháp tối ưu giúp đóng gói toàn bộ cấu hình CSDL, tránh xung đột phiên bản và không yêu cầu cài đặt cài đặt môi trường phức tạp trên máy vật lý.

1.  **Cấu trúc dịch vụ trong tệp `docker-compose.yml`:**
    Dịch vụ CSDL được cấu hình tự động ánh xạ cổng kết nối và khởi tạo dữ liệu mẫu thông qua phân đoạn mã nguồn sau:
    ```yaml
    postgres:
      image: pgvector/pgvector:pg16 # Sử dụng bản PostgreSQL 16 đã tích hợp sẵn PGVector
      container_name: ecommerce-postgres
      environment:
        - POSTGRES_DB=ecommerce
        - POSTGRES_USER=postgres
        - POSTGRES_PASSWORD=postgres
      ports:
        - "5433:5432" # Ánh xạ cổng 5432 của container ra cổng 5433 của máy Host để tránh trùng cổng 5432 mặc định nếu có
      volumes:
        - postgres_data:/var/lib/postgresql/data # Volume ghi nhớ dữ liệu bền vững
        - ./init-db:/docker-entrypoint-initdb.d:ro # Tự động chạy script tạo bảng tại thư mục init-db khi khởi tạo
      healthcheck:
        test: [ "CMD-SHELL", "pg_isready -U postgres -d ecommerce" ] # Kiểm tra trạng thái sẵn sàng
        interval: 10s
        timeout: 5s
        retries: 10
      restart: unless-stopped
      networks:
        - internal
    ```

2.  **Các bước khởi chạy dịch vụ CSDL:**
    *   **Bước 1:** Khởi động ứng dụng Docker Desktop trên máy tính.
    *   **Bước 2:** Mở cửa sổ Terminal (PowerShell hoặc Command Prompt) tại thư mục gốc của dự án (`D:\PTHTTTDT`).
    *   **Bước 3:** Chạy lệnh khởi động riêng biệt hai dịch vụ CSDL (PostgreSQL và Redis) ở chế độ chạy ngầm (`-d`):
        ```powershell
        docker compose up postgres redis -d
        ```
    *   **Bước 4:** Kiểm tra trạng thái hoạt động của các container CSDL để đảm bảo chúng đã ở trạng thái `healthy`:
        ```powershell
        docker compose ps
        ```
        *Kết quả mong đợi:* Container `ecommerce-postgres` hiển thị trạng thái `Up (healthy)` và cổng `0.0.0.0:5433->5432/tcp`. Container `ecommerce-redis` hiển thị trạng thái `Up (healthy)` và cổng `0.0.0.0:6379->6379/tcp`.

---

##### 4.1.3 Phương pháp 2: Cài đặt thủ công trực tiếp trên máy Local (Windows)
Trong trường hợp lập trình viên muốn chạy trực tiếp PostgreSQL và không sử dụng container, các bước cài đặt được thực hiện tuần tự như sau:

1.  **Cài đặt PostgreSQL 16 và PGVector Extension:**
    *   *Bước 1:* Tải bộ cài đặt PostgreSQL 16 cho Windows từ trang chủ của PostgreSQL. Khởi chạy tệp tin `.exe` và tiến hành cài đặt với mật khẩu tài khoản quản trị `postgres` là `postgres`.
    *   *Bước 2:* Cài đặt Extension `pgvector`. Do Windows chưa tích hợp sẵn trình biên dịch cho pgvector, lập trình viên tải phiên bản DLL đã biên dịch sẵn tương thích với PostgreSQL 16 hoặc tải mã nguồn pgvector từ GitHub về biên dịch thông qua công cụ C++ của Visual Studio (MSVC) bằng lệnh:
        ```powershell
        nmake /f Makefile.win
        nmake /f Makefile.win install
        ```
        Đảm bảo các tệp tin `vector.dll` được sao chép vào thư mục `lib/` của PostgreSQL và tệp tin SQL định nghĩa extension được đặt trong thư mục `share/extension/`.

2.  **Khởi tạo cơ sở dữ liệu và Chạy script cấu trúc bảng (`schema.sql`):**
    *   *Bước 1:* Mở ứng dụng quản trị CSDL trực quan **pgAdmin 4** (được cài đặt cùng PostgreSQL) hoặc kết nối qua dòng lệnh `psql`.
    *   *Bước 2:* Tạo một cơ sở dữ liệu mới có tên là `ecommerce`.
    *   *Bước 3:* Nhấp chuột phải vào CSDL `ecommerce`, chọn **Query Tool** và thực hiện chạy lần lượt các lệnh kích hoạt Extension và tạo cấu trúc các bảng dữ liệu từ tệp `D:\PTHTTTDT\init-db\schema.sql`.
    *   *Lưu ý chạy bằng CLI:* Lập trình viên cũng có thể thực hiện chạy tệp khởi tạo nhanh chóng thông qua Command Prompt bằng lệnh:
        ```cmd
        psql -U postgres -d ecommerce -f "D:\PTHTTTDT\init-db\schema.sql"
        ```
        *(Nhập mật khẩu `postgres` khi được yêu cầu để hoàn tất việc nhập cấu trúc bảng).*

---

##### 4.1.4 Cấu hình kết nối CSDL tại Backend (Spring Boot)
Sau khi CSDL đã được khởi chạy thành công trên cổng kết nối tương ứng, ứng dụng Java Spring Boot thực hiện kết nối và xác thực thông qua việc đọc các tham số cấu hình trong tệp `.env` hoặc `application.properties`.

*   **Tham số cấu hình kết nối chuẩn:**
    ```properties
    # URL kết nối JDBC tới cơ sở dữ liệu PostgreSQL (Sử dụng cổng 5433 nếu kết nối từ máy local ra cổng map của Docker)
    SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/ecommerce
    
    # Tài khoản xác thực truy cập cơ sở dữ liệu
    SPRING_DATASOURCE_USERNAME=postgres
    SPRING_DATASOURCE_PASSWORD=postgres
    
    # Cấu hình Hibernate tự động kiểm tra cấu trúc bảng dữ liệu (chỉ kiểm tra sự tồn tại, không ghi đè cấu trúc)
    SPRING_JPA_HIBERNATE_DDL_AUTO=validate
    SPRING_JPA_SHOW_SQL=false
    
    # Cấu hình kết nối cơ sở dữ liệu đệm Redis
    SPRING_DATA_REDIS_HOST=localhost
    SPRING_DATA_REDIS_PORT=6379
    ```

Khi Backend Spring Boot được khởi chạy, lớp `DataSeeder.java` sẽ tự động thực hiện truy vấn kiểm tra xem bảng `users` đã có dữ liệu tài khoản quản trị viên và tài khoản người dùng mặc định hay chưa. Nếu bảng trống, hệ thống sẽ tự động chèn (seed) dữ liệu tài khoản và tạo các sản phẩm dược phẩm mẫu cùng các lô hàng có hạn dùng cụ thể để hệ thống sẵn sàng vận hành ngay lập tức.
