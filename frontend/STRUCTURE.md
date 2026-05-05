# 📁 Mô Tả Cấu Trúc Thư Mục Frontend

> **Dự án**: NutraWell — Ứng dụng thương mại điện tử thực phẩm chức năng  
> **Framework**: Next.js 15 (App Router) + React 19 + TypeScript  
> **Styling**: TailwindCSS 3.4 + Framer Motion  
> **State Management**: Zustand + TanStack React Query

---

## 📂 Cấu Trúc Tổng Quan

```
frontend/
├── public/                    # Tài nguyên tĩnh (ảnh, icon)
├── src/
│   ├── app/                   # Routes & Pages (Next.js App Router)
│   ├── components/            # Components tái sử dụng
│   ├── data/                  # Dữ liệu mock giả lập
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Thư viện tiện ích
│   ├── store/                 # Zustand state stores
│   └── types/                 # TypeScript type definitions
├── .eslintrc.json             # Cấu hình ESLint
├── .gitignore                 # Danh sách file bị Git bỏ qua
├── components.json            # Cấu hình shadcn/ui
├── dockerfile                 # Docker multi-stage build
├── next.config.ts             # Cấu hình Next.js
├── package.json               # Dependencies & scripts
├── postcss.config.js          # Cấu hình PostCSS
├── tailwind.config.ts         # Cấu hình TailwindCSS
└── tsconfig.json              # Cấu hình TypeScript
```

---

## 📄 Các File Cấu Hình Gốc

### `package.json`
- **Chức năng**: Quản lý dependencies và scripts của dự án.
- **Scripts**: `dev` (chạy dev server), `build` (build production), `start` (khởi chạy production), `lint` (kiểm tra linting), `type-check` (kiểm tra kiểu TypeScript).
- **Dependencies chính**:
  - `next`, `react`, `react-dom` — Framework chính
  - `zustand` — Quản lý state toàn cục
  - `@tanstack/react-query` — Data fetching & caching
  - `@tanstack/react-table` — Bảng dữ liệu nâng cao
  - `framer-motion` — Animation & transition
  - `lucide-react` — Bộ icon SVG
  - `recharts` — Biểu đồ thống kê
  - `@radix-ui/*` — Bộ UI primitives (dialog, dropdown, select, tabs, tooltip, checkbox, switch, popover)
  - `class-variance-authority`, `clsx`, `tailwind-merge` — Tiện ích quản lý CSS classes
  - `react-grid-layout` — Layout kéo thả dạng grid

### `next.config.ts`
- **Chức năng**: Cấu hình Next.js.
- **Nội dung**:
  - `output: 'standalone'` — Build độc lập phục vụ triển khai Docker
  - Cấu hình tối ưu hình ảnh (AVIF, WebP) với nhiều kích cỡ responsive
  - Cho phép load ảnh từ mọi hostname HTTPS
  - Tối ưu import `lucide-react` và `framer-motion` (tree-shaking)

### `tailwind.config.ts`
- **Chức năng**: Cấu hình hệ thống design TailwindCSS.
- **Nội dung**:
  - **Bảng màu tùy chỉnh**: Medical Emerald (`#10B981`), Electric Cyan (`#06B6D4`), Ice White (`#F8FAFC`), Deep Slate (`#0F172A`)
  - **Spacing**: Hệ thống grid 4px
  - **Border Radius**: Rounded card (24px), container (40px), button (24px) — phong cách bo tròn
  - **Glassmorphism**: Backdrop blur (16px, 32px), box shadow glass, inner-glow
  - **Animations**: Shimmer effect, spin chậm

### `dockerfile`
- **Chức năng**: Docker multi-stage build gồm 3 stages:
  1. **deps**: Cài đặt dependencies (`npm ci`)
  2. **builder**: Build ứng dụng Next.js
  3. **runner**: Chạy production với `node server.js` trên port 3000 (standalone output)

### `postcss.config.js`
- **Chức năng**: Cấu hình PostCSS cho TailwindCSS.

### `tsconfig.json`
- **Chức năng**: Cấu hình TypeScript compiler với path alias (`@/` → `./src/`).

### `components.json`
- **Chức năng**: Cấu hình shadcn/ui CLI — định nghĩa đường dẫn component, alias, style.

### `.eslintrc.json`
- **Chức năng**: Cấu hình ESLint kế thừa từ `next/core-web-vitals`.

---

## 📁 `public/` — Tài Nguyên Tĩnh

```
public/
├── banners/              # Thư mục chứa ảnh banner (hiện trống)
└── hero-product.png      # Ảnh sản phẩm chính hiển thị trên Hero section trang chủ
```

