# ✨ ViVa AI Master - Vietnam Social Intelligence Hub

**ViVa AI Master** là hệ thống quản lý Fanpage Facebook tự động hóa hoàn toàn, tích hợp trí tuệ nhân tạo (Generative AI) để sáng tạo nội dung và hình ảnh chuyên sâu về văn hóa, du lịch và ẩm thực Việt Nam.

![ViVa AI Master Premium](https://img.shields.io/badge/Version-2.0_Premium-blueviolet?style=for-the-badge)
![Built with Gemini](https://img.shields.io/badge/AI-Gemini_2.5_Flash-blue?style=for-the-badge)

## 🌟 Tính Năng Nổi Bật

- **AI Content Engine:** Tự động viết bài đăng Facebook hấp dẫn bằng tiếng Việt, tuân thủ các quy tắc về văn hóa và chủ quyền lãnh thổ Việt Nam.
- **AI Image Generation:** Tự động sinh ảnh phong cảnh Việt Nam 4K độc nhất cho mỗi bài đăng thông qua AI.
- **Dynamic Scheduler:** Giao diện lập lịch linh hoạt, cho phép cấu hình khung giờ đăng bài tự động hàng ngày.
- **Real-time Dashboard:** Theo dõi chỉ số Followers, Likes và lịch sử tương tác của Fanpage theo thời gian thực.
- **Auto-Responder:** Tự động trả lời bình luận và tin nhắn khách hàng bằng AI thông minh.
- **Premium UI:** Giao diện Glassmorphism hiện đại, tối ưu trải nghiệm người dùng.

## 🛠 Công Nghệ Sử Dụng

- **Frontend:** Vue 3 (Vite), TypeScript, Vanilla CSS (Glassmorphism).
- **Backend:** Node.js, Express, TypeScript.
- **Database:** SQLite (Duy trì tính nhẹ nhàng và ổn định).
- **AI Services:** Google Gemini 2.5 Flash, Pollinations AI Image Engine.
- **Social Integration:** Facebook Graph API & SDK.

## 🚀 Hướng Dẫn Cài Đặt

### 1. Yêu cầu hệ thống
- Node.js >= 18
- Facebook App ID & App Secret (từ Meta for Developers)
- Google Gemini API Key

### 2. Cấu hình Backend
```bash
cd backend
npm install
# Tạo file .env và điền các thông tin sau:
PORT=3000
JWT_SECRET=your_jwt_secret
FB_APP_ID=your_app_id
FB_APP_SECRET=your_app_secret
GEMINI_API_KEY=your_gemini_key
```

### 3. Cấu hình Frontend
```bash
cd frontend
npm install
# Tạo file .env và điền:
VITE_FB_APP_ID=your_app_id
```

### 4. Chạy ứng dụng
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

## 🔐 Bảo Mật & Quy Tắc Nội Dung
- Toàn bộ Token được mã hóa và lưu trữ an toàn trong SQLite.
- Nội dung AI được kiểm soát chặt chẽ: **Không chính trị, Khẳng định Hoàng Sa - Trường Sa là của Việt Nam.**

---
Bản quyền thuộc về **ViVa VN © 2026**. Mọi hành vi sao chép và phân phối trái phép đều bị nghiêm cấm.
