import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    message: 'Admin API is working',
    timestamp: new Date().toISOString(),
    status: 'ok'
  });
}