- **Chức năng**: Chứa các file tĩnh được serve trực tiếp (ảnh, favicon, etc.).
- `hero-product.png` — Ảnh minh họa sản phẩm chính dùng trong phần Hero của trang chủ.

---

## 📁 `src/app/` — Routes & Pages (Next.js App Router)

Next.js App Router sử dụng cấu trúc thư mục để định nghĩa routing tự động. Mỗi folder là một route, và file `page.tsx` là component hiển thị cho route đó.

### File gốc

| File | Chức năng |
|------|-----------|
| `layout.tsx` | **Root Layout** — Layout gốc của toàn bộ ứng dụng. Thiết lập `<html>`, `<body>`, font chữ, metadata SEO, và wrap app bằng Providers |
| `page.tsx` | **Trang chủ** (`/`) — Landing page chính với Hero section, Flash Sale, Benefits, Testimonials, AI Consultant Banner |
| `globals.css` | **CSS toàn cục** — Import TailwindCSS directives, định nghĩa CSS variables, custom scrollbar, animations toàn cục |

---

### 🛒 Trang Khách Hàng (Customer-facing)

#### `app/products/`
- **Route**: `/products`
- **File**: `page.tsx`, `layout.tsx`
- **Chức năng**: Trang danh sách sản phẩm với bộ lọc nâng cao, sắp xếp, phân trang. Hiển thị sản phẩm dạng grid/list view.

#### `app/products/[id]/`
- **Route**: `/products/:id`
- **File**: `page.tsx`
- **Chức năng**: Trang chi tiết sản phẩm — hiển thị gallery ảnh, thông tin sản phẩm, giá, đánh giá sao, mô tả, bảng thông tin AI, nút thêm vào giỏ hàng.

#### `app/cart/`
- **Route**: `/cart`
- **File**: `page.tsx`
- **Chức năng**: Trang giỏ hàng — hiển thị danh sách sản phẩm đã thêm, điều chỉnh số lượng, nhập mã khuyến mãi, tính tổng, gợi ý sản phẩm liên quan.

#### `app/checkout/`
- **Route**: `/checkout`
- **File**: `page.tsx`
- **Chức năng**: Trang thanh toán multi-step — nhập thông tin giao hàng, chọn phương thức thanh toán, xác nhận đơn hàng.

#### `app/wishlist/`
- **Route**: `/wishlist`
- **File**: `page.tsx`
- **Chức năng**: Trang danh sách yêu thích — hiển thị sản phẩm đã lưu, cho phép thêm vào giỏ hoặc xóa.

#### `app/orders/`
- **Route**: `/orders`
- **File**: `page.tsx`
- **Chức năng**: Trang lịch sử đơn hàng của khách — hiển thị danh sách đơn hàng, trạng thái, timeline, đánh giá AI.

#### `app/health-profile/`
- **Route**: `/health-profile`
- **File**: `page.tsx`
- **Chức năng**: Trang hồ sơ sức khỏe — form nhập thông tin sức khỏe nhiều bước, điểm sức khỏe (Health Score Ring), gợi ý kế hoạch bổ sung chất AI, lịch sử hồ sơ.

#### `app/info/[slug]/`
- **Route**: `/info/:slug`
- **File**: `page.tsx`
- **Chức năng**: Trang thông tin động — hiển thị các trang nội dung tĩnh theo slug (về chúng tôi, chính sách, hướng dẫn, etc.).

---

### 🔐 Trang Xác Thực (Authentication)

#### `app/auth/`
- **File**: `layout.tsx`
- **Chức năng**: Layout chung cho tất cả trang xác thực (medical 3D render background, animations).

#### `app/auth/login/`
- **Route**: `/auth/login`
- **File**: `page.tsx`
- **Chức năng**: Trang đăng nhập — form email/password, đăng nhập mạng xã hội, animation chuyển trang.

#### `app/auth/register/`
- **Route**: `/auth/register`
- **File**: `page.tsx`
- **Chức năng**: Trang đăng ký — form multi-step (thông tin cá nhân, xác thực email, etc.), mật khẩu mạnh, đồng ý điều khoản.

#### `app/auth/forgot-password/`
- **Route**: `/auth/forgot-password`
- **File**: `page.tsx`
- **Chức năng**: Trang quên mật khẩu — nhập email để khôi phục tài khoản.

---

### 📊 Trang Quản Trị (Admin Panel)

