
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { submitReport } from '@/app/actions';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';

const reportSchema = z.object({
  reason: z.enum(['spam', 'scam', 'inappropriate', 'other'], {
    required_error: "لطفاً یک دلیل برای گزارش خود انتخاب کنید.",
  }),
});

type ReportFormValues = z.infer<typeof reportSchema>;

const reportReasons = [
    { id: 'spam', label: 'آگهی هرزنامه یا تکراری است' },
    { id: 'scam', label: 'کلاهبرداری یا اطلاعات نادرست' },
    { id: 'inappropriate', label: 'محتوای آگهی نامناسب است' },
    { id: 'other', label: 'دلیل دیگری دارد' },
];

interface ReportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    requestId: string;
}

export function ReportDialog({ open, onOpenChange, requestId }: ReportDialogProps) {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
  });
  
  const onSubmit = async (data: ReportFormValues) => {
    if (!userProfile) {
        toast({ title: "خطا", description: "برای ثبت گزارش باید وارد شوید.", variant: "destructive" });
        onOpenChange(false);
        openAuthModal();
        return;
    }
    setIsSubmitting(true);
    try {
        await submitReport({
            requestId: requestId,
            reporterId: userProfile.uid,
            reason: reportReasons.find(r => r.id === data.reason)?.label || 'نامشخص',
        });
        toast({ title: "موفق", description: "گزارش شما با موفقیت ثبت شد و توسط مدیران بررسی خواهد شد." });
        onOpenChange(false);
    } catch (err: any) {
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : err.message || "مشکلی در ثبت گزارش پیش آمد.";
        toast({ title: "خطا", description, variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  React.useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl">
        <DialogHeader>
          <DialogTitle>گزارش تخلف آگهی</DialogTitle>
          <DialogDescription>
            چرا فکر می‌کنید این آگهی باید بررسی شود؟ گزارش شما به ما در حفظ سلامت جامعه نیازفایندر کمک می‌کند.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>دلیل گزارش:</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-2"
                    >
                      {reportReasons.map(reason => (
                         <FormItem key={reason.id} className="flex items-center space-x-3 space-x-reverse space-y-0">
                            <FormControl>
                              <RadioGroupItem value={reason.id} />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {reason.label}
                            </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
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
                    ثبت گزارش
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
