# 🏥 NutraWell — Hướng Dẫn Build & Chạy Dự Án

> **Dự án:** NutraWell — Hệ thống thương mại điện tử thực phẩm chức năng  
> **Phiên bản:** Tháng 5/2026  
> **Tác giả:** Nhóm phát triển NutraWell

---

## 📋 Mục Lục

1. [Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
2. [Cấu trúc dự án](#2-cấu-trúc-dự-án)
3. [Cách 1 — Chạy bằng Docker (Khuyến nghị)](#3-cách-1--chạy-bằng-docker-khuyến-nghị)
4. [Cách 2 — Chạy thủ công trên máy local](#4-cách-2--chạy-thủ-công-trên-máy-local)
5. [Tài khoản mặc định](#5-tài-khoản-mặc-định)
6. [Khắc phục sự cố thường gặp](#6-khắc-phục-sự-cố-thường-gặp)

---

## 1. Yêu Cầu Hệ Thống

### Chạy bằng Docker (Cách 1)
| Phần mềm | Phiên bản tối thiểu |
|-----------|---------------------|
| Docker Desktop | 4.x trở lên |
| Docker Compose | v2 (đi kèm Docker Desktop) |

### Chạy thủ công (Cách 2)
| Phần mềm | Phiên bản tối thiểu | Ghi chú |
|-----------|---------------------|---------|
| **Java JDK** | **17** | ⚠️ Bắt buộc Java 17+, KHÔNG hỗ trợ Java 8 |
| Node.js | 18+ (khuyến nghị 22) | Cho frontend Next.js |
| PostgreSQL | 16 | Cơ sở dữ liệu chính |
| Redis | 7 | Bộ nhớ đệm |

---

## 2. Cấu Trúc Dự Án

```
PTHTTTDT/
├── frontend/          ← Next.js 15 (Giao diện người dùng)
├── backend-java/      ← Spring Boot 4 (API RESTful + JWT Auth)
├── ai-service/        ← FastAPI Python (Dịch vụ AI — tùy chọn)
├── nginx/             ← Cấu hình Reverse Proxy
├── init-db/           ← Script khởi tạo Database
├── docker-compose.yml ← Cấu hình Docker cho toàn bộ hệ thống
└── .env               ← Biến môi trường
```

---

## 3. Cách 1 — Chạy Bằng Docker (Khuyến Nghị)

Đây là cách đơn giản nhất, chỉ cần **1 lệnh duy nhất**.

### Bước 1: Mở Terminal tại thư mục gốc dự án

```powershell
cd D:\PTHTTTDT
```

### Bước 2: Build và khởi chạy toàn bộ hệ thống

```powershell
docker compose up --build
```

> ⏳ Lần đầu tiên sẽ mất **5–10 phút** để tải dependencies. Các lần sau sẽ nhanh hơn nhờ cache.

### Bước 3: Truy cập giao diện

| Dịch vụ | URL | Ghi chú |
|---------|-----|---------|
| 🌐 **Giao diện chính** | http://localhost | Qua Nginx reverse proxy |
| 🔧 Frontend trực tiếp | http://localhost:3000 | Next.js dev server |
| 📡 Backend API | http://localhost:8080 | Spring Boot API |
| 🗄️ PostgreSQL | localhost:5433 | username: `postgres`, password: `postgres` |
| 📮 Redis | localhost:6379 | Không cần mật khẩu |

### Dừng hệ thống

```powershell
docker compose down
```

### Build lại sau khi sửa code

```powershell
# Build lại frontend
docker compose build frontend --no-cache

# Build lại backend
docker compose build backend-java --no-cache

# Build lại cả hai
docker compose build frontend backend-java --no-cache

# Sau đó khởi chạy lại
docker compose up
```

---

## 4. Cách 2 — Chạy Thủ Công Trên Máy Local

Phương pháp này phù hợp khi bạn muốn **debug từng service riêng lẻ**.

### ⚠️ Điều kiện tiên quyết

PostgreSQL và Redis phải đang chạy. Nếu chưa có, khởi chạy chúng bằng Docker:

```powershell
cd D:\PTHTTTDT
docker compose up postgres redis -d
```

---

### Bước 1: Khởi chạy Backend (Spring Boot)

```powershell
cd D:\PTHTTTDT\backend-java
```

**⚠️ QUAN TRỌNG:** Phải set `JAVA_HOME` sang Java 17 trước khi chạy:

```powershell
# PowerShell — Set Java 17 và chạy backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
.\mvnw spring-boot:run
```

> Đợi cho đến khi thấy dòng:
> ```
> Started BackendJavaApplication in XX seconds
> ```
> Backend sẽ chạy trên **http://localhost:8080**

---

### Bước 2: Khởi chạy Frontend (Next.js)

Mở **một terminal mới** (giữ terminal backend đang chạy):

```powershell
cd D:\PTHTTTDT\frontend

# Cài dependencies (chỉ cần chạy lần đầu hoặc khi thêm thư viện mới)
npm install

# Khởi chạy dev server
npm run dev
```

> Frontend sẽ chạy trên **http://localhost:3000**

---

### Bước 3: Mở giao diện

Mở trình duyệt và truy cập:

```
http://localhost:3000
```

Để vào trang đăng nhập:
```
http://localhost:3000/auth/login
```

---

## 5. Tài Khoản Mặc Định

Hệ thống tự động tạo các tài khoản sau khi khởi chạy lần đầu:

| Vai trò | Email | Mật khẩu | Chuyển hướng sau đăng nhập |
|---------|-------|-----------|---------------------------|
| 👨‍💼 **Quản trị viên** | `admin@nutrawell.com` | `admin123` | `/admin/dashboard` |
| 👤 **Người dùng** | `user@nutrawell.com` | `user1234` | `/` (Trang chủ) |

---

## 6. Khắc Phục Sự Cố Thường Gặp

### ❌ Lỗi: "Không thể kết nối đến máy chủ"

**Nguyên nhân:** Backend Spring Boot chưa được khởi chạy.

**Cách sửa:**
1. Kiểm tra terminal backend — đảm bảo có dòng `Started BackendJavaApplication`
2. Nếu chưa chạy, mở terminal và chạy:
   ```powershell
   cd D:\PTHTTTDT\backend-java
   $env:JAVA_HOME="C:\Program Files\Java\jdk-17"
   .\mvnw spring-boot:run
   ```

---

### ❌ Lỗi: "class file has wrong version 61.0, should be 52.0"

**Nguyên nhân:** Đang dùng Java 8 thay vì Java 17.

**Cách sửa:**
```powershell
# Kiểm tra phiên bản Java hiện tại
java -version

# Nếu hiện Java 8, set lại JAVA_HOME:
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
```

**Sửa vĩnh viễn (khuyến nghị):**
1. Mở **System Properties** → **Environment Variables**
2. Tìm biến `JAVA_HOME`, sửa giá trị thành `C:\Program Files\Java\jdk-17`
3. Trong biến `Path`, đảm bảo `%JAVA_HOME%\bin` nằm **trước** các đường dẫn Java khác
4. Khởi động lại terminal

---

### ❌ Lỗi: "Email hoặc mật khẩu không đúng" (dù nhập đúng)

**Nguyên nhân:** Tài khoản seed từ phiên bản cũ, mật khẩu BCrypt hash bị lỗi thời.

**Cách sửa:** Khởi chạy lại backend — `DataSeeder` sẽ tự động phát hiện và cập nhật lại mật khẩu.

---

### ❌ Lỗi: PostgreSQL hoặc Redis không kết nối được

**Cách sửa:**
```powershell
cd D:\PTHTTTDT

# Khởi chạy riêng database
docker compose up postgres redis -d

# Kiểm tra trạng thái
docker compose ps
```

---

### ❌ Frontend bị lỗi khi `npm run dev`

**Cách sửa:**
```powershell
cd D:\PTHTTTDT\frontend

# Xóa cache và cài lại
Remove-Item -Recurse -Force node_modules, .next
npm install
npm run dev
```

---

## 📌 Ghi Nhớ Nhanh

```
┌─────────────────────────────────────────────────────┐
│  CHẠY BẰNG DOCKER (1 lệnh duy nhất):               │
│                                                     │
│    cd D:\PTHTTTDT                                   │
│    docker compose up --build                        │
│    → Mở http://localhost                            │
│                                                     │
├─────────────────────────────────────────────────────┤
│  CHẠY THỦ CÔNG (2 terminal):                        │
│                                                     │
│  Terminal 1 — Backend:                              │
│    cd D:\PTHTTTDT\backend-java                      │
│    $env:JAVA_HOME="C:\Program Files\Java\jdk-17"   │
│    .\mvnw spring-boot:run                           │
│                                                     │
│  Terminal 2 — Frontend:                             │
│    cd D:\PTHTTTDT\frontend                          │
│    npm run dev                                      │
│    → Mở http://localhost:3000                       │
└─────────────────────────────────────────────────────┘
```
