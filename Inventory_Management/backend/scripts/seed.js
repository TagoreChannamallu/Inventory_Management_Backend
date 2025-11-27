import { pool } from '../config/database.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const runSeed = async () => {
  try {
    console.log('🌱 Seeding database...');

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const managerPassword = await bcrypt.hash('manager123', 10);

    // Insert users
    await pool.query(
      `INSERT INTO users (name, email, password, role, is_active) VALUES
       ('System Admin', 'admin@inventory.com', ?, 'admin', true),
       ('Store Manager', 'manager@inventory.com', ?, 'manager', true)
       ON DUPLICATE KEY UPDATE name = name`,
      [adminPassword, managerPassword]
    );

    console.log('✅ Users seeded');

    // Read and execute seed file
    const seedPath = path.join(__dirname, '../database/seed.sql');
    const seedData = fs.readFileSync(seedPath, 'utf8');

    // Extract only category and product inserts (skip user inserts as we already did them with hashed passwords)
    const lines = seedData.split('\n');
    let currentStatement = '';
    
    for (const line of lines) {
      if (line.trim().startsWith('--') || line.trim().length === 0 || line.includes('INSERT INTO users')) {
        continue;
      }
      
      currentStatement += line + '\n';
      
      if (line.trim().endsWith(';')) {
        if (currentStatement.trim().length > 0) {
          try {
            await pool.query(currentStatement);
          } catch (err) {
            // Ignore duplicate key errors
            if (!err.message.includes('Duplicate entry')) {
              throw err;
            }
          }
        }
        currentStatement = '';
      }
    }

    console.log('✅ Database seeded successfully');
    console.log('\n📧 Default Users:');
    console.log('   Admin: admin@inventory.com / admin123');
    console.log('   Manager: manager@inventory.com / manager123\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
