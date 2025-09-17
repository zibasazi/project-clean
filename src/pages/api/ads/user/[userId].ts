// src/pages/api/ads/user/[userId].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Ad } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let ads: Ad[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userId } = req.query;
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
  const userAds = ads.filter(ad => ad.userId === userId);
  res.status(200).json(userAds);
}
