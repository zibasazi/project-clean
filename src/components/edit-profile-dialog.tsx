
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import type { UserProfile } from '@/lib/mock-requests';
import { updateUserProfile } from '@/app/actions';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const profileFormSchema = z.object({
  displayName: z.string().min(3, 'نام باید حداقل ۳ کاراکتر باشد.').max(50, 'نام نمی‌تواند بیشتر از ۵۰ کاراکتر باشد.'),
  username: z.string().min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد.').max(20, 'نام کاربری نمی‌تواند بیشتر از ۲۰ کاراکتر باشد.').regex(/^[a-z0-9_.]+$/, 'نام کاربری فقط می‌تواند شامل حروف کوچک انگلیسی، اعداد، نقطه و زیرخط باشد.'),
  bio: z.string().max(160, 'بیوگرافی نمی‌تواند بیشتر از ۱۶۰ کاراکتر باشد.').optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface EditProfileDialogProps {
    userProfile: UserProfile;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function EditProfileDialog({ userProfile, open, onOpenChange, onSuccess }: EditProfileDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      displayName: userProfile.displayName || '',
      username: userProfile.username || '',
      bio: userProfile.bio || '',
    },
  });
  
  React.useEffect(() => {
    if (userProfile) {
        form.reset({
            displayName: userProfile.displayName || '',
            username: userProfile.username || '',
            bio: userProfile.bio || '',
        });
    }
  }, [userProfile, form, open]);

  const onSubmit = async (data: ProfileFormValues) => {
    setIsSubmitting(true);
    try {
        await updateUserProfile({ uid: userProfile.uid, ...data });
        toast({ title: "موفق", description: "پروفایل شما با موفقیت به‌روزرسانی شد." });
        onSuccess();
        onOpenChange(false);
    } catch (err: any) {
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : err.message || 'خطایی در به‌روزرسانی پروفایل رخ داد.';
        toast({ title: "خطا", description, variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl">
        <DialogHeader>
          <DialogTitle>ویرایش پروفایل</DialogTitle>
          <DialogDescription>
            تغییرات خود را اعمال کرده و ذخیره کنید.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام نمایشی</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام کاربری (@id)</FormLabel>
                  <FormControl>
                    <Input dir="ltr" {...field} />
                  </FormControl>
                  <FormDescription>
                    این شناسه منحصر به فرد شما در سایت خواهد بود.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>بیوگرافی</FormLabel>
                  <FormControl>
                    <Textarea placeholder="کمی در مورد خودتان بنویسید..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">انصراف</Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                    ذخیره تغییرات
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
