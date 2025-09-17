// src/pages/api/ads/search.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Ad } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let ads: Ad[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
  const { q, category, city, status } = req.query;
  let filtered = ads;
  if (q) filtered = filtered.filter(ad => ad.title.includes(String(q)) || ad.description.includes(String(q)));
  if (category) filtered = filtered.filter(ad => ad.category === category);
  if (city) filtered = filtered.filter(ad => ad.city === city);
  if (status) filtered = filtered.filter(ad => ad.status === status);
  res.status(200).json(filtered);
}
