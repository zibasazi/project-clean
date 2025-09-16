import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(
  request: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const { username } = params;

    if (!username) {
      return NextResponse.json({
        success: false,
        error: 'Username required',
        message: 'Username parameter is required',
        timestamp: Date.now()
      }, { status: 400 });
    }

    // Search for user by username
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('username', '==', username).get();

    if (snapshot.empty) {
      return NextResponse.json({
        success: false,
        error: 'User not found',
        message: 'User with this username not found',
        timestamp: Date.now()
      }, { status: 404 });
    }

    const userDoc = snapshot.docs[0];
    const userData = {
      id: userDoc.id,
      ...userDoc.data()
    };

    return NextResponse.json({
      success: true,
      data: userData,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Error getting user by username:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to get user',
      timestamp: Date.now()
    }, { status: 500 });
  }
}
