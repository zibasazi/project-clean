
'use client'

import * as React from 'react';
import { MoreHorizontal, PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminRequests, deleteRequest, updateRequestStatus } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

dayjs.extend(jalaliday);
dayjs.locale('fa');

const getTruncatedText = (text: string, length = 50) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

interface FormattedRequest extends RequestData {
  formattedDate: string;
}

const RequestTableRow = ({ 
    request, 
    onDelete,
    onStatusChange
}: { 
    request: FormattedRequest,
    onDelete: (id: string) => void,
    onStatusChange: (id: string, status: 'approved' | 'rejected') => void 
}) => {
  const statusBadges: Record<RequestData['status'], React.ReactNode> = {
    pending: <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">در انتظار</Badge>,
    approved: <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">تایید شده</Badge>,
    rejected: <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">رد شده</Badge>,
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{getTruncatedText(request.title)}</TableCell>
      <TableCell className="hidden sm:table-cell">{request.userName}</TableCell>
      <TableCell>
        <Badge variant="outline">{getTruncatedText(request.categoryPath, 25)}</Badge>
      </TableCell>
      <TableCell>{request.formattedDate}</TableCell>
      <TableCell className="hidden md:table-cell">
        {statusBadges[request.status] || <Badge variant="outline">نامشخص</Badge>}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost" aria-label={`عملیات برای "${request.title}"`}>
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>عملیات</DropdownMenuLabel>
            {request.status !== 'approved' && (
                <DropdownMenuItem onClick={() => onStatusChange(request.id, 'approved')}>
                    <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                    تایید کردن
                </DropdownMenuItem>
            )}
            {request.status !== 'rejected' && (
                <DropdownMenuItem onClick={() => onStatusChange(request.id, 'rejected')}>
                    <XCircle className="w-4 h-4 text-red-500 ml-2" />
                    رد کردن
                </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>ویرایش</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(request.id)} className="text-destructive focus:text-destructive">حذف دائمی</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

export default function AdminRequestsPage() {
  const { toast } = useToast();
  const [requests, setRequests] = React.useState<FormattedRequest[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  
  const fetchRequests = React.useCallback(async (cursor: string | null = null) => {
    if (loading && cursor) return;
    setLoading(true);
    if (!cursor) setError(null);

    try {
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getAdminRequests({
        lastDocId: cursor,
        pageSize: 20
      });

      const formattedNewRequests = newRequests.map(req => ({
          ...req,
          formattedDate: dayjs(req.timestamp).format('YYYY/MM/DD')
      }));
      
      setRequests(prev => cursor ? [...prev, ...formattedNewRequests] : formattedNewRequests);
      setNextCursor(newNextCursor);
      setHasMore(newHasMore);
    } catch (err) {
      console.error("Error fetching requests: ", err);
      const errorMessage = "مشکلی در دریافت درخواست‌ها پیش آمد.";
      setError(errorMessage);
      toast({ title: "خطا", description: errorMessage, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [loading, toast]);
  
  React.useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMoreRequests = () => {
    if (!nextCursor || !hasMore || loading) return;
    fetchRequests(nextCursor);
  };

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    const originalRequests = [...requests];
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    
    const result = await updateRequestStatus(id, status);
    if (result.success) {
      toast({ title: "موفق", description: result.message });
    } else {
      setRequests(originalRequests);
      toast({ title: "خطا", description: result.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    const originalRequests = [...requests];
    setRequests(prev => prev.filter(req => req.id !== id));

    const result = await deleteRequest(id);
    if (result.success) {
        toast({
            title: "موفق",
            description: result.message,
        });
    } else {
        setRequests(originalRequests);
        toast({
            title: "خطا",
            description: result.message,
            variant: "destructive"
        });
    }
  };

  const tableIsLoading = loading && requests.length === 0;

  return (
    <div dir="rtl">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight">مدیریت درخواست‌ها</h1>
          <p className="text-muted-foreground">تایید، رد، ویرایش و حذف درخواست‌های ثبت شده.</p>
        </div>
        <Button disabled>
          <PlusCircle className="ms-2 h-4 w-4" />
          افزودن درخواست جدید
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>لیست تمام درخواست‌ها</CardTitle>
          <CardDescription>
            در این بخش می‌توانید تمام آگهی‌های ثبت شده در سامانه را مدیریت کنید.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && !tableIsLoading && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>خطا</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">عنوان درخواست</TableHead>
                <TableHead scope="col" className="hidden sm:table-cell">کاربر</TableHead>
                <TableHead scope="col">دسته‌بندی</TableHead>
                <TableHead scope="col">تاریخ ثبت</TableHead>
                <TableHead scope="col" className="hidden md:table-cell">وضعیت</TableHead>
                <TableHead scope="col" className="text-left">
                  <span className="sr-only">عملیات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableIsLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[120px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {requests.map((request) => (
                <RequestTableRow 
                  key={request.id} 
                  request={request} 
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {!loading && requests.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        {error ? "امکان بارگذاری داده‌ها وجود ندارد." : "هیچ درخواستی یافت نشد."}
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
           {hasMore && (
            <div className="flex justify-center mt-6">
                <Button onClick={fetchMoreRequests} disabled={loading}>
                    {loading ? 'در حال بارگذاری...' : 'بارگذاری موارد بیشتر'}
                </Button>
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
