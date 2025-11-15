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
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};
