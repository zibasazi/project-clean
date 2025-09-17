// src/pages/api/ads/settings.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Settings } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let settings: Settings[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت یا ویرایش تنظیمات
    const setting: Settings = req.body;
    const idx = settings.findIndex(s => s.key === setting.key);
    if (idx !== -1) settings[idx] = setting;
    else settings.push(setting);
    res.status(201).json(setting);
  } else if (req.method === 'GET') {
    // لیست تنظیمات
    res.status(200).json(settings);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
