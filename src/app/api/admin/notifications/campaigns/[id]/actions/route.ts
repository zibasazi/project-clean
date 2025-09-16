import { NextRequest, NextResponse } from 'next/server';
import { NotificationCampaignService } from '@/lib/admin/notification-campaigns';
import { verifyAdminToken } from '@/lib/admin/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json(
        { error: 'Action is required' },
        { status: 400 }
      );
    }

    let result;

    switch (action) {
      case 'start':
        result = await NotificationCampaignService.startCampaign(params.id);
        break;
      case 'pause':
        result = await NotificationCampaignService.pauseCampaign(params.id);
        break;
      case 'resume':
        result = await NotificationCampaignService.resumeCampaign(params.id);
        break;
      case 'cancel':
        result = await NotificationCampaignService.cancelCampaign(params.id);
        break;
      case 'duplicate':
        result = await NotificationCampaignService.duplicateCampaign(params.id);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    if (result.success) {
      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to perform action' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error performing campaign action:', error);
    return NextResponse.json(
      { error: 'Failed to perform action' },
      { status: 500 }
    );
  }
}
