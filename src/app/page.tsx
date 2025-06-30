
'use client';

import * as React from 'react';
import { getRequests, createRequest } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { Home, PlusCircle, MessageSquare, User, Bell, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Dock } from '@/components/ui/dock-two';
import { useToast } from '@/hooks/use-toast';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import 'dayjs/locale/fa';

dayjs.extend(jalaliday);
dayjs.locale('fa');

const requestFormSchema = z.object({
  description: z.string().min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
  location: z.string().min(1, "موقعیت الزامی است."),
});

type RequestFormValues = z.infer<typeof requestFormSchema>;

function RequestFormSheet({ open, onOpenChange, onFormSubmit }: { open: boolean, onOpenChange: (open: boolean) => void, onFormSubmit: () => void }) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<RequestFormValues>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      description: '',
      location: '',
    },
  });

  const onSubmit = async (data: RequestFormValues) => {
    setIsSubmitting(true);
    const result = await createRequest({
      ...data,
      category: 'عمومی', // Placeholder category
      specifics: {},
      jumps: 0,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast({ title: "موفق", description: result.message });
      onFormSubmit(); // Callback to refresh the feed
      onOpenChange(false); // Close the sheet
      form.reset();
    } else {
      toast({ title: "خطا", description: result.message, variant: "destructive" });
    }
  };
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl p-4 sm:p-6" dir="rtl">
        <SheetHeader>
          <SheetTitle>ثبت درخواست جدید</SheetTitle>
          <SheetDescription>
            نیازمندی خود را با جزئیات کامل ثبت کنید تا بهترین پیشنهادها را دریافت کنید.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="description">توضیحات کامل</Label>
            <Textarea 
              id="description" 
              placeholder="مثال: به یک توسعه‌دهنده React برای یک پروژه سه ماهه نیازمندم..." 
              rows={4}
              {...form.register('description')}
            />
            {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="location">موقعیت</Label>
            <Input 
              id="location" 
              placeholder="مثال: تهران، سعادت‌آباد" 
              {...form.register('location')}
            />
            {form.formState.errors.location && <p className="text-xs text-destructive">{form.formState.errors.location.message}</p>}
          </div>
          <SheetFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />}
              {isSubmitting ? 'در حال ثبت...' : 'ثبت درخواست'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}


function RequestCard({ request }: { request: RequestData }) {
  const formattedDate = dayjs(request.timestamp).fromNow();

  return (
    <Card className="overflow-hidden shadow-lg transition-shadow hover:shadow-xl border-border/50">
      <CardHeader className="flex flex-row items-center gap-4 p-4">
        <Avatar>
          <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
          <AvatarFallback>{request.avatarFallback}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-semibold">{request.userName}</p>
          <p className="text-xs text-muted-foreground">{formattedDate}</p>
        </div>
        <Badge variant="outline">{request.location}</Badge>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm leading-relaxed whitespace-pre-line">
          {request.description}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
         <Button variant="secondary" size="sm" asChild>
          <Link href={`/requests/${request.id}`}>ارسال پیشنهاد</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function RequestCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-4 p-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );
}


export default function HomePage() {
  const { toast } = useToast();
  const [requests, setRequests] = React.useState<RequestData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [hasMore, setHasMore] = React.useState(true);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const { ref, inView } = useInView({ threshold: 0.5 });
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false) => {
    if (loading && !refresh) return;
    setLoading(true);
    
    try {
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests({
        lastDocId: cursor,
        sort: 'newest'
      });

      setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
      setNextCursor(newNextCursor);
      setHasMore(newHasMore);

    } catch (err) {
      console.error("Error fetching requests: ", err);
      toast({ title: "خطا", description: "مشکلی در دریافت درخواست‌ها پیش آمد.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [loading, toast]);
  
  React.useEffect(() => {
    fetchRequests(null, true); // Initial fetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (inView && !loading && hasMore) {
      fetchRequests(nextCursor);
    }
  }, [inView, loading, hasMore, nextCursor, fetchRequests]);

  const handleToast = (feature: string) => {
    toast({
      title: 'قابلیت در حال توسعه',
      description: `ویژگی "${feature}" به زودی اضافه خواهد شد.`,
    });
  };

  const dockItems = [
    { icon: Home, label: 'خانه', onClick: () => window.scrollTo(0, 0) },
    { icon: Bell, label: 'اعلانات', onClick: () => handleToast('اعلانات') },
    { icon: PlusCircle, label: 'افزودن', onClick: () => setIsSheetOpen(true) },
    { icon: MessageSquare, label: 'چت', onClick: () => {} }, // Will be wrapped with Link
    { icon: User, label: 'پروفایل', onClick: () => {} }, // Will be wrapped with Link
  ];

  return (
    <div className="min-h-screen bg-muted/30" dir="rtl">
      <main className="container mx-auto max-w-2xl py-6 px-4 pb-24">
        <header className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">تازه‌ترین نیازها</h1>
        </header>
        
        <div className="space-y-4">
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}

          {loading && Array.from({ length: 3 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && (
             <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>در حال حاضر هیچ نیازی ثبت نشده است.</p>
                <Button variant="link" className="mt-2" onClick={() => setIsSheetOpen(true)}>
                    اولین نفر باشید!
                </Button>
            </div>
          )}
        </div>
        
        {hasMore && !loading && <div ref={ref} className="h-10" />}
      </main>

       <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
         <Dock items={dockItems} />
       </div>

       <RequestFormSheet 
        open={isSheetOpen} 
        onOpenChange={setIsSheetOpen} 
        onFormSubmit={() => fetchRequests(null, true)}
      />
    </div>
  );
}
