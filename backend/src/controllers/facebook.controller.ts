import { Request, Response } from 'express';
import axios from 'axios';
import dbPromise from '../db/database';
import { generateFacebookPost, generateAIImage } from '../services/gemini.service';
import { postToFacebook } from '../services/facebook.service';

export const connectFacebook = async (req: Request, res: Response): Promise<void> => {
  const { accessToken } = req.body;

  if (!accessToken) {
    res.status(400).json({ message: 'User Access Token is required' });
    return;
  }

  try {
    const response = await axios.get(`https://graph.facebook.com/v19.0/me/accounts`, {
      params: {
        access_token: accessToken,
        fields: 'id,name,access_token'
      }
    });

    const pages = response.data.data;
    const db = await dbPromise;

    for (const page of pages) {
      await db.run(
        `INSERT INTO facebook_pages (id, name, access_token) 
         VALUES (?, ?, ?) 
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, access_token=excluded.access_token`,
        [page.id, page.name, page.access_token]
      );
    }

    res.status(200).json({
      message: 'Successfully fetched and saved Facebook Pages',
      pages: pages.map((p: any) => ({ id: p.id, name: p.name }))
    });
  } catch (error: any) {
    console.error('Facebook Graph API Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to fetch pages from Facebook', error: error.response?.data });
  }
};

export const getPages = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await dbPromise;
    const pages = await db.all('SELECT id, name FROM facebook_pages');
    res.status(200).json(pages);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const saveSelectedPage = async (req: Request, res: Response): Promise<void> => {
  const { pageId } = req.body;
  if (!pageId) {
    res.status(400).json({ message: 'Page ID is required' });
    return;
  }
  
  try {
    const db = await dbPromise;
    const page = await db.get('SELECT access_token FROM facebook_pages WHERE id = ?', [pageId]);
    if (!page) {
      res.status(404).json({ message: 'Page not found in DB' });
      return;
    }
    
    await db.run(
      `INSERT INTO settings (id, pageId, pageToken) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET pageId=excluded.pageId, pageToken=excluded.pageToken`,
      [pageId, page.access_token]
    );
    
    res.status(200).json({ message: 'Page selected successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const generatePost = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await dbPromise;
    const settings = await db.get('SELECT pageId, pageToken FROM settings WHERE id = 1');
    
    if (!settings || !settings.pageId || !settings.pageToken) {
      res.status(400).json({ message: 'Chưa cấu hình Fanpage đích. Vui lòng vào Quản lý Trang để chọn!' });
      return;
    }
    
    const VIETNAM_TOPICS = ['Vẻ đẹp thiên nhiên Vịnh Hạ Long', 'Phở truyền thống Hà Nội', 'Áo dài Việt Nam', 'Cảnh đẹp Sapa', 'Cố đô Huế', 'Bãi biển Phú Quốc'];
    const randomTopic = VIETNAM_TOPICS[Math.floor(Math.random() * VIETNAM_TOPICS.length)];
    
    console.log(`Đang tạo bài viết và ảnh cho chủ đề: ${randomTopic}`);
    const content = await generateFacebookPost(randomTopic);
    const imageUrl = generateAIImage(randomTopic);
    
    const resPost = await postToFacebook(settings.pageId, content, settings.pageToken, imageUrl);
    
    await db.run(
      `INSERT INTO ai_posts (topic, content, imageUrl, fbPostId, pageId) VALUES (?, ?, ?, ?, ?)`,
      [randomTopic, content, imageUrl, resPost.id, settings.pageId]
    );
    
    res.status(200).json({ message: 'Đã tạo bài viết kèm ảnh AI và đăng thành công!', postId: resPost.id });
  } catch (error: any) {
    res.status(500).json({ message: 'Lỗi đăng bài', error: error.message });
  }
};

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await dbPromise;
    const settings = await db.get('SELECT pageId, pageToken FROM settings WHERE id = 1');
    
    if (!settings || !settings.pageId || !settings.pageToken) {
      res.status(400).json({ message: 'Chưa cấu hình Fanpage đích. Vui lòng vào Quản lý Trang để chọn!' });
      return;
    }

    const { pageId, pageToken } = settings;

    const pageRes = await axios.get(`https://graph.facebook.com/v19.0/${pageId}`, {
      params: {
        fields: 'followers_count,fan_count',
        access_token: pageToken
      }
    });

    const postsRes = await axios.get(`https://graph.facebook.com/v19.0/${pageId}/published_posts`, {
      params: {
        fields: 'id,message,created_time,likes.summary(total_count),comments.summary(total_count)',
        limit: 10,
        access_token: pageToken
      }
    });

    const pageData = pageRes.data;
    const rawPosts = postsRes.data.data || [];
    
    const postsData = rawPosts.map((post: any) => {
      const likes = post.likes?.summary?.total_count || 0;
      const comments = post.comments?.summary?.total_count || 0;
      return {
        id: post.id,
        title: post.message ? (post.message.length > 50 ? post.message.substring(0, 50) + '...' : post.message) : 'Bài viết không có nội dung',
        time: new Date(post.created_time).toLocaleString('vi-VN'),
        status: 'Đã đăng',
        engagement: likes + comments
      };
    });

    res.status(200).json({
      followers_count: pageData.followers_count || 0,
      fan_count: pageData.fan_count || 0,
      total_posts: rawPosts.length,
      recent_posts: postsData
    });

  } catch (error: any) {
    const errorMsg = error?.response?.data?.error?.message || error.message;
    console.error('Error fetching dashboard stats:', errorMsg);
    res.status(500).json({ message: 'Lỗi đồng bộ Dashboard', detail: errorMsg });
  }
};

export const getAiPostHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await dbPromise;
    const history = await db.all('SELECT * FROM ai_posts ORDER BY createdAt DESC LIMIT 50');
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const saveScheduleSettings = async (req: Request, res: Response): Promise<void> => {
  const { postFrequency, postTime } = req.body;
  try {
    const db = await dbPromise;
    await db.run(
      `INSERT INTO settings (id, postFrequency, postTime) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET postFrequency=excluded.postFrequency, postTime=excluded.postTime`,
      [postFrequency, postTime]
    );
    res.status(200).json({ message: 'Schedule updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
