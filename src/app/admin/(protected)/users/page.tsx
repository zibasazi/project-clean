
'use client'

import * as React from 'react';
import { MoreHorizontal, ShieldCheck, UserCheck, UserX, AlertCircle } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import type { UserProfile } from '@/hooks/useAuth';
import { useAuth } from '@/hooks/useAuth';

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

dayjs.extend(jalaliday);
dayjs.locale('fa');

interface FormattedUser extends UserProfile {
  formattedDate: string;
}

const UserTableRow = ({ 
    user, 
    currentUserProfile, 
    onRoleChange 
}: { 
    user: FormattedUser, 
    currentUserProfile: UserProfile | null, 
    onRoleChange: (uid: string, newRole: 'admin' | 'user') => void 
}) => {
  const canManage = currentUserProfile?.role === 'super-admin' && user.role !== 'super-admin';

  const roleBadges = {
    'user': <Badge variant="secondary">کاربر</Badge>,
    'admin': <Badge variant="outline">ادمین</Badge>,
    'super-admin': <Badge variant="default" className="bg-amber-500 hover:bg-amber-600"><ShieldCheck className="w-3 h-3 me-1" />سوپر ادمین</Badge>
  };

  return (
    <TableRow>
      <TableCell>
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ''} data-ai-hint={'person avatar'} />
            <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="font-medium">{user.displayName}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>{user.formattedDate || '...'}</TableCell>
      <TableCell>
        {roleBadges[user.role] || <Badge variant="secondary">{user.role}</Badge>}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost" disabled={!canManage}>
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
  const { userProfile: currentUserProfile, loading: authLoading } = useAuth();
  
  const [users, setUsers] = React.useState<FormattedUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);

  const fetchUsers = React.useCallback(async (cursor: string | null = null) => {
    if (loading && cursor) return;
    setLoading(true);
    if (!cursor) setError(null);

    try {
        const { users: newUsers, nextCursor: newNextCursor, hasMore: newHasMore } = await getUsers({
            lastDocId: cursor,
            pageSize: 20
        });

        const formattedNewUsers = newUsers.map(user => ({
            ...user,
            formattedDate: dayjs(user.createdAt).format('YYYY/MM/DD')
        }));
        
        setUsers(prev => cursor ? [...prev, ...formattedNewUsers] : formattedNewUsers);
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);
    } catch (err) {
        console.error("Error fetching users: ", err);
        const errorMessage = "مشکلی در دریافت لیست کاربران پیش آمد.";
        setError(errorMessage);
        toast({ title: "خطا", description: errorMessage, variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [loading, toast]);

  React.useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMoreUsers = () => {
    if (!nextCursor || !hasMore || loading) return;
    fetchUsers(nextCursor);
  };

  const handleRoleChange = async (uid: string, newRole: 'admin' | 'user') => {
    if (currentUserProfile?.role !== 'super-admin') {
      toast({ title: "دسترسی غیرمجاز", description: "شما اجازه تغییر نقش کاربران را ندارید.", variant: "destructive" });
      return;
    }

    const originalUsers = [...users];
    setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: newRole } : u));
    
    const result = await updateUserRole(uid, newRole);

    if (result.success) {
      toast({
        title: "موفق",
        description: result.message,
      });
    } else {
      setUsers(originalUsers);
      toast({
        title: "خطا",
        description: result.message,
        variant: "destructive"
      });
    }
  };
  
  const isLoading = authLoading || loading;
  const tableIsLoading = isLoading && users.length === 0;

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مدیریت کاربران</h1>
          <p className="text-muted-foreground">مشاهده، ویرایش و مدیریت کاربران سامانه.</p>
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
                <TableHead className="w-[80px]">آواتار</TableHead>
                <TableHead>نام</TableHead>
                <TableHead>ایمیل</TableHead>
                <TableHead>تاریخ عضویت</TableHead>
                <TableHead>نقش</TableHead>
                <TableHead>
                  <span className="sr-only">عملیات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableIsLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-9 w-9 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[180px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[60px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {users.map((user) => (
                <UserTableRow
                  key={user.uid}
                  user={user}
                  currentUserProfile={currentUserProfile}
                  onRoleChange={handleRoleChange}
                />
              ))}
               {!isLoading && users.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        {error ? "امکان بارگذاری داده‌ها وجود ندارد." : "هیچ کاربری یافت نشد."}
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {hasMore && (
            <div className="flex justify-center mt-6">
                <Button onClick={fetchMoreUsers} disabled={isLoading}>
                    {isLoading ? 'در حال بارگذاری...' : 'بارگذاری موارد بیشتر'}
                </Button>
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}

