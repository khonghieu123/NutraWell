CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;    -- Hỗ trợ AI Vector Search
CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- Hỗ trợ tìm kiếm gợi ý
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'ROLE_USER',
    status VARCHAR(20) DEFAULT 'ACTIVE',
    avatar_url VARCHAR(500),
    deleted_at TIMESTAMP, -- Hỗ trợ Soft Delete
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE health_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    height FLOAT,
    weight FLOAT,
    blood_type VARCHAR(5),
    ai_summary TEXT, -- Tóm tắt bệnh lý từ AI
    health_embedding vector(384), -- Vector để tìm kiếm người dùng có thể trạng tương tự
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lưu danh sách các chất gây dị ứng của từng người dùng
CREATE TABLE user_allergies (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT REFERENCES health_profiles(id) ON DELETE CASCADE,
    ingredient_name VARCHAR(100) NOT NULL
);
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE,
    parent_id BIGINT REFERENCES categories(id),
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT REFERENCES categories(id),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE,
    price DECIMAL(15, 2) NOT NULL,
    original_price DECIMAL(15, 2),
    thumbnail_url VARCHAR(500),
    description TEXT,
    usage_instruction TEXT,
    ai_score FLOAT DEFAULT 0.0, -- Điểm đánh giá chất lượng từ AI
    embedding vector(384), -- Phục vụ Semantic Search
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ingredients (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    is_allergen BOOLEAN DEFAULT FALSE -- Có phải chất dễ gây dị ứng không?
);

CREATE TABLE product_ingredients (
    product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
    ingredient_id BIGINT REFERENCES ingredients(id),
    dosage VARCHAR(50), -- Hàm lượng (VD: 500mg)
    PRIMARY KEY (product_id, ingredient_id)
);
CREATE TABLE warehouses (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100),
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE product_lots (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id BIGINT REFERENCES warehouses(id),
    lot_number VARCHAR(100) NOT NULL,
    manufacture_date DATE,
    expiry_date DATE NOT NULL,
    current_quantity INT DEFAULT 0,
    ai_expiry_risk VARCHAR(20) -- CRITICAL, HIGH, MEDIUM, LOW (Dự đoán từ AI)
);
-- Giỏ hàng lưu trên server để đồng bộ đa thiết bị
CREATE TABLE carts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cart_items (
    cart_id BIGINT REFERENCES carts(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id),
    quantity INT DEFAULT 1,
    PRIMARY KEY (cart_id, product_id)
);

CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    order_code VARCHAR(50) UNIQUE NOT NULL,
    final_amount DECIMAL(15, 2),
    status VARCHAR(50), -- PENDING, PAID, SHIPPING, DELIVERED, RETURNED, CANCELLED
    ai_fraud_score FLOAT DEFAULT 0.0, -- Điểm rủi ro gian lận
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng đổi trả hàng (Returns)
CREATE TABLE order_returns (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    reason TEXT,
    status VARCHAR(20), -- REQUESTED, APPROVED, REFUNDED, REJECTED
    refund_amount DECIMAL(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE ai_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id BIGINT REFERENCES users(id),
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id UUID REFERENCES ai_conversations(id) ON DELETE CASCADE,
    role VARCHAR(10), -- 'user' hoặc 'assistant'
    content TEXT,
    metadata JSONB, -- Lưu các sản phẩm gợi ý đi kèm
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Truy vết mọi hành động sửa xóa của Admin
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    admin_id BIGINT REFERENCES users(id),
    action VARCHAR(50), -- INSERT, UPDATE, DELETE
    table_name VARCHAR(50),
    record_id BIGINT,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

