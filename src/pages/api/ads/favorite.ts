// src/pages/api/ads/favorite.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Favorite } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let favorites: Favorite[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // افزودن به علاقه‌مندی
    const fav: Favorite = req.body;
    favorites.push(fav);
    res.status(201).json(fav);
  } else if (req.method === 'DELETE') {
    // حذف از علاقه‌مندی
    const { userId, adId } = req.body;
    favorites = favorites.filter(f => !(f.userId === userId && f.adId === adId));
    res.status(204).end();
  } else {
    res.setHeader('Allow', ['POST', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
