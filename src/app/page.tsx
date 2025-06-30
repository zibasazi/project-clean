
'use client';

import * as React from 'react';
import { getRequests, createRequest, getCategories } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { Home, PlusCircle, MessageSquare, User, Bell, Loader2, Filter, X } from 'lucide-react';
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
import type { Category } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES } from '@/lib/iran-locations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

const initialFilters = {
    location: 'همه ایران',
    category: 'all',
    sort: 'newest',
};

export default function HomePage() {
  const { toast } = useToast();
  const [requests, setRequests] = React.useState<RequestData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isSubmittingFilters, setIsSubmittingFilters] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(true);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const { ref, inView } = useInView({ threshold: 0.5 });
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [filters, setFilters] = React.useState(initialFilters);

  const fetchCategoriesAndRequests = React.useCallback(async () => {
      setLoading(true);
      try {
        const [fetchedCategories] = await Promise.all([
          getCategories(),
        ]);
        
        const flattened: Category[] = [];
        const flatten = (cats: Category[], prefix = '') => {
            for (const cat of cats) {
                flattened.push({ ...cat, name: `${prefix}${cat.name}` });
                if (cat.subCategories && cat.subCategories.length > 0) {
                    flatten(cat.subCategories, `${prefix}— `);
                }
            }
        };
        flatten(fetchedCategories);
        setCategories(flattened);
        
        await fetchRequests(null, true, initialFilters);

      } catch (err) {
        console.error("Error on initial load: ", err);
        toast({ title: "خطا", description: "مشکلی در بارگذاری اولیه پیش آمد.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
  }, []); // Eslint ignore is not needed, deps are empty

  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false, activeFilters = filters) => {
    if (loading && !refresh) return;
    if (refresh) {
      setLoading(true);
    }
    
    try {
      const params = {
        lastDocId: cursor,
        sort: activeFilters.sort as 'newest' | 'oldest',
        location: activeFilters.location === 'همه ایران' ? null : activeFilters.location,
        category: activeFilters.category === 'all' ? null : activeFilters.category,
      };
      
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests(params);

      setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
      setNextCursor(newNextCursor);
      setHasMore(newHasMore);

    } catch (err) {
      console.error("Error fetching requests: ", err);
      toast({ title: "خطا", description: "مشکلی در دریافت درخواست‌ها پیش آمد.", variant: "destructive" });
    } finally {
      if (refresh) {
        setLoading(false);
      }
    }
  }, [loading, toast, filters]);
  
  React.useEffect(() => {
    fetchCategoriesAndRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (inView && !loading && hasMore) {
      fetchRequests(nextCursor);
    }
  }, [inView, loading, hasMore, nextCursor, fetchRequests]);
  
  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingFilters(true);
    fetchRequests(null, true, filters).finally(() => {
        setIsSubmittingFilters(false);
    });
  };

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    if (JSON.stringify(filters) === JSON.stringify(initialFilters)) return;
    setFilters(initialFilters);
    setIsSubmittingFilters(true);
    fetchRequests(null, true, initialFilters).finally(() => {
        setIsSubmittingFilters(false);
    });
  }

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
    { icon: MessageSquare, label: 'چت', href: '/chat' },
    { icon: User, label: 'پروفایل', href: '/profile' },
  ];

  return (
    <div className="bg-muted/30" dir="rtl">
      <div className="container mx-auto max-w-2xl py-6 px-4 pb-24">
        <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">تازه‌ترین نیازها</h1>
        </div>

        {/* Filter Section */}
        <Card className="mb-6 p-4">
            <form onSubmit={handleFilterSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Location Filter */}
                    <div className="space-y-1">
                      <Label htmlFor="filter-location">موقعیت</Label>
                      <Select dir="rtl" value={filters.location} onValueChange={(value) => handleFilterChange('location', value)}>
                        <SelectTrigger id="filter-location">
                          <SelectValue placeholder="انتخاب موقعیت..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="همه ایران">همه ایران</SelectItem>
                          {IRAN_PROVINCES_CITIES.map(p => (
                            <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Category Filter */}
                    <div className="space-y-1">
                      <Label htmlFor="filter-category">دسته‌بندی</Label>
                      <Select dir="rtl" value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
                        <SelectTrigger id="filter-category">
                          <SelectValue placeholder="انتخاب دسته‌بندی..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">همه دسته‌بندی‌ها</SelectItem>
                          {categories.map(c => (
                             <SelectItem key={c.id} value={c.value}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Sort Filter */}
                    <div className="space-y-1">
                      <Label htmlFor="filter-sort">مرتب‌سازی</Label>
                      <Select dir="rtl" value={filters.sort} onValueChange={(value) => handleFilterChange('sort', value)}>
                        <SelectTrigger id="filter-sort">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="newest">جدیدترین</SelectItem>
                          <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                </div>
                <div className="flex justify-end items-center gap-2 mt-4 pt-4 border-t">
                    <Button type="button" variant="ghost" onClick={handleResetFilters} disabled={isSubmittingFilters}>
                        <X className="w-4 h-4 ml-2" />
                        حذف فیلترها
                    </Button>
                    <Button type="submit" disabled={isSubmittingFilters}>
                        {isSubmittingFilters ? <Loader2 className="animate-spin w-4 h-4 ml-2" /> : <Filter className="w-4 h-4 ml-2" />}
                        اعمال فیلتر
                    </Button>
                </div>
            </form>
        </Card>
        
        <div className="space-y-4">
          {loading && requests.length === 0 && Array.from({ length: 3 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && (
             <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>با فیلترهای انتخاب شده، هیچ نیازی یافت نشد.</p>
                <Button variant="link" className="mt-2" onClick={handleResetFilters}>
                    تلاش مجدد با حذف فیلترها
                </Button>
            </div>
          )}
          
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}

          {loading && requests.length > 0 && Array.from({ length: 2 }).map((_, i) => (
            <RequestCardSkeleton key={`loading-more-${i}`} />
          ))}
        </div>
        
        {hasMore && !loading && <div ref={ref} className="h-10" />}
      </div>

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
