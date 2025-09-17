// src/pages/api/ads/admin.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Ad } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let ads: Ad[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // لیست همه آگهی‌ها برای ادمین
    res.status(200).json(ads);
  } else if (req.method === 'PUT') {
    // تایید یا رد آگهی
    const { id, status } = req.body;
    const idx = ads.findIndex((a) => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ad not found' });
    ads[idx].status = status;
    res.status(200).json(ads[idx]);
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
