// Câu 1: Khởi tạo & cấu hình dự án
// File db.ts để mở kết nối SQLite và quản lý database

import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Mở kết nối database
 * Sử dụng pattern singleton để đảm bảo chỉ có 1 connection
 */
export const openDatabase = async () => {
    if (db) {
        return db;
    }

    try {
        db = await SQLite.openDatabaseAsync('contacts.db');
        console.log('✅ Database opened successfully');
        return db;
    } catch (error) {
        console.error('❌ Error opening database:', error);
        throw error;
    }
};

/**
 * Lấy instance database đã mở
 */
export const getDatabase = () => {
    if (!db) {
        throw new Error('Database not initialized. Call openDatabase first.');
    }
    return db;
};

/**
 * Khởi tạo database và tạo bảng contacts
 */
export const initializeDatabase = async () => {
  const database = await openDatabase();
  
  try {
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        favorite INTEGER DEFAULT 0,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      );
    `);
    console.log('✅ Database tables created successfully');
    
    // Câu 2: Seed dữ liệu mẫu (chỉ thêm nếu bảng trống)
    await seedSampleData(database);
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

/**
 * Câu 2: Seed dữ liệu mẫu
 * Thêm 3 contact mẫu lần đầu tiên khi app khởi động
 */
const seedSampleData = async (database: SQLite.SQLiteDatabase) => {
  try {
    // Kiểm tra xem đã có dữ liệu chưa
    const result = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM contacts');
    
    if (result && result.count === 0) {
      // Chỉ seed nếu bảng trống
      await database.execAsync(`
        INSERT INTO contacts (name, phone, email, favorite) VALUES
        ('Nguyễn Văn An', '0901234567', 'nguyenvanan@email.com', 1),
        ('Trần Thị Bình', '0912345678', 'tranbinb@email.com', 0),
        ('Lê Văn Cường', '0923456789', 'levancuong@email.com', 0);
      `);
      console.log('✅ Sample data seeded successfully (3 contacts)');
    } else {
      console.log('ℹ️ Database already has data, skipping seed');
    }
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    // Không throw error để không làm crash app
  }
};