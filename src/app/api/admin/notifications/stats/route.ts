import { NextRequest, NextResponse } from 'next/server';
import { NotificationService, NotificationCampaignService } from '@/lib/admin/notifications';
import { verifyAdminToken } from '@/lib/admin/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'notifications';

    let stats;

    if (type === 'notifications') {
      stats = await NotificationService.getNotificationStats();
    } else if (type === 'campaigns') {
      stats = await NotificationCampaignService.getCampaignStats();
    } else {
      return NextResponse.json(
        { error: 'Invalid stats type' },
        { status: 400 }
      );
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
