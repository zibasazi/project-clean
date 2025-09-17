// src/pages/api/ads/seo.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { SEO } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let seos: SEO[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت سئو
    const seo: SEO = req.body;
    seos.push(seo);
    res.status(201).json(seo);
  } else if (req.method === 'GET') {
    // لیست سئوها
    const { adId } = req.query;
    const filtered = adId ? seos.filter(s => s.adId === adId) : seos;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