#### `app/dashboard/`
- **Route**: `/dashboard`
- **File**: `layout.tsx`, `page.tsx`
- **Chức năng**: Trang tổng quan quản trị — biểu đồ doanh thu, thống kê đơn hàng, hoạt động gần đây, AI insights, thông báo. Layout riêng với admin sidebar.

#### `app/product-management/`
- **Route**: `/product-management`
- **File**: `page.tsx`
- **Chức năng**: Quản lý sản phẩm — bảng dữ liệu sản phẩm, lọc, tìm kiếm, thêm/sửa/xóa sản phẩm, thao tác hàng loạt, AI tạo mô tả tự động.

#### `app/order-management/`
- **Route**: `/order-management`
- **File**: `page.tsx`
- **Chức năng**: Quản lý đơn hàng — bảng đơn hàng, chi tiết đơn, timeline xử lý, cập nhật trạng thái, in hóa đơn, chỉ số rủi ro.

#### `app/inventory/`
- **Route**: `/inventory`
- **File**: `page.tsx`
- **Chức năng**: Quản lý kho hàng — bảng tồn kho theo lô, hạn sử dụng, bộ lọc, thanh lý hàng sắp hết hạn.

#### `app/marketing/`
- **Route**: `/marketing`
- **File**: `page.tsx`
- **Chức năng**: Quản lý marketing — tạo/quản lý banner, Flash Sale timeline, AI gợi ý chiến dịch, dự đoán hiệu suất, xem trước (preview).

#### `app/customers/`
- **Route**: `/customers`
- **File**: `page.tsx`
- **Chức năng**: Quản lý khách hàng — danh sách khách hàng, thông tin liên hệ, lịch sử mua hàng.

#### `app/analytics/`
- **Route**: `/analytics`
- **File**: `page.tsx`
- **Chức năng**: Trang phân tích — biểu đồ và thống kê chi tiết về doanh số, traffic, hành vi khách hàng.

#### `app/settings/`
- **Route**: `/settings`
- **File**: `page.tsx`
- **Chức năng**: Cài đặt hệ thống — cấu hình cửa hàng, thông báo, bảo mật, etc.

---

### `app/components/`
- Thư mục trống — dự phòng cho các component cấp route (chưa sử dụng).

---

## 📁 `src/components/` — Components Tái Sử Dụng

### `components/providers.tsx`
- **Chức năng**: **Provider tổng hợp** — Bọc toàn bộ app bằng các context providers (React Query Provider, v.v.).

---

### 📁 `components/ui/` — UI Primitives

Các component UI cơ bản, tái sử dụng nhiều nơi trong ứng dụng.

| File | Chức năng |
|------|-----------|
| `animated-border.tsx` | Viền gradient animated — hiệu ứng viền chuyển màu xoay |
| `badge.tsx` | Badge/nhãn trạng thái — hiển thị tag nhỏ (new, sale, bestseller) với nhiều variant màu |
| `button.tsx` | Nút bấm đa dạng — hỗ trợ variant (primary, secondary, ghost, destructive), size, loading state |
| `card.tsx` | Card container — khung chứa nội dung với nhiều variant (glass, solid, outline) |
| `checkbox.tsx` | Checkbox — sử dụng Radix UI primitives, hỗ trợ label, disabled state |
| `countdown-timer.tsx` | Đồng hồ đếm ngược — dùng trong Flash Sale, hiển thị ngày/giờ/phút/giây |
| `custom-cursor.tsx` | Con trỏ chuột tùy chỉnh — hiệu ứng cursor theo vị trí chuột (desktop) |
| `floating-particles.tsx` | Hạt bay lơ lửng — hiệu ứng particle decoration nền |
| `glass-container.tsx` | Container glassmorphism — hiệu ứng kính mờ (backdrop blur + transparency) |
| `input.tsx` | Input field — ô nhập liệu với label, validation, error state, icon |
| `parallax-section.tsx` | Section parallax — hiệu ứng cuộn song song (parallax scrolling) |
| `popover.tsx` | Popover — tooltip/popup nội dung (Radix UI) |
| `progress.tsx` | Thanh tiến trình — progress bar với animation, nhiều variant màu |
| `scroll-reveal.tsx` | Hiệu ứng xuất hiện khi cuộn — animation fade-in khi element vào viewport |
| `skeleton.tsx` | Skeleton loading — placeholder khi đang tải dữ liệu |
| `spinner.tsx` | Loading spinner — vòng quay loading |
| `toast.tsx` | Thông báo toast — notification popup ngắn (success, error, warning, info) |

---

### 📁 `components/layout/` — Layout Components

