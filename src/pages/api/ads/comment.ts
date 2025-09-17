// src/pages/api/ads/comment.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Comment } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let comments: Comment[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت نظر
    const comment: Comment = req.body;
    comment.id = Math.random().toString(36).substr(2, 9);
    comment.createdAt = Date.now();
    comments.push(comment);
    res.status(201).json(comment);
  } else if (req.method === 'GET') {
    // لیست نظرات
    const { adId } = req.query;
    const filtered = adId ? comments.filter(c => c.adId === adId) : comments;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
