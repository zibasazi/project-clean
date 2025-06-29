
'use client'

import * as React from 'react';
import { MoreHorizontal } from 'lucide-react';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';

import { MOCK_USERS, type MockUser } from '@/lib/mock-users';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

dayjs.extend(jalaliday);

const UserTableRow = ({ user, onBan, onUnban }: { user: MockUser, onBan: (id: string, name: string) => void, onUnban: (id: string, name: string) => void }) => {
  const [formattedDate, setFormattedDate] = React.useState('');

  React.useEffect(() => {
    // Format date on the client-side to prevent hydration mismatch
    setFormattedDate(dayjs(user.joinDate).calendar('jalali').locale('fa').format('YYYY/MM/DD'));
  }, [user.joinDate]);

  return (
    <TableRow>
      <TableCell>
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.avatar} alt={user.name} data-ai-hint={user.dataAiHint || 'person avatar'} />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="font-medium">{user.name}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>{formattedDate || '...'}</TableCell>
      <TableCell>{user.requestsCount}</TableCell>
      <TableCell>
        <Badge variant={user.status === 'active' ? 'default' : 'destructive'}>
          {user.status === 'active' ? 'فعال' : 'مسدود'}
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
            <DropdownMenuItem>ویرایش پروفایل</DropdownMenuItem>
            {user.status === 'active' ? (
                <DropdownMenuItem onClick={() => onBan(user.id, user.name)} className="text-destructive focus:text-destructive">
                    مسدود کردن کاربر
                </DropdownMenuItem>
            ) : (
                  <DropdownMenuItem onClick={() => onUnban(user.id, user.name)}>
                    رفع مسدودیت
                </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

export default function AdminUsersPage() {
  const { toast } = useToast();

  const handleBan = (id: string, name: string) => {
    toast({
      title: "کاربر مسدود شد",
      description: `کاربر ${name} با موفقیت مسدود گردید.`,
      variant: "destructive"
    });
    // Here you would typically update the state
  };
  
   const handleUnban = (id: string, name: string) => {
    toast({
      title: "کاربر رفع مسدودیت شد",
      description: `کاربر ${name} با موفقیت از حالت مسدود خارج شد.`,
    });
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
            در این بخش می‌توانید تمام کاربران ثبت‌نام کرده در سامانه را مدیریت کنید.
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
                <TableHead>تعداد درخواست</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>
                  <span className="sr-only">عملیات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_USERS.map((user) => (
                <UserTableRow
                  key={user.id}
                  user={user}
                  onBan={handleBan}
                  onUnban={handleUnban}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
