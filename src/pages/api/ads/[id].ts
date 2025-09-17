// src/pages/api/ads/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Ad } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let ads: Ad[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (req.method === 'GET') {
    // مشاهده آگهی خاص
    const ad = ads.find((a) => a.id === id);
    if (!ad) return res.status(404).json({ error: 'Ad not found' });
    res.status(200).json(ad);
  } else if (req.method === 'PUT') {
    // ویرایش آگهی
    const idx = ads.findIndex((a) => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ad not found' });
    ads[idx] = { ...ads[idx], ...req.body };
    res.status(200).json(ads[idx]);
  } else if (req.method === 'DELETE') {
    // حذف آگهی
    ads = ads.filter((a) => a.id !== id);
    res.status(204).end();
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