Các component bố cục chung cho toàn ứng dụng.

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export — xuất tất cả layout components |
| `header.tsx` | **Header** — Thanh navigation trên cùng: logo, menu danh mục, tìm kiếm, giỏ hàng, tài khoản. Responsive mobile menu |
| `footer.tsx` | **Footer** — Chân trang: liên kết nhanh, thông tin liên hệ, mạng xã hội, bản quyền. Thiết kế multi-column |
| `main-layout.tsx` | **Main Layout** — Wrapper layout cho trang khách hàng: Header + Content + Footer |
| `admin-layout.tsx` | **Admin Layout** — Wrapper layout cho trang quản trị: Sidebar + Content area |
| `admin-sidebar.tsx` | **Admin Sidebar** — Menu điều hướng bên trái trang quản trị: Dashboard, Sản phẩm, Đơn hàng, Kho, Marketing, Khách hàng, Phân tích, Cài đặt. Hỗ trợ collapse, active state |

---

### 📁 `components/sections/` — Homepage Sections

Các section dùng trên trang chủ (landing page).

| File | Chức năng |
|------|-----------|
| `hero-section.tsx` | **Hero Section** — Banner chính trang chủ: tiêu đề lớn, mô tả, CTA buttons, ảnh sản phẩm, animated particles + glassmorphism |
| `flash-sale-section.tsx` | **Flash Sale Section** — Khu vực khuyến mãi chớp nhoáng: đếm ngược, danh sách sản phẩm giảm giá, progress bar tồn kho |
| `benefits-section.tsx` | **Benefits Section** — Lợi ích của NutraWell: icon + tiêu đề + mô tả, animation scroll-reveal |
| `testimonials-section.tsx` | **Testimonials Section** — Đánh giá khách hàng: avatar, tên, nội dung review, rating sao |
| `ai-consultant-banner.tsx` | **AI Consultant Banner** — Banner AI tư vấn sức khỏe: gợi ý nhập thông tin sức khỏe để nhận tư vấn cá nhân hóa |

---

### 📁 `components/products/` — Product Components

Components liên quan đến hiển thị sản phẩm.

| File/Folder | Chức năng |
|-------------|-----------|
| `product-card.tsx` | **Product Card** — Card sản phẩm: ảnh, tên, giá, badge, nút thêm giỏ, hover effects |
| `product-grid.tsx` | **Product Grid** — Lưới hiển thị nhiều product cards theo responsive grid |
| `product-image.tsx` | **Product Image** — Hiển thị ảnh sản phẩm với lazy loading, fallback |
| `product-badge.tsx` | **Product Badge** — Badge trên sản phẩm (Mới, Giảm giá, Bestseller) |
| `product-card-skeleton.tsx` | **Skeleton** — Placeholder loading cho product card |
| `empty-state.tsx` | **Empty State** — Hiển thị khi không có sản phẩm nào |
| `quick-view-button.tsx` | **Quick View Button** — Nút xem nhanh sản phẩm |

#### `products/detail/` — Chi tiết sản phẩm

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `image-gallery.tsx` | **Gallery ảnh** — Hiển thị nhiều ảnh sản phẩm, chuyển ảnh, thumbnail navigation |
| `image-magnifier.tsx` | **Kính phóng đại** — Zoom ảnh khi hover (loupe effect) |
| `animated-price.tsx` | **Giá animated** — Hiển thị giá với animation khi thay đổi, giá gốc/giá sale |
| `quantity-stepper.tsx` | **Bộ chọn số lượng** — Nút +/- để điều chỉnh số lượng mua |
| `add-to-cart-button.tsx` | **Nút thêm giỏ** — Nút "Thêm vào giỏ hàng" với animation và loading state |
| `star-rating.tsx` | **Đánh giá sao** — Hiển thị rating 1-5 sao, hỗ trợ half-star |
| `ai-info-table.tsx` | **Bảng thông tin AI** — Hiển thị thông tin dinh dưỡng/thành phần do AI phân tích |
| `product-accordion.tsx` | **Accordion** — Mô tả chi tiết dạng accordion mở/đóng (thành phần, cách dùng, etc.) |
| `mobile-sticky-bar.tsx` | **Thanh sticky mobile** — Thanh cố định dưới màn hình mobile với giá + nút mua |

#### `products/filter/` — Bộ lọc sản phẩm

