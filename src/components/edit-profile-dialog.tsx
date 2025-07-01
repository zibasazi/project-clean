
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    const result = await updateUserProfile({ uid: userProfile.uid, ...data });

    if (result.success) {
      toast({ title: "موفق", description: result.message });
      onSuccess();
      onOpenChange(false);
    } else {
      toast({ title: "خطا", description: result.message, variant: "destructive" });
    }
    setIsSubmitting(false);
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
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">نام نمایشی</Label>
            <Input id="displayName" {...form.register('displayName')} />
            {form.formState.errors.displayName && <p className="text-xs text-destructive">{form.formState.errors.displayName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">نام کاربری (@id)</Label>
            <Input id="username" {...form.register('username')} dir="ltr" />
            <p className="text-xs text-muted-foreground pt-1">این شناسه منحصر به فرد شما در سایت خواهد بود.</p>
            {form.formState.errors.username && <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">بیوگرافی</Label>
            <Textarea id="bio" placeholder="کمی در مورد خودتان بنویسید..." {...form.register('bio')} />
            {form.formState.errors.bio && <p className="text-xs text-destructive">{form.formState.errors.bio.message}</p>}
          </div>
        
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
      </DialogContent>
    </Dialog>
  );
}
