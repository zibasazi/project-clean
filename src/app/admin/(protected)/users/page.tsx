
'use client'

import * as React from 'react';
import { MoreHorizontal, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { collection, query, orderBy, doc, updateDoc, getDocs, limit, startAfter, type QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { UserProfile } from '@/hooks/useUserRole';
import { useUserRole } from '@/hooks/useUserRole';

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

dayjs.extend(jalaliday);

const UserTableRow = ({ user, currentUserProfile, onRoleChange }: { user: UserProfile, currentUserProfile: UserProfile | null, onRoleChange: (uid: string, newRole: 'admin' | 'user') => void }) => {
  const [formattedDate, setFormattedDate] = React.useState('');

  React.useEffect(() => {
    if (user.createdAt?.toDate) {
      setFormattedDate(dayjs(user.createdAt.toDate()).calendar('jalali').locale('fa').format('YYYY/MM/DD'));
    }
  }, [user.createdAt]);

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
      <TableCell>{formattedDate || '...'}</TableCell>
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
  const { userProfile: currentUserProfile, loading: roleLoading } = useUserRole();
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [collectionLoading, setCollectionLoading] = React.useState(true);
  const [lastDoc, setLastDoc] = React.useState<QueryDocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  
  const PAGE_SIZE = 20;

  const fetchUsers = async () => {
    setCollectionLoading(true);
    try {
      const usersCollection = collection(db, 'users');
      const q = query(usersCollection, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
      const querySnapshot = await getDocs(q);

      const newUsers = querySnapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id })) as UserProfile[];
      setUsers(newUsers);
      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
      setHasMore(querySnapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error fetching users: ", error);
      toast({ title: "خطا", description: "مشکلی در دریافت لیست کاربران پیش آمد.", variant: "destructive" });
    } finally {
      setCollectionLoading(false);
    }
  };

  const fetchMoreUsers = async () => {
    if (!lastDoc || !hasMore || collectionLoading) return;
    setCollectionLoading(true);
    try {
      const usersCollection = collection(db, 'users');
      const q = query(usersCollection, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
      const querySnapshot = await getDocs(q);

      const newUsers = querySnapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id })) as UserProfile[];
      setUsers(prev => [...prev, ...newUsers]);
      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
      setHasMore(querySnapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error fetching more users: ", error);
      toast({ title: "خطا", description: "مشکلی در دریافت ادامه لیست کاربران پیش آمد.", variant: "destructive" });
    } finally {
      setCollectionLoading(false);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const loading = roleLoading || collectionLoading;

  const handleRoleChange = async (uid: string, newRole: 'admin' | 'user') => {
    if (currentUserProfile?.role !== 'super-admin') {
      toast({ title: "دسترسی غیرمجاز", description: "شما اجازه تغییر نقش کاربران را ندارید.", variant: "destructive" });
      return;
    }
    try {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, { role: newRole });
      setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: newRole } : u));
      toast({
        title: "نقش کاربر تغییر کرد",
        description: `نقش کاربر با موفقیت به ${newRole === 'admin' ? 'ادمین' : 'کاربر'} تغییر یافت.`,
      });
    } catch (e) {
      console.error("Error updating user role: ", e);
      toast({ title: "خطا در تغییر نقش", description: "مشکلی در هنگام به‌روزرسانی نقش کاربر پیش آمد.", variant: "destructive" });
    }
  };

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
              {loading && users.length === 0 && Array.from({ length: 5 }).map((_, i) => (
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
               {!loading && users.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        هیچ کاربری یافت نشد.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {hasMore && (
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
