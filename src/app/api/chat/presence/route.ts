import { NextRequest, NextResponse } from 'next/server';
import { rtdb } from '@/lib/firebase-admin';
import { RTDB_PATHS } from '@/lib/database/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, isOnline, status = 'available' } = body;

    if (!userId || typeof isOnline !== 'boolean') {
      return NextResponse.json(
        { error: 'User ID and online status are required' },
        { status: 400 }
      );
    }

    // Update presence in RTDB
    const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
    
    await presenceRef.set({
      userId,
      isOnline,
      lastSeen: Date.now(),
      status
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating presence:', error);
    return NextResponse.json(
      { error: 'Failed to update presence' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userIds = searchParams.get('userIds')?.split(',');

    if (!userIds || userIds.length === 0) {
      return NextResponse.json({ error: 'User IDs are required' }, { status: 400 });
    }

    // Get presence for multiple users
    const presenceData: any = {};
    
    for (const userId of userIds) {
      const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
      const snapshot = await presenceRef.get();
      presenceData[userId] = snapshot.val();
    }

    return NextResponse.json({ presence: presenceData });
  } catch (error) {
    console.error('Error fetching presence:', error);
    return NextResponse.json(
      { error: 'Failed to fetch presence' },
      { status: 500 }
    );
  }
}
