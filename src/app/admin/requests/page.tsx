
'use client'

import * as React from 'react';
import { MoreHorizontal, PlusCircle, CheckCircle, XCircle, Hourglass, Loader2, AlertCircle, Search } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminRequests, deleteRequest, updateRequestStatus } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebounceValue } from 'usehooks-ts';
import { Input } from '@/components/ui/input';

dayjs.extend(jalaliday);
dayjs.locale('fa');

const getTruncatedText = (text: string, length = 50) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

const statusBadges: Record<RequestData['status'], React.ReactNode> = {
  pending: <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">در انتظار</Badge>,
  approved: <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">تایید شده</Badge>,
  rejected: <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">رد شده</Badge>,
};


const RequestTableRow = ({ request, onMutate }: { 
    request: RequestData & { formattedDate: string },
    onMutate: (id: string) => void,
}) => {
  const { toast } = useToast();
  
  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateRequestStatus(id, status);
      const statusText = status === 'approved' ? 'تایید شده' : 'رد شده';
      toast({ title: "موفق", description: `وضعیت درخواست با موفقیت به '${statusText}' تغییر یافت.` });
      onMutate(id);
    } catch (err: any) {
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : err.message || "مشکلی در به‌روزرسانی وضعیت درخواست پیش آمد.";
        toast({ title: "خطا", description, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
        await deleteRequest(id);
        toast({ title: "موفق", description: "درخواست با موفقیت حذف شد." });
        onMutate(id);
    } catch (err: any) {
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : err.message || "مشکلی در حذف درخواست پیش آمد.";
        toast({ title: "خطا", description, variant: "destructive" });
    }
  };

  return (
    <TableRow>
      <TableCell className="font-medium">
        <div className="font-semibold">{getTruncatedText(request.title, 35)}</div>
        <div className="text-xs text-muted-foreground md:hidden">
            {request.userName}
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">{request.userName}</TableCell>
      <TableCell>
        <Badge variant="outline">{getTruncatedText(request.categoryPath, 25)}</Badge>
      </TableCell>
      <TableCell className="hidden sm:table-cell">{request.formattedDate}</TableCell>
      <TableCell>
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
                <DropdownMenuItem onClick={() => handleStatusChange(request.id, 'approved')}>
                    <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                    تایید کردن
                </DropdownMenuItem>
            )}
            {request.status !== 'rejected' && (
                <DropdownMenuItem onClick={() => handleStatusChange(request.id, 'rejected')}>
                    <XCircle className="w-4 h-4 text-red-500 ml-2" />
                    رد کردن
                </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>ویرایش</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(request.id)} className="text-destructive focus:text-destructive">حذف دائمی</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

const RequestTable = ({ status, searchQuery }: { 
  status: 'pending' | 'approved' | 'rejected' | 'all',
  searchQuery: string 
}) => {
  const [requests, setRequests] = React.useState<(RequestData & { formattedDate: string })[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);

  const fetchRequests = React.useCallback(async (cursor: string | null = null, isNewSearch = false) => {
    if (loading && cursor) return;
    setLoading(true);
    if (!cursor || isNewSearch) {
      setError(null);
      setRequests([]);
    }

    try {
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getAdminRequests({
        lastDocId: isNewSearch ? null : cursor,
        pageSize: 20,
        status: status === 'all' ? 'all' : status,
        searchQuery: searchQuery || undefined,
      });

      const formattedNewRequests = newRequests.map(req => ({
          ...req,
          formattedDate: dayjs(req.timestamp).format('YYYY/MM/DD')
      }));
      
      setRequests(prev => (isNewSearch || !cursor) ? formattedNewRequests : [...prev, ...formattedNewRequests]);
      setNextCursor(newNextCursor);
      setHasMore(newHasMore);
    } catch (err: any) {
      console.error("Error fetching requests: ", err);
      if (err.code === 'unavailable') {
        setError("عدم اتصال به سرور. لطفاً اینترنت خود را بررسی کنید.");
      } else {
        setError("مشکلی در دریافت درخواست‌ها پیش آمد.");
      }
    } finally {
      setLoading(false);
    }
  }, [status, searchQuery, loading]); // Added 'loading' dependency back
  
  React.useEffect(() => {
    fetchRequests(null, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, searchQuery]);

  const handleMutate = (mutatedRequestId: string) => {
    // Instantly remove the item from the list for a fast and smooth UX.
    // No slow refetching needed.
    setRequests(prev => prev.filter(req => req.id !== mutatedRequestId));
  };

  const tableIsLoading = loading && requests.length === 0;

  return (
    <Card>
      <CardContent className="pt-6">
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
              <TableHead scope="col">عنوان</TableHead>
              <TableHead scope="col" className="hidden md:table-cell">کاربر</TableHead>
              <TableHead scope="col">دسته‌بندی</TableHead>
              <TableHead scope="col" className="hidden sm:table-cell">تاریخ</TableHead>
              <TableHead scope="col">وضعیت</TableHead>
              <TableHead scope="col" className="text-left"><span className="sr-only">عملیات</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableIsLoading && Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[120px] rounded-full" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
            {requests.map((request) => (
              <RequestTableRow key={request.id} request={request} onMutate={handleMutate} />
            ))}
            {!loading && requests.length === 0 && (
              <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                      {searchQuery ? `هیچ نتیجه‌ای برای "${searchQuery}" یافت نشد.` : error ? "امکان بارگذاری داده‌ها وجود ندارد." : "هیچ درخواستی در این وضعیت یافت نشد."}
                  </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
         {hasMore && !searchQuery && (
          <div className="flex justify-center mt-6">
              <Button onClick={() => fetchRequests(nextCursor)} disabled={loading}>
                  {loading ? <><Loader2 className="ms-2 h-4 w-4 animate-spin"/> در حال بارگذاری...</> : 'بارگذاری موارد بیشتر'}
              </Button>
          </div>
         )}
      </CardContent>
    </Card>
  );
}

export default function AdminRequestsPage() {
  const [activeTab, setActiveTab] = React.useState('pending');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [debouncedSearchTerm] = useDebounceValue(searchTerm, 500);

  return (
    <div dir="rtl">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight">مدیریت درخواست‌ها</h1>
          <p className="text-muted-foreground">تایید، رد، ویرایش و حذف درخواست‌های ثبت شده.</p>
        </div>
        <div className="w-full sm:w-auto flex gap-2">
            <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="جستجو در عنوان درخواست..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="ps-10"
                />
            </div>
            <Button disabled>
              <PlusCircle className="ms-2 h-4 w-4" />
              افزودن
            </Button>
        </div>
      </header>

      <Tabs defaultValue="pending" onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
          <TabsTrigger value="pending">در انتظار تایید</TabsTrigger>
          <TabsTrigger value="approved">تایید شده</TabsTrigger>
          <TabsTrigger value="rejected">رد شده</TabsTrigger>
          <TabsTrigger value="all">همه</TabsTrigger>
        </TabsList>
        <TabsContent value="pending"><RequestTable status="pending" searchQuery={debouncedSearchTerm} /></TabsContent>
        <TabsContent value="approved"><RequestTable status="approved" searchQuery={debouncedSearchTerm} /></TabsContent>
        <TabsContent value="rejected"><RequestTable status="rejected" searchQuery={debouncedSearchTerm} /></TabsContent>
        <TabsContent value="all"><RequestTable status="all" searchQuery={debouncedSearchTerm} /></TabsContent>
      </Tabs>
    </div>
  );
}
