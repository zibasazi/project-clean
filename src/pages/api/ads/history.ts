// src/pages/api/ads/history.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { AdHistory } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let history: AdHistory[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت رویداد تاریخچه
    const h: AdHistory = req.body;
    h.id = Math.random().toString(36).substr(2, 9);
    h.timestamp = Date.now();
    history.push(h);
    res.status(201).json(h);
  } else if (req.method === 'GET') {
    // لیست تاریخچه
    const { adId } = req.query;
    const filtered = adId ? history.filter(h => h.adId === adId) : history;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
