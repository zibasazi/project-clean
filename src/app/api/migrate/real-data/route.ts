// Migration API for Real Data
import { NextRequest, NextResponse } from 'next/server';
import { migrateRealDataToFirebase } from '@/lib/services/real-data-service';
import { realDataService } from '@/lib/services/real-data-service';

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();
    
    if (action === 'migrate') {
      await migrateRealDataToFirebase();
      return NextResponse.json({ 
        success: true, 
        message: 'Real data migrated successfully' 
      });
    }
    
    if (action === 'clear') {
      // Clear all data (for testing)
      const usersSnapshot = await realDataService.getUsers(1000);
      const requestsSnapshot = await realDataService.getRequests({}, 1000);
      const adsSnapshot = await realDataService.getAds({}, 1000);
      
      // Delete all documents
      for (const doc of usersSnapshot.docs) {
        await realDataService.deleteUser(doc.id);
      }
      for (const doc of requestsSnapshot.docs) {
        await realDataService.deleteRequest(doc.id);
      }
      for (const doc of adsSnapshot.docs) {
        await realDataService.deleteAd(doc.id);
      }
      
      return NextResponse.json({ 
        success: true, 
        message: 'All data cleared successfully' 
      });
    }
    
    return NextResponse.json({ 
      success: false, 
      message: 'Invalid action' 
    }, { status: 400 });
    
  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message 
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Get data counts
    const usersSnapshot = await realDataService.getUsers(1000);
    const requestsSnapshot = await realDataService.getRequests({}, 1000);
    const adsSnapshot = await realDataService.getAds({}, 1000);
    
    return NextResponse.json({
      success: true,
      data: {
        users: usersSnapshot.docs.length,
        requests: requestsSnapshot.docs.length,
        ads: adsSnapshot.docs.length
      }
    });
    
  } catch (error: any) {
    console.error('Get data counts error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message 
    }, { status: 500 });
  }
}
