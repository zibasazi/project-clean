// src/pages/api/ads/report.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { Report } from '@/models/ad-ecosystem';

// Mock in-memory DB (replace with real DB integration)
let reports: Report[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // ثبت گزارش تخلف
    const report: Report = req.body;
    report.id = Math.random().toString(36).substr(2, 9);
    report.createdAt = Date.now();
    report.status = 'pending';
    reports.push(report);
    res.status(201).json(report);
  } else if (req.method === 'GET') {
    // لیست گزارش‌ها
    res.status(200).json(reports);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
