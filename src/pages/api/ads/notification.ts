// src/pages/api/ads/notification.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Notification } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let notifications: Notification[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت اعلان
    const notification: Notification = req.body;
    notification.id = Math.random().toString(36).substr(2, 9);
    notification.createdAt = Date.now();
    notification.read = false;
    notifications.push(notification);
    res.status(201).json(notification);
  } else if (req.method === 'GET') {
    // لیست اعلان‌ها
    const { userId } = req.query;
    const filtered = userId ? notifications.filter(n => n.userId === userId) : notifications;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
