// src/pages/api/ads/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Ad } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let ads: Ad[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // لیست همه آگهی‌ها
    res.status(200).json(ads);
  } else if (req.method === 'POST') {
    // ثبت آگهی جدید
    const ad: Ad = req.body;
    ad.id = Math.random().toString(36).substr(2, 9);
    ad.timestamp = Date.now();
    ads.push(ad);
    res.status(201).json(ad);
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
