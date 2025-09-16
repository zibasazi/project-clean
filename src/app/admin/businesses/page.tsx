
'use client'

import * as React from 'react';
import { MoreHorizontal, CheckCircle, XCircle, Hourglass, Loader2, AlertCircle } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import type { Business } from '@/lib/mock-requests';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminBusinesses, updateBusinessStatus } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

dayjs.extend(jalaliday);
dayjs.locale('fa');

const statusBadges: Record<Business['status'], React.ReactNode> = {
  pending: <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">در انتظار</Badge>,
  approved: <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">تایید شده</Badge>,
  rejected: <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">رد شده</Badge>,
};

const BusinessTableRow = ({ business, onMutate }: { 
    business: Business,
    onMutate: (id: string, newStatus: 'approved' | 'rejected') => void,
}) => {
  const { toast } = useToast();
  
  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateBusinessStatus(id, status);
      const statusText = status === 'approved' ? 'تایید شده' : 'رد شده';
      toast({ title: "موفق", description: `وضعیت کسب‌وکار با موفقیت به '${statusText}' تغییر یافت.` });
      onMutate(id, status);
    } catch (err: any) {
        toast({ title: "خطا", description: err.message, variant: "destructive" });
    }
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{business.businessName}</TableCell>
      <TableCell className="hidden md:table-cell">{business.userName}</TableCell>
      <TableCell><Badge variant="outline">{business.categoryPath}</Badge></TableCell>
      <TableCell className="hidden sm:table-cell">{dayjs(business.timestamp).format('YYYY/MM/DD')}</TableCell>
      <TableCell>{statusBadges[business.status] || <Badge variant="outline">نامشخص</Badge>}</TableCell>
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
            {business.status !== 'approved' && (
                <DropdownMenuItem onClick={() => handleStatusChange(business.id, 'approved')}>
                    <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                    تایید کردن
                </DropdownMenuItem>
            )}
            {business.status !== 'rejected' && (
                <DropdownMenuItem onClick={() => handleStatusChange(business.id, 'rejected')}>
                    <XCircle className="w-4 h-4 text-red-500 ml-2" />
                    رد کردن
                </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

const BusinessTable = ({ statusFilter }: { statusFilter: 'pending' | 'approved' | 'rejected' | 'all' }) => {
  const [businesses, setBusinesses] = React.useState<Business[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);
    getAdminBusinesses(statusFilter)
      .then(setBusinesses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const handleMutate = (mutatedId: string, newStatus: 'approved' | 'rejected') => {
    if (statusFilter === 'all') {
        setBusinesses(prev => prev.map(b => b.id === mutatedId ? { ...b, status: newStatus } : b));
    } else {
        setBusinesses(prev => prev.filter(b => b.id !== mutatedId));
    }
  };

  return (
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
              <TableHead scope="col">نام کسب‌وکار</TableHead>
              <TableHead scope="col" className="hidden md:table-cell">کاربر</TableHead>
              <TableHead scope="col">دسته‌بندی</TableHead>
              <TableHead scope="col" className="hidden sm:table-cell">تاریخ</TableHead>
              <TableHead scope="col">وضعیت</TableHead>
              <TableHead scope="col" className="text-left"><span className="sr-only">عملیات</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[120px] rounded-full" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
            {!loading && businesses.map((business) => (
              <BusinessTableRow key={business.id} business={business} onMutate={handleMutate} />
            ))}
            {!loading && businesses.length === 0 && (
              <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                      هیچ کسب‌وکاری در این وضعیت یافت نشد.
                  </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function AdminBusinessesPage() {
  const [activeTab, setActiveTab] = React.useState('pending');

  return (
    <div dir="rtl">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight">مدیریت کسب‌وکارها</h1>
          <p className="text-muted-foreground">تایید یا رد کسب‌وکارهای ثبت شده توسط کاربران.</p>
        </div>
      </header>

      <Tabs defaultValue="pending" onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
          <TabsTrigger value="pending">در انتظار تایید</TabsTrigger>
          <TabsTrigger value="approved">تایید شده</TabsTrigger>
          <TabsTrigger value="rejected">رد شده</TabsTrigger>
          <TabsTrigger value="all">همه</TabsTrigger>
        </TabsList>
        <TabsContent value="pending"><BusinessTable statusFilter="pending" /></TabsContent>
        <TabsContent value="approved"><BusinessTable statusFilter="approved" /></TabsContent>
        <TabsContent value="rejected"><BusinessTable statusFilter="rejected" /></TabsContent>
        <TabsContent value="all"><BusinessTable statusFilter="all" /></TabsContent>
      </Tabs>
    </div>
  );
}
