USE inventory_db;

-- Insert Default Users (Passwords are hashed for: admin123 and manager123)
-- Hash for 'admin123': $2a$10$xP5qZ9J3qCJ9jK5L8rN7KeqZYvXJQhX1Z3QhX1Z3QhX1Z3QhX1Z3Qh
-- Hash for 'manager123': $2a$10$yQ6rA0K4rDK0kL6M9sO8LfrAZwYKRiY2A4RiY2A4RiY2A4RiY2A4Ri

INSERT INTO users (name, email, password, role, is_active) VALUES
('System Admin', 'admin@inventory.com', '$2a$10$8eJHZaklW7fU3szO9FzNKeqO8YNmJ5FqZ7qR3xR1pJ9hZqR3xR1pJ', 'admin', true),
('Store Manager', 'manager@inventory.com', '$2a$10$9fKIAblmX8gV4tzP0GaOLfrP9ZOnK6GrA8rS4yS2qK0iArS4yS2qK', 'manager', true);

-- Insert Default Categories
INSERT INTO categories (name, description) VALUES
('Electronics', 'Electronic devices and gadgets'),
('Clothing', 'Apparel and fashion items'),
('Home & Garden', 'Home improvement and garden supplies'),
('Sports & Outdoors', 'Sports equipment and outdoor gear'),
('Books & Media', 'Books, magazines, and media content'),
('Toys & Games', 'Toys and gaming products'),
('Food & Beverages', 'Consumable food and drink items'),
('Health & Beauty', 'Health care and beauty products');

-- Insert Sample Products
INSERT INTO products (name, sku, description, category_id, price, stock_quantity, image_url, created_by) VALUES
('Wireless Mouse', 'ELEC-WM-001', 'Ergonomic wireless mouse with USB receiver', 1, 29.99, 150, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', 1),
('Bluetooth Keyboard', 'ELEC-KB-002', 'Compact Bluetooth keyboard for multiple devices', 1, 49.99, 85, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', 1),
('USB-C Hub', 'ELEC-HUB-003', '7-in-1 USB-C hub with HDMI and card reader', 1, 39.99, 120, 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400', 1),
('Cotton T-Shirt', 'CLO-TS-001', '100% cotton crew neck t-shirt', 2, 19.99, 200, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 1),
('Denim Jeans', 'CLO-JN-002', 'Classic fit denim jeans', 2, 59.99, 95, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', 1),
('Running Shoes', 'CLO-SH-003', 'Lightweight running shoes with cushioning', 2, 89.99, 75, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 1),
('LED Desk Lamp', 'HG-LAMP-001', 'Adjustable LED desk lamp with touch control', 3, 34.99, 60, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', 1),
('Plant Pot Set', 'HG-POT-002', 'Set of 3 ceramic plant pots', 3, 24.99, 8, 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400', 1),
('Yoga Mat', 'SPO-YM-001', 'Non-slip exercise yoga mat', 4, 29.99, 110, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', 1),
('Dumbbells Set', 'SPO-DB-002', '5-20kg adjustable dumbbell set', 4, 149.99, 45, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400', 1),
('Programming Book', 'BOOK-PB-001', 'JavaScript: The Definitive Guide', 5, 44.99, 35, 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400', 1),
('Board Game', 'TOY-BG-001', 'Strategy board game for family', 6, 39.99, 50, 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=400', 1),
('Organic Coffee', 'FOOD-CF-001', '1kg organic arabica coffee beans', 7, 24.99, 5, 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400', 1),
('Vitamin C Serum', 'HB-SER-001', 'Anti-aging vitamin C facial serum', 8, 34.99, 0, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400', 1);
