
'use client'

import * as React from 'react';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { collection, query, orderBy, doc, deleteDoc, getDocs, limit, startAfter, type QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

dayjs.extend(jalaliday);
dayjs.locale('fa'); // Set locale globally once

const getTruncatedText = (text: string, length = 50) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

// Moved RequestTableRow to be a stateless component that receives all its data as props.
const RequestTableRow = ({ 
    request, 
    onDelete 
}: { 
    request: RequestData & { formattedDate: string }, // Expect pre-formatted date
    onDelete: (id: string) => void 
}) => {
  return (
    <TableRow>
      <TableCell className="font-medium">{getTruncatedText(request.description.split('\n')[0])}</TableCell>
      <TableCell>{request.userName}</TableCell>
      <TableCell>
        <Badge variant="outline">{getTruncatedText(request.category, 25)}</Badge>
      </TableCell>
      <TableCell>{request.formattedDate}</TableCell>
      <TableCell>
        <Badge variant={request.jumps && request.jumps > 0 ? "default" : "secondary"}>
          {request.jumps && request.jumps > 0 ? "دارای پرش" : "عادی"}
        </Badge>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>عملیات</DropdownMenuLabel>
            <DropdownMenuItem disabled>ویرایش</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(request.id)} className="text-destructive focus:text-destructive">حذف</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

export default function AdminRequestsPage() {
  const { toast } = useToast();
  const [requests, setRequests] = React.useState<Array<RequestData & { formattedDate: string }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [lastDoc, setLastDoc] = React.useState<QueryDocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  
  const PAGE_SIZE = 20;

  // Centralized fetch function to avoid repetition
  const fetchRequests = React.useCallback(async (lastVisibleDoc: QueryDocumentSnapshot | null = null) => {
    if (loading && lastVisibleDoc) return; // Prevent multiple simultaneous fetches for pagination
    setLoading(true);

    try {
        const requestsCollection = collection(db, 'requests');
        let q = query(requestsCollection, orderBy('timestamp', 'desc'), limit(PAGE_SIZE));
        
        if(lastVisibleDoc) {
            q = query(q, startAfter(lastVisibleDoc));
        }

        const querySnapshot = await getDocs(q);

        const newRequests = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const timestamp = data.timestamp?.toDate() || new Date(data.timestamp); // Handle both Timestamp and serialized number
            return {
                ...data,
                id: doc.id,
                formattedDate: dayjs(timestamp).format('YYYY/MM/DD'), // Format date here
            } as RequestData & { formattedDate: string };
        });

        if (lastVisibleDoc) {
            setRequests(prev => [...prev, ...newRequests]);
        } else {
            setRequests(newRequests);
        }

        setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
        setHasMore(querySnapshot.docs.length === PAGE_SIZE);
    } catch (error) {
        console.error("Error fetching requests: ", error);
        toast({ title: "خطا", description: "مشکلی در دریافت درخواست‌ها پیش آمد.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [loading, toast]);
  
  React.useEffect(() => {
    fetchRequests();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Initial fetch only

  const fetchMoreRequests = () => {
    if (!lastDoc || !hasMore || loading) return;
    fetchRequests(lastDoc);
  };

  const handleDelete = async (id: string) => {
    // Optimistic UI update
    const originalRequests = [...requests];
    setRequests(prev => prev.filter(req => req.id !== id));

    try {
      await deleteDoc(doc(db, 'requests', id));
      toast({
        title: "درخواست حذف شد",
        description: `درخواست با موفقیت حذف گردید.`,
      });
    } catch (e) {
      // Revert if deletion fails
      setRequests(originalRequests);
      console.error("Error deleting document: ", e);
      toast({
        title: "خطا در حذف",
        description: "متاسفانه مشکلی در هنگام حذف درخواست پیش آمد.",
        variant: "destructive"
      });
    }
  };

  const tableIsLoading = loading && requests.length === 0;

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مدیریت درخواست‌ها</h1>
          <p className="text-muted-foreground">مشاهده، ویرایش و حذف درخواست‌های ثبت شده.</p>
        </div>
        <Button disabled>
          <PlusCircle className="ms-2 h-4 w-4" />
          افزودن درخواست جدید
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>لیست تمام درخواست‌ها</CardTitle>
          <CardDescription>
            در این بخش می‌توانید تمام آگهی‌های ثبت شده در سامانه را مدیریت کنید.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>عنوان درخواست</TableHead>
                <TableHead>کاربر</TableHead>
                <TableHead>دسته‌بندی</TableHead>
                <TableHead>تاریخ ثبت</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>
                  <span className="sr-only">عملیات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableIsLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[120px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {requests.map((request) => (
                <RequestTableRow 
                  key={request.id} 
                  request={request} 
                  onDelete={handleDelete} 
                />
              ))}
              {!loading && requests.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        هیچ درخواستی یافت نشد.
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
