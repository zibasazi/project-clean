import { NextRequest, NextResponse } from 'next/server';
import { NotificationService, NotificationType, NotificationChannel, NotificationPriority } from '@/lib/admin/notifications';
import { verifyAdminToken } from '@/lib/admin/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = {
      type: searchParams.get('type') || '',
      status: searchParams.get('status') || '',
      search: searchParams.get('search') || ''
    };

    const result = await NotificationService.getNotifications(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, priority, title, message, channels, recipients } = body;

    if (!type || !title || !message || !channels || !recipients) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await NotificationService.sendNotification({
      type: type as NotificationType,
      priority: priority as NotificationPriority,
      title,
      message,
      channels: channels as NotificationChannel[],
      recipients
    });

    if (result.success) {
      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to send notification' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error sending notification:', error);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    );
  }
}
