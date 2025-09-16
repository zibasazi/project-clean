
'use client'

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getReportsForAdmin, resolveReport } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Check, Trash, Eye, Loader2 } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


dayjs.extend(jalaliday);
dayjs.locale('fa');

type ReportData = {
    id: string;
    requestId: string;
    reporterId: string;
    reason: string;
    status: 'new' | 'resolved';
    createdAt: number;
    requestTitle?: string;
};

export default function AdminReportsPage() {
    const { toast } = useToast();
    const [reports, setReports] = React.useState<ReportData[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = React.useState<string | null>(null);

    const fetchReports = React.useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const fetchedReports = await getReportsForAdmin();
            setReports(fetchedReports);
        } catch (err: any) {
            const description = err.code === 'unavailable'
                ? "اتصال به سرور برای دریافت گزارش‌ها برقرار نشد."
                : "مشکلی در بارگذاری گزارش‌ها پیش آمد.";
            setError(description);
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleResolve = async (reportId: string, action: 'dismiss' | 'delete-request') => {
        setIsSubmitting(reportId);
        try {
            await resolveReport(reportId, action);
            const message = action === 'dismiss' ? "گزارش بسته شد." : "آگهی متخلف حذف و گزارش بسته شد.";
            toast({ title: "موفق", description: message });
            await fetchReports(); // Refresh the list
        } catch (err: any) {
            const description = err.code === 'unavailable'
                ? "اتصال به سرور برقرار نشد."
                : err.message || "مشکلی در پردازش گزارش پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
        } finally {
            setIsSubmitting(null);
        }
    };

    return (
        <div dir="rtl">
            <header className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">مدیریت گزارش‌های تخلف</h1>
                <p className="text-muted-foreground">گزارش‌های ثبت شده توسط کاربران را بررسی و مدیریت کنید.</p>
            </header>

            <Card>
                <CardContent className="pt-6">
                    {error && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>خطا</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>عنوان آگهی</TableHead>
                                <TableHead className="hidden sm:table-cell">دلیل گزارش</TableHead>
                                <TableHead className="hidden md:table-cell">تاریخ</TableHead>
                                <TableHead>وضعیت</TableHead>
                                <TableHead className="text-left">عملیات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading && Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
                                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[100px]" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                                    <TableCell className="text-left"><Skeleton className="h-8 w-20" /></TableCell>
                                </TableRow>
                            ))}
                            {!loading && reports.map((report) => (
                                <TableRow key={report.id} className={report.status === 'resolved' ? 'opacity-50' : ''}>
                                    <TableCell className="font-medium">
                                        <div>{report.requestTitle || 'نامشخص'}</div>
                                        <div className="text-xs text-muted-foreground sm:hidden">{report.reason}</div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">{report.reason}</TableCell>
                                    <TableCell className="hidden md:table-cell">{dayjs(report.createdAt).format('YYYY/MM/DD')}</TableCell>
                                    <TableCell>
                                        {report.status === 'new' ? (
                                            <Badge variant="destructive">جدید</Badge>
                                        ) : (
                                            <Badge variant="secondary">بررسی شده</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-left">
                                        <div className="flex gap-2 justify-end">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/requests/${report.requestId}`} target="_blank">
                                                    <Eye className="w-4 h-4" />
                                                </Link>
                                            </Button>
                                            {report.status === 'new' && (
                                                <>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="destructive" size="sm" disabled={isSubmitting === report.id}>
                                                                {isSubmitting === report.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash className="w-4 h-4" />}
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent dir='rtl'>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>حذف آگهی و بستن گزارش</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    آیا اطمینان دارید؟ با این کار، آگهی مربوط به این گزارش برای همیشه حذف خواهد شد. این عمل غیرقابل بازگشت است.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>انصراف</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleResolve(report.id, 'delete-request')} className="bg-destructive hover:bg-destructive/90">
                                                                    بله، حذف کن
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                    
                                                    <Button variant="default" size="sm" onClick={() => handleResolve(report.id, 'dismiss')} disabled={isSubmitting === report.id}>
                                                      {isSubmitting === report.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Check className="w-4 h-4" />}
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!loading && reports.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                                        هیچ گزارشی برای نمایش وجود ندارد.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
