
'use client'

import * as React from 'react';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';

import { MOCK_REQUESTS, type MockRequest } from '@/lib/mock-requests';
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

dayjs.extend(jalaliday);


// Component to render a single row, handling client-side date formatting
const RequestTableRow = ({ request, onDelete, onTruncate }: { request: MockRequest, onDelete: (id: string) => void, onTruncate: (text: string, length?: number) => string }) => {
  const [formattedDate, setFormattedDate] = React.useState('');

  React.useEffect(() => {
    // Format date on the client-side to prevent hydration mismatch
    setFormattedDate(dayjs(request.timestamp).calendar('jalali').locale('fa').format('YYYY/MM/DD'));
  }, [request.timestamp]);

  return (
    <TableRow>
      <TableCell className="font-medium">{onTruncate(request.description.split('\n')[0])}</TableCell>
      <TableCell>{request.userName}</TableCell>
      <TableCell>
        <Badge variant="outline">{onTruncate(request.category, 25)}</Badge>
      </TableCell>
      <TableCell>{formattedDate || '...'}</TableCell>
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
            <DropdownMenuItem>ویرایش</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(request.id)}>حذف</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};


export default function AdminRequestsPage() {
  const { toast } = useToast();

  const handleDelete = (id: string) => {
    toast({
      title: "درخواست حذف شد",
      description: `درخواست با شناسه ${id} با موفقیت حذف گردید.`,
      variant: "destructive"
    });
    // Here you would typically filter the state
  };

  const getTruncatedText = (text: string, length = 50) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مدیریت درخواست‌ها</h1>
          <p className="text-muted-foreground">مشاهده، ویرایش و حذف درخواست‌های ثبت شده.</p>
        </div>
        <Button>
          <PlusCircle className="ml-2 h-4 w-4" />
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
              {MOCK_REQUESTS.map((request) => (
                <RequestTableRow 
                  key={request.id} 
                  request={request} 
                  onDelete={handleDelete} 
                  onTruncate={getTruncatedText} 
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