| File | Chức năng |
|------|-----------|
| `filter-sidebar.tsx` | **Sidebar lọc** — Thanh lọc bên trái trên desktop |
| `filter-drawer.tsx` | **Drawer lọc** — Panel lọc trượt ra trên mobile |
| `filter-accordion.tsx` | **Accordion lọc** — Nhóm lọc dạng accordion (danh mục, giá, thương hiệu) |
| `filter-checkbox.tsx` | **Checkbox lọc** — Checkbox cho từng tùy chọn lọc |
| `filter-chips.tsx` | **Chips lọc** — Hiển thị bộ lọc đang áp dụng dạng chip, có nút xóa |
| `filter-toggle-button.tsx` | **Nút toggle lọc** — Nút bật/tắt hiển thị bộ lọc trên mobile |

#### `products/toolbar/` — Toolbar sản phẩm

| File | Chức năng |
|------|-----------|
| `products-toolbar.tsx` | **Toolbar** — Thanh công cụ trên danh sách sản phẩm |
| `sort-dropdown.tsx` | **Dropdown sắp xếp** — Sắp xếp theo giá, tên, mới nhất, bán chạy |
| `results-count.tsx` | **Số kết quả** — Hiển thị "Tìm thấy X sản phẩm" |
| `pagination.tsx` | **Phân trang** — Điều hướng giữa các trang sản phẩm |

---

### 📁 `components/cart/` — Giỏ Hàng

| File | Chức năng |
|------|-----------|
| `cart-item.tsx` | **Item giỏ hàng** — Hiển thị 1 sản phẩm trong giỏ: ảnh, tên, giá, số lượng, xóa |
| `empty-cart.tsx` | **Giỏ trống** — Hiển thị khi giỏ hàng trống, animation, CTA mua sắm |
| `animated-price.tsx` | **Giá animated** — Tổng tiền thay đổi với animation mượt |
| `promo-code-input.tsx` | **Nhập mã giảm giá** — Input nhập coupon, xác thực, hiển thị kết quả |
| `confetti.tsx` | **Hiệu ứng confetti** — Pháo hoa khi áp mã giảm giá thành công |
| `recommendations-slider.tsx` | **Slider gợi ý** — Danh sách sản phẩm gợi ý dạng carousel ngang |

---

### 📁 `components/checkout/` — Thanh Toán

| File | Chức năng |
|------|-----------|
| `checkout-stepper.tsx` | **Stepper** — Thanh tiến trình multi-step (Thông tin → Giao hàng → Thanh toán → Xác nhận) |
| `animated-input.tsx` | **Input animated** — Input với label floating animation |
| `order-summary.tsx` | **Tóm tắt đơn hàng** — Hiển thị danh sách sản phẩm, giá, phí ship, tổng cộng |
| `payment-method-selector.tsx` | **Chọn thanh toán** — Chọn phương thức: COD, chuyển khoản, ví điện tử, thẻ |
| `step-transition.tsx` | **Animation chuyển bước** — Hiệu ứng transition giữa các bước checkout |

---

### 📁 `components/search/` — Tìm Kiếm

| File | Chức năng |
|------|-----------|
| `smart-search.tsx` | **Tìm kiếm thông minh** — Component tìm kiếm chính: input, gợi ý real-time, lịch sử, xu hướng, debounce |
| `search-overlay.tsx` | **Overlay tìm kiếm** — Overlay toàn màn hình khi mở search trên mobile |
| `search-results.tsx` | **Kết quả tìm kiếm** — Danh sách kết quả tìm kiếm |
| `search-result-item.tsx` | **Item kết quả** — Hiển thị 1 kết quả tìm kiếm: ảnh, tên, giá, highlight keyword |

---

### 📁 `components/auth/` — Xác Thực

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `auth-input.tsx` | **Input xác thực** — Input field đặc biệt cho form login/register với validation, icon, error message |
| `social-login.tsx` | **Đăng nhập mạng xã hội** — Nút đăng nhập Google, Facebook, Apple |
| `step-progress.tsx` | **Thanh tiến trình bước** — Progress bar cho form đăng ký multi-step |
| `page-transition.tsx` | **Animation chuyển trang** — Hiệu ứng fade/slide khi chuyển giữa login ↔ register |
| `medical-3d-render.tsx` | **3D Render y khoa** — Hình nền 3D animated dạng phân tử/DNA cho trang auth (CSS-based) |
| `ai-health-suggest.tsx` | **AI gợi ý sức khỏe** — Widget AI gợi ý sức khỏe hiển thị trên trang auth |
| `success-animation.tsx` | **Animation thành công** — Hiệu ứng checkmark animation sau đăng ký/đăng nhập thành công |

---

