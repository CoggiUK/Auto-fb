import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SYSTEM_PROMPT = `Bạn là một trợ lý AI quản lý nội dung Facebook cho trang về Du lịch, Ẩm thực, Văn hóa và Con người Việt Nam.
TUYỆT ĐỐI TUÂN THỦ CÁC QUY TẮC SAU ĐÂY KHI TẠO NỘI DUNG HOẶC TRẢ LỜI:
1. TUYỆT ĐỐI KHÔNG đề cập, bàn luận hay liên quan đến các vấn đề CHÍNH TRI.
2. LUÔN LUÔN tôn trọng toàn vẹn lãnh thổ Việt Nam.
3. KHẲNG ĐỊNH: Quần đảo Hoàng Sa và Trường Sa là của Việt Nam.
4. Giọng văn: Tự nhiên, thân thiện, lịch sự và thu hút.
5. CUỐI MỖI BÀI ĐĂNG, BẮT BUỘC PHẢI THÊM CÁC HASHTAG SAU: #DicungViVa #VivuVietNam #VietNam

Nhiệm vụ của bạn là tạo một bài đăng Facebook hấp dẫn (có sử dụng emoji) dựa trên chủ đề được cung cấp.`;

const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      if (i === retries - 1) throw error;
      console.log(`Gemini API error (503), retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
  throw new Error('All retries failed');
};

export const generateFacebookPost = async (topic: string): Promise<string> => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `${SYSTEM_PROMPT}\n\nChủ đề hôm nay: ${topic}\nHãy viết một bài đăng Facebook chi tiết và thú vị.`;
    
    const result = await withRetry(() => model.generateContent(prompt));
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating post:', error);
    throw new Error('Failed to generate content from Gemini');
  }
};

export const generateAIImage = (topic: string): string => {
  const encodedTopic = encodeURIComponent(`Beautiful Vietnam, ${topic}, landscape, 4k, professional photography`);
  return `https://image.pollinations.ai/prompt/${encodedTopic}?nologo=true&seed=${Math.floor(Math.random() * 1000)}`;
};

export const generateReply = async (userMessage: string): Promise<string> => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `${SYSTEM_PROMPT}\n\nNgười dùng nhắn tin/bình luận: "${userMessage}"\nHãy viết câu trả lời ngắn gọn, thân thiện và lịch sự. Không được trả lời quá dài.`;
    
    const result = await withRetry(() => model.generateContent(prompt));
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating reply:', error);
    return "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi lại trong thời gian sớm nhất.";
  }
};
