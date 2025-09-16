import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;

    if (!userId) {
      return NextResponse.json({
        success: false,
        error: 'User ID required',
        message: 'User ID parameter is required',
        timestamp: Date.now()
      }, { status: 400 });
    }

    // Get user profile
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return NextResponse.json({
        success: false,
        error: 'User not found',
        message: 'User profile not found',
        timestamp: Date.now()
      }, { status: 404 });
    }

    const userData = {
      id: userDoc.id,
      ...userDoc.data()
    };

    // Get followers count
    const followersSnapshot = await db.collection('follows')
      .where('followingId', '==', userId)
      .get();
    
    // Get following count
    const followingSnapshot = await db.collection('follows')
      .where('followerId', '==', userId)
      .get();

    const profileData = {
      ...userData,
      followersCount: followersSnapshot.size,
      followingCount: followingSnapshot.size,
    };

    return NextResponse.json({
      success: true,
      data: profileData,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Error getting user profile:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to get user profile',
      timestamp: Date.now()
    }, { status: 500 });
  }
}
