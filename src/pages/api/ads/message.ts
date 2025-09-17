// src/pages/api/ads/message.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Message } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let messages: Message[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ارسال پیام
    const msg: Message = req.body;
    msg.id = Math.random().toString(36).substr(2, 9);
    msg.createdAt = Date.now();
    msg.read = false;
    messages.push(msg);
    res.status(201).json(msg);
  } else if (req.method === 'GET') {
    // لیست پیام‌ها
    const { adId } = req.query;
    const filtered = adId ? messages.filter(m => m.adId === adId) : messages;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
