import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth/middleware';
import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export const POST = authMiddleware(async (req: AuthenticatedRequest) => {
  try {
    const followerId = req.user!.userId;
    const body = await req.json();
    const { followingId } = body;

    if (!followingId) {
      return NextResponse.json(
        { error: 'Following ID is required' },
        { status: 400 }
      );
    }

    if (followerId === followingId) {
      return NextResponse.json(
        { error: 'Cannot follow yourself' },
        { status: 400 }
      );
    }

    // Check if already following
    const existingFollow = await db
      .collection(COLLECTIONS.USER_FOLLOWS)
      .where('followerId', '==', followerId)
      .where('followingId', '==', followingId)
      .get();

    if (!existingFollow.empty) {
      return NextResponse.json(
        { error: 'Already following this user' },
        { status: 409 }
      );
    }

    // Create follow relationship
    await db.collection(COLLECTIONS.USER_FOLLOWS).add({
      followerId,
      followingId,
      createdAt: Date.now()
    });

    // Update follower count
    const followingUserRef = db.collection(COLLECTIONS.USERS).doc(followingId);
    const followingUserDoc = await followingUserRef.get();
    
    if (followingUserDoc.exists) {
      const currentData = followingUserDoc.data();
      await followingUserRef.update({
        followersCount: (currentData?.followersCount || 0) + 1
      });
    }

    // Update following count
    const followerUserRef = db.collection(COLLECTIONS.USERS).doc(followerId);
    const followerUserDoc = await followerUserRef.get();
    
    if (followerUserDoc.exists) {
      const currentData = followerUserDoc.data();
      await followerUserRef.update({
        followingCount: (currentData?.followingCount || 0) + 1
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error following user:', error);
    return NextResponse.json(
      { error: 'Failed to follow user' },
      { status: 500 }
    );
  }
});