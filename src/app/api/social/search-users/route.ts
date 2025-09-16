import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, type = 'all', limit = 20, offset = 0, onlineOnly = false, verifiedOnly = false, role } = body;

    if (!query || query.trim().length < 2) {
      return NextResponse.json({
        success: false,
        error: 'Query too short',
        message: 'Search query must be at least 2 characters',
        timestamp: Date.now()
      }, { status: 400 });
    }

    // Get all users from Firestore
    const usersRef = db.collection('users');
    let usersQuery = usersRef;

    // Apply filters
    if (role) {
      usersQuery = usersQuery.where('role', '==', role);
    }

    if (onlineOnly) {
      usersQuery = usersQuery.where('isOnline', '==', true);
    }

    if (verifiedOnly) {
      usersQuery = usersQuery.where('isVerified', '==', true);
    }

    const snapshot = await usersQuery.get();
    let users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter by search query
    const searchQuery = query.toLowerCase();
    users = users.filter(user => {
      const username = user.username?.toLowerCase() || '';
      const displayName = user.displayName?.toLowerCase() || '';
      const name = user.name?.toLowerCase() || '';
      const email = user.email?.toLowerCase() || '';

      switch (type) {
        case 'username':
          return username.includes(searchQuery);
        case 'name':
          return displayName.includes(searchQuery) || name.includes(searchQuery);
        case 'email':
          return email.includes(searchQuery);
        case 'all':
        default:
          return username.includes(searchQuery) || 
                 displayName.includes(searchQuery) || 
                 name.includes(searchQuery) || 
                 email.includes(searchQuery);
      }
    });

    // Sort by relevance (exact matches first, then partial matches)
    users.sort((a, b) => {
      const aUsername = a.username?.toLowerCase() || '';
      const bUsername = b.username?.toLowerCase() || '';
      const aDisplayName = a.displayName?.toLowerCase() || '';
      const bDisplayName = b.displayName?.toLowerCase() || '';

      // Exact username match gets highest priority
      if (aUsername === searchQuery && bUsername !== searchQuery) return -1;
      if (bUsername === searchQuery && aUsername !== searchQuery) return 1;

      // Username starts with query
      if (aUsername.startsWith(searchQuery) && !bUsername.startsWith(searchQuery)) return -1;
      if (bUsername.startsWith(searchQuery) && !aUsername.startsWith(searchQuery)) return 1;

      // Display name starts with query
      if (aDisplayName.startsWith(searchQuery) && !bDisplayName.startsWith(searchQuery)) return -1;
      if (bDisplayName.startsWith(searchQuery) && !aDisplayName.startsWith(searchQuery)) return 1;

      // Online users first
      if (a.isOnline && !b.isOnline) return -1;
      if (b.isOnline && !a.isOnline) return 1;

      // Verified users first
      if (a.isVerified && !b.isVerified) return -1;
      if (b.isVerified && !a.isVerified) return 1;

      return 0;
    });

    // Apply pagination
    const total = users.length;
    const paginatedUsers = users.slice(offset, offset + limit);

    return NextResponse.json({
      success: true,
      data: {
        users: paginatedUsers,
        total,
        hasMore: offset + limit < total,
        query
      },
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to search users',
      timestamp: Date.now()
    }, { status: 500 });
  }
}
