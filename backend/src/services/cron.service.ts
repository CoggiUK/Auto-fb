import cron from 'node-cron';
import { generateFacebookPost, generateAIImage } from './gemini.service';
import { postToFacebook } from './facebook.service';
import dotenv from 'dotenv';
import dbPromise from '../db/database';

dotenv.config();

const VIETNAM_TOPICS = [
  'Vẻ đẹp thiên nhiên Vịnh Hạ Long',
  'Phở truyền thống Hà Nội',
  'Áo dài Việt Nam',
  'Cảnh đẹp Sapa',
  'Cố đô Huế',
  'Bãi biển Phú Quốc',
  'Ruộng bậc thang Mù Cang Chải',
  'Phố cổ Hội An'
];

export const setupCronJobs = () => {
  // Chạy kiểm tra mỗi phút để so khớp với cấu hình người dùng
  cron.schedule('* * * * *', async () => {
    try {
      const db = await dbPromise;
      const settings = await db.get('SELECT * FROM settings WHERE id = 1');
      
      if (!settings || !settings.pageId || !settings.pageToken || !settings.postTime) return;

      const now = new Date();
      // Định dạng HH:mm để so sánh
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      if (currentTime === settings.postTime) {
        console.log(`Cron Trigger: Đến giờ đăng bài (${currentTime}). Đang thực thi...`);
        
        const randomTopic = VIETNAM_TOPICS[Math.floor(Math.random() * VIETNAM_TOPICS.length)];
        const content = await generateFacebookPost(randomTopic);
        const imageUrl = generateAIImage(randomTopic);
        
        const resPost = await postToFacebook(settings.pageId, content, settings.pageToken, imageUrl);
        
        // Lưu vào DB lịch sử AI
        await db.run(
          `INSERT INTO ai_posts (topic, content, imageUrl, fbPostId, pageId) VALUES (?, ?, ?, ?, ?)`,
          [randomTopic, content, imageUrl, resPost.id, settings.pageId]
        );
        
        console.log('Daily auto post successful!');
      }
    } catch (error) {
      console.error('Error in Daily Cron Job:', error);
    }
  });

  console.log('Cron jobs are scheduled and monitoring settings.');
};