### 📁 `components/dashboard/` — Dashboard Quản Trị

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `top-bar.tsx` | **Thanh trên** — Hiển thị tiêu đề trang, breadcrumb, nút thông báo, avatar admin |
| `stats-overview.tsx` | **Tổng quan thống kê** — Cards hiển thị KPI: doanh thu, đơn hàng, khách hàng, tỷ lệ chuyển đổi |
| `revenue-chart.tsx` | **Biểu đồ doanh thu** — Biểu đồ line/area chart doanh thu theo thời gian (Recharts) |
| `orders-chart.tsx` | **Biểu đồ đơn hàng** — Biểu đồ bar/pie chart đơn hàng theo trạng thái |
| `recent-activities.tsx` | **Hoạt động gần đây** — Timeline các hoạt động mới nhất (đơn mới, khách mới, etc.) |
| `quick-actions.tsx` | **Thao tác nhanh** — Các nút shortcut: thêm sản phẩm, xem đơn, xuất báo cáo |
| `ai-insight-cards.tsx` | **AI Insights** — Cards AI phân tích: xu hướng, dự đoán, gợi ý kinh doanh |
| `notifications-panel.tsx` | **Panel thông báo** — Danh sách thông báo hệ thống: đơn mới, hết hàng, khuyến mãi |
| `dashboard-grid.tsx` | **Grid kéo thả** — Layout dashboard dạng grid có thể kéo thả sắp xếp (react-grid-layout) |
| `dashboard-skeleton.tsx` | **Skeleton** — Placeholder loading cho toàn bộ dashboard |

---

### 📁 `components/health-profile/` — Hồ Sơ Sức Khỏe

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `health-form-stepper.tsx` | **Form multi-step** — Form nhập thông tin sức khỏe nhiều bước (tuổi, giới tính, chiều cao, cân nặng, bệnh lý, mục tiêu) |
| `health-score-ring.tsx` | **Vòng điểm sức khỏe** — Biểu đồ vòng tròn hiển thị Health Score tổng quan |
| `ai-plan-cards.tsx` | **Cards kế hoạch AI** — Gợi ý kế hoạch bổ sung chất dinh dưỡng dựa trên hồ sơ sức khỏe |
| `history-list.tsx` | **Danh sách lịch sử** — Lịch sử các lần đánh giá sức khỏe trước đó |

---

### 📁 `components/inventory/` — Quản Lý Kho

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `inventory-table.tsx` | **Bảng kho** — Bảng dữ liệu tồn kho: mã lô, sản phẩm, số lượng, hạn sử dụng |
| `inventory-filters.tsx` | **Bộ lọc kho** — Lọc theo danh mục, trạng thái, sắp hết hạn |
| `lot-row.tsx` | **Dòng lô hàng** — Hiển thị thông tin 1 lô hàng trong bảng |
| `expiry-badge.tsx` | **Badge hạn sử dụng** — Hiển thị trạng thái hạn sử dụng (còn hạn, sắp hết hạn, hết hạn) với màu tương ứng |
| `clearance-modal.tsx` | **Modal thanh lý** — Dialog thanh lý hàng sắp hết hạn: giảm giá, chuyển kho |

---

### 📁 `components/marketing/` — Quản Lý Marketing

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `banner-manager.tsx` | **Quản lý banner** — CRUD banner quảng cáo: tải ảnh, chỉnh thứ tự, bật/tắt |
| `flash-sale-timeline.tsx` | **Timeline Flash Sale** — Quản lý sự kiện Flash Sale: thêm/sửa, khoảng thời gian, sản phẩm tham gia, mức giảm |
| `ai-campaign-suggestion.tsx` | **AI gợi ý chiến dịch** — AI phân tích dữ liệu và gợi ý chiến dịch marketing phù hợp |
| `performance-prediction.tsx` | **Dự đoán hiệu suất** — AI dự đoán hiệu suất chiến dịch: doanh thu kỳ vọng, lượng khách, ROI |
| `preview-panel.tsx` | **Panel xem trước** — Xem trước banner/chiến dịch trước khi xuất bản |

---

### 📁 `components/order-management/` — Quản Lý Đơn Hàng (Admin)

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `order-table.tsx` | **Bảng đơn hàng** — Bảng chính hiển thị tất cả đơn: mã, khách, tổng tiền, trạng thái, ngày |
| `order-detail-panel.tsx` | **Panel chi tiết** — Slide panel hiển thị chi tiết đơn hàng: sản phẩm, địa chỉ, timeline |
| `order-timeline.tsx` | **Timeline đơn hàng** — Dòng thời gian xử lý đơn: đặt → xác nhận → giao → hoàn thành |
| `status-dropdown.tsx` | **Dropdown trạng thái** — Cập nhật trạng thái đơn hàng (pending, confirmed, shipping, delivered) |
| `risk-score-indicator.tsx` | **Chỉ số rủi ro** — Hiển thị điểm rủi ro gian lận đơn hàng |
| `print-preview-modal.tsx` | **Modal in hóa đơn** — Xem trước và in hóa đơn/phiếu giao hàng |
| `toast-notification.tsx` | **Toast thông báo** — Thông báo real-time khi có đơn hàng mới, cập nhật trạng thái |

