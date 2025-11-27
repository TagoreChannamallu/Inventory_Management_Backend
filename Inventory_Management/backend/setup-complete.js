import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔄 Connecting to MySQL...\n');
    
    // Connect without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL\n');

    // Create database
    console.log('📦 Creating database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'inventory_db'}`);
    console.log('✅ Database created\n');

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'inventory_db'}`);

    // Read and execute schema
    console.log('📋 Creating tables...');
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by CREATE TABLE and execute each
    const statements = schema.split(';').filter(s => s.trim().length > 0);
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }
    console.log('✅ Tables created\n');

    // Seed data
    console.log('🌱 Seeding database...');
    
    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const managerPassword = await bcrypt.hash('manager123', 10);

    // Insert users
    await connection.query(`
      INSERT INTO users (name, email, password, role, is_active) VALUES
      ('System Admin', 'admin@inventory.com', ?, 'admin', true),
      ('Store Manager', 'manager@inventory.com', ?, 'manager', true)
      ON DUPLICATE KEY UPDATE name = name
    `, [adminPassword, managerPassword]);

    console.log('✅ Users created');

    // Insert categories
    await connection.query(`
      INSERT INTO categories (name, description) VALUES
      ('Electronics', 'Electronic devices and gadgets'),
      ('Clothing', 'Apparel and fashion items'),
      ('Home & Garden', 'Home improvement and garden supplies'),
      ('Sports & Outdoors', 'Sports equipment and outdoor gear'),
      ('Books & Media', 'Books, magazines, and media content'),
      ('Toys & Games', 'Toys and gaming products'),
      ('Food & Beverages', 'Consumable food and drink items'),
      ('Health & Beauty', 'Health care and beauty products')
      ON DUPLICATE KEY UPDATE name = name
    `);

    console.log('✅ Categories created');

    // Insert sample products
    await connection.query(`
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
      ('Vitamin C Serum', 'HB-SER-001', 'Anti-aging vitamin C facial serum', 8, 34.99, 0, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400', 1)
      ON DUPLICATE KEY UPDATE name = name
    `);

    console.log('✅ Sample products created\n');

    console.log('========================================');
    console.log('✨ DATABASE SETUP COMPLETE! ✨');
    console.log('========================================\n');
    console.log('Demo Credentials:');
    console.log('📧 Admin: admin@inventory.com / admin123');
    console.log('📧 Manager: manager@inventory.com / manager123\n');
    console.log('You can now run: npm run dev\n');

    await connection.end();
    process.exit(0);

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

setupDatabase();
