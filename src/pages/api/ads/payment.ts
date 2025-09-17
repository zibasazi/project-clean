// src/pages/api/ads/payment.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Payment } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let payments: Payment[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت پرداخت
    const payment: Payment = req.body;
    payment.id = Math.random().toString(36).substr(2, 9);
    payment.createdAt = Date.now();
    payment.status = 'pending';
    payments.push(payment);
    res.status(201).json(payment);
  } else if (req.method === 'GET') {
    // لیست پرداخت‌ها
    const { adId } = req.query;
    const filtered = adId ? payments.filter(p => p.adId === adId) : payments;
    res.status(200).json(filtered);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
