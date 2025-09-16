import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/admin-auth';
import { Permission } from '@/lib/admin/permissions';
import { BackupService } from '@/lib/admin/backup';

async function handler(req: NextRequest) {
  try {
    const { method } = req;

    if (method === 'GET') {
      const jobs = await BackupService.getBackupJobs();
      const stats = await BackupService.getBackupStats();

      return NextResponse.json({
        success: true,
        data: {
          jobs,
          stats
        }
      });
    }

    if (method === 'POST') {
      const body = await req.json();
      const { configId, type = 'full' } = body;

      if (!configId) {
        return NextResponse.json(
          { success: false, message: 'شناسه پیکربندی الزامی است' },
          { status: 400 }
        );
      }

      const result = await BackupService.startBackup(
        configId,
        type,
        'current-admin-id' // In real app, get from auth context
      );

      return NextResponse.json({
        success: result.success,
        message: result.message,
        data: result.jobId ? { jobId: result.jobId } : undefined
      });
    }

    return NextResponse.json(
      { success: false, message: 'متد غیرمجاز' },
      { status: 405 }
    );

  } catch (error) {
    console.error('Backup management error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: 'خطا در مدیریت پشتیبان‌گیری' 
      },
      { status: 500 }
    );
  }
}

export const GET = withAdminAuth(handler, [Permission.MANAGE_BACKUPS]);
export const POST = withAdminAuth(handler, [Permission.MANAGE_BACKUPS]);