---

### 📁 `components/orders/` — Đơn Hàng (Customer)

| File | Chức năng |
|------|-----------|
| `order-card.tsx` | **Card đơn hàng** — Card hiển thị 1 đơn hàng của khách: mã, ngày, trạng thái, tổng tiền, danh sách sản phẩm |
| `order-timeline.tsx` | **Timeline** — Timeline trạng thái đơn hàng phía khách hàng |
| `ai-rating-modal.tsx` | **Modal đánh giá AI** — Dialog đánh giá sản phẩm với AI hỗ trợ viết review |

---

### 📁 `components/product-management/` — Quản Lý Sản Phẩm (Admin)

| File | Chức năng |
|------|-----------|
| `index.ts` | Barrel export |
| `product-data-table.tsx` | **Bảng sản phẩm** — Bảng dữ liệu chính: tên, ảnh, giá, danh mục, tồn kho, trạng thái. Sử dụng TanStack Table |
| `product-filters.tsx` | **Bộ lọc** — Lọc sản phẩm theo danh mục, trạng thái, khoảng giá trong trang quản lý |
| `product-detail-panel.tsx` | **Panel chi tiết** — Form thêm/sửa sản phẩm: tên, mô tả, giá, danh mục, ảnh, SEO |
| `image-upload.tsx` | **Upload ảnh** — Kéo thả hoặc chọn ảnh sản phẩm, preview, xóa, sắp xếp thứ tự |
| `ai-description-generator.tsx` | **AI tạo mô tả** — Tự động sinh mô tả sản phẩm bằng AI dựa trên tên và danh mục |
| `ai-features.tsx` | **Tính năng AI** — Các công cụ AI hỗ trợ quản lý sản phẩm: gợi ý giá, phân tích đối thủ |
| `batch-actions.tsx` | **Thao tác hàng loạt** — Chọn nhiều sản phẩm và thực hiện: xóa, ẩn/hiện, đổi danh mục |
| `table-skeleton.tsx` | **Skeleton** — Placeholder loading cho bảng sản phẩm |

---

## 📁 `src/data/` — Dữ Liệu Mock

Các file dữ liệu giả lập để phát triển frontend mà không cần backend thật.

| File | Chức năng |
|------|-----------|
| `auth-mock.ts` | **Mock xác thực** — Dữ liệu giả lập user, token, response đăng nhập/đăng ký |
| `dashboard-mock.ts` | **Mock dashboard** — Dữ liệu giả lập: doanh thu, đơn hàng, thống kê, hoạt động gần đây |
| `inventory-mock.ts` | **Mock kho** — Dữ liệu giả lập: lô hàng, số lượng tồn, hạn sử dụng |
| `order-management-mock.ts` | **Mock đơn hàng** — Dữ liệu giả lập: danh sách đơn, chi tiết đơn, timeline xử lý |
| `product-management-mock.ts` | **Mock sản phẩm** — Dữ liệu giả lập: danh sách sản phẩm, danh mục, thương hiệu |

---

## 📁 `src/hooks/` — Custom React Hooks

| File | Chức năng |
|------|-----------|
| `use-breakpoint.ts` | **Responsive breakpoint** — Detect kích thước màn hình hiện tại (mobile, tablet, desktop) |
| `use-debounce.ts` | **Debounce** — Trì hoãn giá trị thay đổi (dùng cho search input, form) |
| `use-in-view.ts` | **In-view detection** — Detect khi element xuất hiện trong viewport (dùng cho lazy loading, animation) |
| `use-mouse-position.ts` | **Vị trí chuột** — Theo dõi tọa độ chuột real-time (dùng cho custom cursor, parallax) |
| `use-product-filters.ts` | **Bộ lọc sản phẩm** — Logic lọc sản phẩm: danh mục, giá, thương hiệu, kết hợp nhiều bộ lọc |
| `use-real-time.ts` | **Real-time data** — Polling/subscribe dữ liệu real-time cho dashboard (đơn mới, thống kê cập nhật) |

