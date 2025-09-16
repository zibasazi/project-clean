import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth/middleware';
import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export const POST = authMiddleware(async (req: AuthenticatedRequest) => {
  try {
    const userId = req.user!.userId;
    const body = await req.json();
    const { username } = body;

    if (!username || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json(
        { error: 'Username must be 3-20 characters long and contain only letters, numbers, and underscores' },
        { status: 400 }
      );
    }

    // Check if username is already taken
    const existingUser = await db
      .collection(COLLECTIONS.USERS)
      .where('username', '==', username)
      .where('uid', '!=', userId)
      .get();

    if (!existingUser.empty) {
      return NextResponse.json(
        { error: 'Username is already taken' },
        { status: 409 }
      );
    }

    // Update username
    await db
      .collection(COLLECTIONS.USERS)
      .doc(userId)
      .update({
        username,
        updatedAt: Date.now()
      });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating username:', error);
    return NextResponse.json(
      { error: 'Failed to update username' },
      { status: 500 }
    );
  }
});

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Check if username is available
    const existingUser = await db
      .collection(COLLECTIONS.USERS)
      .where('username', '==', username)
      .get();

    const isAvailable = existingUser.empty;

    return NextResponse.json({ 
      username, 
      isAvailable 
    });
  } catch (error) {
    console.error('Error checking username availability:', error);
    return NextResponse.json(
      { error: 'Failed to check username availability' },
      { status: 500 }
    );
  }
};
