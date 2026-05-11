import axios from 'axios';
import dotenv from 'dotenv';
import { generateReply } from './gemini.service';

dotenv.config();

const FB_GRAPH_API = 'https://graph.facebook.com/v19.0';
const PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN || '';

export const sendReplyMessage = async (senderId: string, message: string, pageToken: string) => {
  try {
    const aiReply = await generateReply(message);
    
    await axios.post(`${FB_GRAPH_API}/me/messages?access_token=${pageToken}`, {
      recipient: { id: senderId },
      message: { text: aiReply }
    });
    console.log('Successfully replied to user', senderId);
  } catch (error) {
    console.error('Error sending reply via Facebook Graph API:', error);
  }
};

export const postToFacebook = async (pageId: string, text: string, pageToken: string, imageUrl?: string) => {
  try {
    const endpoint = imageUrl 
      ? `${FB_GRAPH_API}/${pageId}/photos`
      : `${FB_GRAPH_API}/${pageId}/feed`;

    const payload = imageUrl 
      ? { url: imageUrl, caption: text, access_token: pageToken }
      : { message: text, access_token: pageToken };

    const response = await axios.post(endpoint, payload);
    console.log('Successfully posted to Facebook:', response.data.id);
    return response.data;
  } catch (error: any) {
    console.error('Error posting to Facebook:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || error.message);
  }
};
