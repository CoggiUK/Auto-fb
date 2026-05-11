import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupCronJobs } from './services/cron.service';
import { login } from './controllers/auth.controller';
import { verifyToken } from './middlewares/auth.middleware';
import { initDb } from './db/database';
import dbPromise from './db/database';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

import { connectFacebook, getPages, saveSelectedPage, generatePost, getDashboardStats, getAiPostHistory, saveScheduleSettings } from './controllers/facebook.controller';

// Auth Route
app.post('/api/auth/login', login);

// Secure Routes
app.post('/api/facebook/connect', verifyToken, connectFacebook);
app.get('/api/facebook/pages', verifyToken, getPages);
app.post('/api/settings/page', verifyToken, saveSelectedPage);
app.post('/api/settings/schedule', verifyToken, saveScheduleSettings);
app.post('/api/posts/generate', verifyToken, generatePost);
app.get('/api/dashboard/stats', verifyToken, getDashboardStats);
app.get('/api/posts/ai-history', verifyToken, getAiPostHistory);

app.get('/api/settings', verifyToken, async (req: Request, res: Response) => {
  try {
    const db = await dbPromise;
    const settings = await db.get('SELECT pageId FROM settings WHERE id = 1');
    res.json(settings || { message: 'Chưa có cấu hình' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Routes cơ bản
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Auto FB AI Server is running!' });
});

// Endpoint cho Webhook FB
app.get('/webhook', (req: Request, res: Response) => {
  const VERIFY_TOKEN = process.env.FB_VERIFY_TOKEN;
  
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.status(400).send('Bad request');
  }
});

app.post('/webhook', (req: Request, res: Response) => {
  const body = req.body;

  if (body.object === 'page') {
    body.entry.forEach((entry: any) => {
      const webhook_event = entry.messaging[0];
      console.log('Received event:', webhook_event);
      // Gọi Facebook Service để xử lý và Gemini AI trả lời
    });
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

initDb().then(() => {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    // Bắt đầu cronjobs
    setupCronJobs();
  });
}).catch(err => {
  console.error('Failed to init DB', err);
});