---

## 📁 `src/lib/` — Thư Viện Tiện Ích

| File | Chức năng |
|------|-----------|
| `utils.ts` | **Tiện ích chung** — Hàm `cn()` merge TailwindCSS classes (sử dụng `clsx` + `tailwind-merge`) |
| `motion.ts` | **Animation configs** — Thư viện cấu hình Framer Motion: spring physics, variants, transition presets, parallax configs, stagger animations. Định nghĩa các animation pattern tái sử dụng cho toàn ứng dụng |

---

## 📁 `src/store/` — Zustand State Stores

Quản lý state toàn cục bằng Zustand.

| File | Chức năng |
|------|-----------|
| `cart-store.ts` | **Store giỏ hàng** — State giỏ hàng: danh sách sản phẩm, thêm/xóa/cập nhật số lượng, tính tổng, mã giảm giá |
| `product-filter-store.ts` | **Store bộ lọc** — State bộ lọc sản phẩm (customer): danh mục, khoảng giá, thương hiệu, sắp xếp, phân trang |
| `product-management-store.ts` | **Store quản lý SP** — State quản lý sản phẩm (admin): CRUD operations, selected items, batch actions, filters |
| `ui-store.ts` | **Store UI** — State giao diện: sidebar mở/đóng, theme, modal active, loading global |

---

## 📁 `src/types/` — TypeScript Type Definitions

Các file định nghĩa kiểu dữ liệu TypeScript.

| File | Chức năng |
|------|-----------|
| `auth.ts` | **Types xác thực** — `User`, `LoginRequest`, `LoginResponse`, `RegisterRequest`, `AuthState` |
| `cart.ts` | **Types giỏ hàng** — `CartItem`, `CartState`, `PromoCode` |
| `filter.ts` | **Types bộ lọc** — `FilterState`, `FilterOption`, `SortOption`, `PriceRange` |
| `inventory.ts` | **Types kho** — `InventoryItem`, `Lot`, `ExpiryStatus`, `ClearanceAction` |
| `order-management.ts` | **Types quản lý đơn** — `Order`, `OrderDetail`, `OrderStatus`, `OrderTimeline`, `RiskScore` |
| `product-management.ts` | **Types quản lý SP** — `ManagedProduct`, `ProductFormData`, `BatchAction`, `AIDescription` |
| `product.ts` | **Types sản phẩm** — `Product`, `ProductCategory`, `ProductImage`, `ProductReview` |
| `search.ts` | **Types tìm kiếm** — `SearchResult`, `SearchSuggestion`, `SearchHistory`, `TrendingKeyword` |

---

## 🔗 Quan Hệ Giữa Các Thành Phần

```
┌─────────────────────────────────────────────────────┐
│                    app/layout.tsx                     │
│              (Root Layout + Providers)                │
├──────────────────────┬──────────────────────────────┤
│                      │                              │
│  ┌── Customer ───┐   │   ┌──── Admin ────┐          │
│  │  main-layout  │   │   │  admin-layout │          │
│  │  ┌─ header ─┐ │   │   │  ┌─sidebar─┐  │          │
│  │  │  search  │ │   │   │  │ nav menu │  │          │
│  │  └──────────┘ │   │   │  └─────────┘  │          │
│  │               │   │   │               │          │
│  │  ┌─ pages ──┐ │   │   │  ┌─ pages ──┐ │          │
│  │  │ home     │ │   │   │  │ dashboard│ │          │
│  │  │ products │ │   │   │  │ products │ │          │
│  │  │ cart     │ │   │   │  │ orders   │ │          │
│  │  │ checkout │ │   │   │  │ inventory│ │          │
│  │  │ orders   │ │   │   │  │ marketing│ │          │
│  │  │ wishlist │ │   │   │  │ analytics│ │          │
│  │  │ health   │ │   │   │  │ customers│ │          │
│  │  │ auth     │ │   │   │  │ settings │ │          │
│  │  └──────────┘ │   │   │  └──────────┘ │          │
│  │               │   │   │               │          │
│  │  ┌─ footer ─┐ │   │   └──────────────┘          │
│  │  └──────────┘ │   │                              │
│  └───────────────┘   │                              │
├──────────────────────┴──────────────────────────────┤
│         stores (zustand) ← → hooks ← → types        │
│                    data (mock)                        │
│                    lib (utils)                        │
└─────────────────────────────────────────────────────┘
```

---

> 📝 **Ghi chú**: File này được tạo tự động dựa trên phân tích cấu trúc thư mục. Cập nhật lần cuối: 26/03/2026.
