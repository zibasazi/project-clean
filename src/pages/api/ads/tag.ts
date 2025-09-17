// src/pages/api/ads/tag.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Tag } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let tags: Tag[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت تگ
    const tag: Tag = req.body;
    tag.id = Math.random().toString(36).substr(2, 9);
    tags.push(tag);
    res.status(201).json(tag);
  } else if (req.method === 'GET') {
    // لیست تگ‌ها
    res.status(200).json(tags);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
