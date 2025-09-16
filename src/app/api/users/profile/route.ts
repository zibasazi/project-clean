import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth/middleware';
import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export const GET = authMiddleware(async (req: AuthenticatedRequest) => {
  try {
    const userId = req.user!.userId;

    const userDoc = await db
      .collection(COLLECTIONS.USERS)
      .doc(userId)
      .get();

    if (!userDoc.exists) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const userData = userDoc.data();
    
    // Remove sensitive data
    const { ...safeUserData } = userData;
    delete safeUserData.email;

    return NextResponse.json({ user: safeUserData });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
});

export const PUT = authMiddleware(async (req: AuthenticatedRequest) => {
  try {
    const userId = req.user!.userId;
    const body = await req.json();
    
    const { displayName, bio, location, website, socialLinks } = body;

    const updateData: any = {
      updatedAt: Date.now()
    };

    if (displayName !== undefined) updateData.displayName = displayName;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (website !== undefined) updateData.website = website;
    if (socialLinks !== undefined) updateData.socialLinks = socialLinks;

    await db
      .collection(COLLECTIONS.USERS)
      .doc(userId)
      .update(updateData);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json(
      { error: 'Failed to update user profile' },
      { status: 500 }
    );
  }
});
