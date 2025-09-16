import { NextRequest, NextResponse } from 'next/server';
import { NotificationCampaignService, NotificationType, NotificationChannel, NotificationPriority } from '@/lib/admin/notification-campaigns';
import { verifyAdminToken } from '@/lib/admin/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = {
      status: searchParams.get('status') || '',
      type: searchParams.get('type') || '',
      search: searchParams.get('search') || ''
    };

    const result = await NotificationCampaignService.getCampaigns(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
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
    const { 
      name, 
      description, 
      type, 
      priority, 
      channels, 
      template, 
      recipients, 
      schedule 
    } = body;

    if (!name || !type || !channels || !template || !recipients || !schedule) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await NotificationCampaignService.createCampaign({
      name,
      description: description || '',
      type: type as NotificationType,
      priority: priority as NotificationPriority,
      channels: channels as NotificationChannel[],
      template,
      recipients,
      schedule
    });

    if (result.success) {
      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to create campaign' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { error: 'Failed to create campaign' },
      { status: 500 }
    );
  }
}
