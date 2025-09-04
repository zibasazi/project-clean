
'use client'

import * as React from 'react';
import { MoreHorizontal, ShieldCheck, UserCheck, UserX, AlertCircle, Search } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import type { UserProfile } from '@/lib/mock-requests';
import { useDebounceValue } from 'usehooks-ts';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { getUsers, updateUserRole } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';

dayjs.extend(jalaliday);
dayjs.locale('fa');

interface FormattedUser extends UserProfile {
  formattedDate: string;
}

const UserTableRow = ({ 
    user, 
    onRoleChange 
}: { 
    user: FormattedUser, 
    onRoleChange: (uid: string, newRole: 'admin' | 'user') => void 
}) => {
  // Simplified logic for development: role changes are allowed for anyone except super-admins.
  const canManage = user.role !== 'super-admin';

  const roleBadges = {
    'user': <Badge variant="secondary">کاربر</Badge>,
    'admin': <Badge variant="outline">ادمین</Badge>,
    'super-admin': <Badge variant="default" className="bg-amber-500 hover:bg-amber-600"><ShieldCheck className="w-3 h-3 me-1" />سوپر ادمین</Badge>
  };

  return (
    <TableRow>
      <TableCell className="font-medium flex items-center gap-3">
        <Avatar className="h-9 w-9 hidden sm:flex">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ''} data-ai-hint={'person avatar'} />
            <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
            <div className="font-semibold">{user.displayName}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{user.formattedDate || '...'}</TableCell>
      <TableCell>
        {roleBadges[user.role as keyof typeof roleBadges] || <Badge variant="secondary">{user.role}</Badge>}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost" disabled={!canManage} aria-label={`عملیات برای کاربر "${user.displayName}"`}>
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>عملیات</DropdownMenuLabel>
            <DropdownMenuItem disabled>ویرایش پروفایل</DropdownMenuItem>
             {canManage && (
                <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>تغییر نقش</DropdownMenuLabel>
                    {user.role !== 'admin' ? (
                    <DropdownMenuItem onClick={() => onRoleChange(user.uid, 'admin')}>
                        <UserCheck className="me-2 h-4 w-4" />
                        ارتقا به ادمین
                    </DropdownMenuItem>
                    ) : (
                    <DropdownMenuItem onClick={() => onRoleChange(user.uid, 'user')} className="text-destructive focus:text-destructive">
                        <UserX className="me-2 h-4 w-4" />
                        تنزل به کاربر
                    </DropdownMenuItem>
                    )}
                </>
             )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

export default function AdminUsersPage() {
  const { toast } = useToast();
  
  const [users, setUsers] = React.useState<FormattedUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [debouncedSearchTerm] = useDebounceValue(searchTerm, 500);

  const fetchUsers = React.useCallback(async (cursor: string | null = null, isNewSearch = false) => {
    if (loading && cursor) return;
    setLoading(true);
    
    if (!cursor || isNewSearch) {
      setError(null);
      setUsers([]);
    }

    try {
        const { users: newUsers, nextCursor: newNextCursor, hasMore: newHasMore } = await getUsers({
            lastDocId: isNewSearch ? null : cursor,
            pageSize: 20,
            searchQuery: debouncedSearchTerm || undefined,
        });

        const formattedNewUsers = newUsers.map(user => ({
            ...user,
            formattedDate: dayjs(user.createdAt).format('YYYY/MM/DD')
        }));
        
        setUsers(prev => (isNewSearch || !cursor) ? formattedNewUsers : [...prev, ...formattedNewUsers]);
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);
    } catch (err: any) {
        console.error("Error fetching users: ", err);
        const errorMessage = err.code === 'unavailable' 
            ? "عدم اتصال به سرور. لطفاً اینترنت خود را بررسی کنید."
            : "مشکلی در دریافت لیست کاربران پیش آمد.";
        setError(errorMessage);
    } finally {
        setLoading(false);
    }
  }, [loading, debouncedSearchTerm]);

  React.useEffect(() => {
    // Debounce effect will trigger this fetch
    const timer = setTimeout(() => fetchUsers(null, true), 100);
    return () => clearTimeout(timer);
  }, [debouncedSearchTerm, fetchUsers]);

  const fetchMoreUsers = () => {
    if (!nextCursor || !hasMore || loading) return;
    fetchUsers(nextCursor);
  };

  const handleRoleChange = async (uid: string, newRole: 'admin' | 'user') => {
    const originalUsers = [...users];
    // Optimistic update
    setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: newRole } : u));
    
    try {
      await updateUserRole(uid, newRole);
      toast({
        title: "موفق",
        description: `نقش کاربر با موفقیت به ${newRole === 'admin' ? 'ادمین' : 'کاربر'} تغییر یافت.`,
      });
    } catch (err: any) {
        // Revert on error
        setUsers(originalUsers);
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : "مشکلی در به‌روزرسانی نقش کاربر پیش آمد.";
        toast({
            title: "خطا",
            description,
            variant: "destructive"
        });
    }
  };
  
  const tableIsLoading = loading && users.length === 0;

  return (
    <div dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">مدیریت کاربران</h1>
          <p className="text-muted-foreground">مشاهده، ویرایش و مدیریت کاربران سامانه.</p>
        </div>
        <div className="relative w-full sm:max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="جستجو در نام کاربران..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="ps-10"
            />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>لیست تمام کاربران</CardTitle>
          <CardDescription>
            در این بخش می‌توانید تمام کاربران ثبت‌نام کرده و نقش‌های آن‌ها را مدیریت کنید.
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
                <TableHead scope="col">کاربر</TableHead>
                <TableHead scope="col" className="hidden lg:table-cell">تاریخ عضویت</TableHead>
                <TableHead scope="col">نقش</TableHead>
                <TableHead scope="col" className="text-left">
                  <span className="sr-only">عملیات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableIsLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                    <TableCell>
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-9 w-9 rounded-full" />
                            <div className="space-y-1">
                                <Skeleton className="h-4 w-[120px]" />
                                <Skeleton className="h-3 w-[150px]" />
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[60px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {users.map((user) => (
                <UserTableRow
                  key={user.uid}
                  user={user}
                  onRoleChange={handleRoleChange}
                />
              ))}
               {!loading && users.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        {debouncedSearchTerm ? `هیچ کاربری با نام "${debouncedSearchTerm}" یافت نشد.` : error ? "امکان بارگذاری داده‌ها وجود ندارد." : "هیچ کاربری یافت نشد."}
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {hasMore && !debouncedSearchTerm && (
            <div className="flex justify-center mt-6">
                <Button onClick={fetchMoreUsers} disabled={loading}>
                    {loading ? 'در حال بارگذاری...' : 'بارگذاری موارد بیشتر'}
                </Button>
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
