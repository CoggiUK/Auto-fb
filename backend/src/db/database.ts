import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

const dbPromise = open({
  filename: './database.sqlite',
  driver: sqlite3.Database
});

export const initDb = async () => {
  const db = await dbPromise;

  // Khởi tạo bảng Users
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  // Khởi tạo bảng Settings (lưu cấu hình Fanpage)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pageId TEXT,
      pageToken TEXT,
      postFrequency TEXT,
      postTime TEXT
    )
  `);

  // Khởi tạo bảng Facebook Pages (lưu danh sách Fanpage từ API)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS facebook_pages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      access_token TEXT NOT NULL
    )
  `);

  // Khởi tạo bảng AI Posts (lưu lịch sử bài đăng AI)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ai_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT,
      content TEXT,
      imageUrl TEXT,
      fbPostId TEXT,
      pageId TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Kiểm tra và tạo tài khoản mặc định nếu chưa có
  const admin = await db.get('SELECT * FROM users WHERE username = ?', ['admin']);
  if (!admin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await db.run('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword]);
    console.log('Created default admin user: admin / admin123');
  }

  console.log('Database initialized successfully.');
};

export default dbPromise;
