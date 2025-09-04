
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { getBusinessCategories, getLocations, createBusiness } from '@/app/actions';
import type { BusinessCategory } from '@/lib/mock-requests';
import type { Province } from '@/lib/constants';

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
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';

const businessFormSchema = z.object({
  businessName: z.string().min(2, 'نام کسب‌وکار باید حداقل ۲ کاراکتر باشد.').max(50),
  description: z.string().min(10, 'توضیحات باید حداقل ۱۰ کاراکتر باشد.').max(1000),
  category: z.string().min(1, 'انتخاب دسته‌بندی الزامی است.'),
  province: z.string().min(1, 'انتخاب استان الزامی است.'),
  city: z.string().min(1, 'انتخاب شهر الزامی است.'),
});

type BusinessFormValues = z.infer<typeof businessFormSchema>;

interface AddBusinessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function AddBusinessDialog({ open, onOpenChange, onSuccess }: AddBusinessDialogProps) {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [categories, setCategories] = React.useState<BusinessCategory[]>([]);
  const [locations, setLocations] = React.useState<Province[]>([]);
  const [loading, setLoading] = React.useState(true);

  const form = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema),
    mode: 'onChange',
  });

  React.useEffect(() => {
    if (open) {
      setLoading(true);
      Promise.all([getBusinessCategories(), getLocations()])
        .then(([cats, locs]) => {
          setCategories(cats);
          setLocations(locs);
        })
        .catch(() => toast({ title: 'خطا', description: 'خطا در بارگذاری اطلاعات اولیه', variant: 'destructive' }))
        .finally(() => setLoading(false));
    }
  }, [open, toast]);

  const watchedProvince = form.watch('province');
  const citiesForSelectedProvince = React.useMemo(() => {
    if (!watchedProvince) return [];
    return locations.find(p => p.name === watchedProvince)?.cities || [];
  }, [watchedProvince, locations]);

  const onSubmit = async (data: BusinessFormValues) => {
    if (!userProfile) return;
    setIsSubmitting(true);
    try {
      const selectedCategory = categories.find(c => c.slug === data.category);
      await createBusiness({
        ...data,
        categoryPath: selectedCategory?.name || data.category,
        user: {
          userId: userProfile.uid,
          userName: userProfile.displayName || 'کاربر',
          username: userProfile.username,
          avatarImage: userProfile.photoURL,
        },
      });
      toast({ title: "موفق", description: "کسب‌وکار شما با موفقیت ثبت و برای تایید ارسال شد." });
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: "خطا", description: err.message, variant: "destructive" });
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
          <DialogTitle>ثبت کسب‌وکار جدید</DialogTitle>
          <DialogDescription>
            اطلاعات کسب‌وکار خود را وارد کنید. پس از تایید توسط مدیر، در سایت نمایش داده می‌شود.
          </DialogDescription>
        </DialogHeader>
        {loading ? <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin"/></div> : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="businessName" render={({ field }) => (
                <FormItem><FormLabel>نام کسب‌وکار</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
            <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>توضیحات</FormLabel><FormControl><Textarea placeholder="درباره کسب‌وکار خود و خدماتی که ارائه می‌دهید بنویسید..." {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
            <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem><FormLabel>دسته‌بندی</FormLabel>
                <Select dir="rtl" onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="یک دسته‌بندی را انتخاب کنید..." /></SelectTrigger></FormControl>
                    <SelectContent>
                        {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FormMessage /></FormItem>
            )}/>
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="province" render={({ field }) => (
                    <FormItem><FormLabel>استان</FormLabel>
                    <Select dir="rtl" onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="استان..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            {locations.map(p => <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem><FormLabel>شهر</FormLabel>
                    <Select dir="rtl" onValueChange={field.onChange} value={field.value} disabled={!watchedProvince}>
                        <FormControl><SelectTrigger><SelectValue placeholder="شهر..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            {citiesForSelectedProvince.map((c: any) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage /></FormItem>
                )}/>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>انصراف</Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
                    ثبت کسب‌وکار
                </Button>
            </DialogFooter>
          </form>
        </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
