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

    // Find and delete follow relationship
    const followQuery = await db
      .collection(COLLECTIONS.USER_FOLLOWS)
      .where('followerId', '==', followerId)
      .where('followingId', '==', followingId)
      .get();

    if (followQuery.empty) {
      return NextResponse.json(
        { error: 'Not following this user' },
        { status: 404 }
      );
    }

    // Delete follow relationship
    const followDoc = followQuery.docs[0];
    await followDoc.ref.delete();

    // Update follower count
    const followingUserRef = db.collection(COLLECTIONS.USERS).doc(followingId);
    const followingUserDoc = await followingUserRef.get();
    
    if (followingUserDoc.exists) {
      const currentData = followingUserDoc.data();
      const newFollowersCount = Math.max((currentData?.followersCount || 0) - 1, 0);
      await followingUserRef.update({
        followersCount: newFollowersCount
      });
    }

    // Update following count
    const followerUserRef = db.collection(COLLECTIONS.USERS).doc(followerId);
    const followerUserDoc = await followerUserRef.get();
    
    if (followerUserDoc.exists) {
      const currentData = followerUserDoc.data();
      const newFollowingCount = Math.max((currentData?.followingCount || 0) - 1, 0);
      await followerUserRef.update({
        followingCount: newFollowingCount
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return NextResponse.json(
      { error: 'Failed to unfollow user' },
      { status: 500 }
    );
  }
});