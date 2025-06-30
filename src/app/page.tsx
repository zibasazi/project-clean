
'use client';

import * as React from 'react';
import { getRequests, createRequest, getCategories } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { 
  Home, PlusCircle, MessageSquare, User, Bell, Loader2, ArrowUpDown, X, SlidersHorizontal,
  Car,
  Laptop,
  Armchair,
  Wrench,
  Shirt,
  Ticket,
  Users,
  Briefcase,
  ChevronLeft,
  ArrowLeft
} from 'lucide-react';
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
import { useFilters } from '@/contexts/FilterContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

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

  const [nestedCategories, setNestedCategories] = React.useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
  const { filters, setFilters } = useFilters();

  // State for Mega Menu
  const [isCategoryPopoverOpen, setCategoryPopoverOpen] = React.useState(false);
  const [activeCategoryId, setActiveCategoryId] = React.useState<string | null>(null);

  const activeCategory = activeCategoryId
    ? nestedCategories.find((c) => c.id === activeCategoryId)
    : null;

  React.useEffect(() => {
    if (!isCategoryPopoverOpen) {
      setActiveCategoryId(null);
    }
  }, [isCategoryPopoverOpen]);


  const categoryIcons: { [key: string]: React.ElementType } = {
    'املاک': Home,
    'وسایل-نقلیه': Car,
    'لوازم-الکترونیکی': Laptop,
    'مربوط-به-خانه': Armchair,
    'خدمات': Wrench,
    'وسایل-شخصی': Shirt,
    'سرگرمی-و-فراغت': Ticket,
    'اجتماعی': Users,
    'استخدام-و-کاریابی': Briefcase,
  };
  
  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false) => {
    if (loading && !refresh) return;
    setLoading(true);

    try {
      const params = {
        lastDocId: cursor,
        sort: filters.sort,
        location: filters.location === 'همه ایران' ? null : filters.location,
        category: filters.category === 'all' ? null : filters.category,
      };
      
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests(params);

      setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
      setNextCursor(newNextCursor);
      setHasMore(newHasMore);

    } catch (err) {
      console.error("Error fetching requests: ", err);
      toast({ title: "خطا", description: "مشکلی در دریافت درخواست‌ها پیش آمد.", variant: "destructive" });
    } finally {
      if (refresh) setLoading(false);
    }
  }, [loading, toast, filters]);
  
  // Effect for initial data load
  React.useEffect(() => {
    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const fetchedCategories = await getCategories();
            setNestedCategories(fetchedCategories);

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
            setFlatCategories(flattened);

        } catch (err) {
            console.error("Error on initial load: ", err);
            toast({ title: "خطا", description: "مشکلی در بارگذاری اولیه پیش آمد.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };
    fetchInitialData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Effect for infinite scroll
  React.useEffect(() => {
    if (inView && !loading && hasMore) {
      fetchRequests(nextCursor);
    }
  }, [inView, loading, hasMore, nextCursor, fetchRequests]);

  // Effect for filter changes
  React.useEffect(() => {
      fetchRequests(null, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);
  
  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value as any }));
    if (key === 'category') {
        setCategoryPopoverOpen(false);
    }
  };
  
  const activeFilterCount = (filters.category !== 'all' ? 1 : 0) + (filters.location !== 'همه ایران' ? 1 : 0);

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
      {/* Filter Bar */}
      <div className="sticky top-16 z-30 w-full border-b bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
            <div className="flex items-center gap-2 overflow-x-auto py-2">
                <Button className="bg-primary/90 text-primary-foreground hover:bg-primary shrink-0 rounded-full">
                    <SlidersHorizontal className="ms-2 h-4 w-4" />
                    همه فیلترها
                    {activeFilterCount > 0 && (
                        <Badge className="bg-background text-primary -me-1 ms-2">{activeFilterCount}</Badge>
                    )}
                </Button>
                
                <Separator orientation="vertical" className="h-8 mx-1" />

                {filters.category !== 'all' && (
                    <Badge variant="outline" className="py-2 px-3 flex items-center gap-2 text-sm border-primary text-primary bg-primary/10 shrink-0 rounded-full">
                        دسته: {flatCategories.find(c => c.value === filters.category)?.name.replace(/— /g, '')}
                        <button onClick={() => handleFilterChange('category', 'all')} className="rounded-full hover:bg-foreground/10 p-0.5">
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </Badge>
                )}
                {filters.location !== 'همه ایران' && (
                    <Badge variant="outline" className="py-2 px-3 flex items-center gap-2 text-sm border-primary text-primary bg-primary/10 shrink-0 rounded-full">
                        {filters.location}
                        <button onClick={() => handleFilterChange('location', 'همه ایران')} className="rounded-full hover:bg-foreground/10 p-0.5">
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </Badge>
                )}

                {(filters.category !== 'all' || filters.location !== 'همه ایران') && <Separator orientation="vertical" className="h-8 mx-1" />}

                <Popover open={isCategoryPopoverOpen} onOpenChange={setCategoryPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="outline" className="rounded-full shrink-0">دسته‌بندی</Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[90vw] max-w-5xl p-0" dir="rtl" align="start">
                        <div className="flex">
                            {/* Main Categories List (Right side in RTL) */}
                            <div className="w-1/3 max-w-xs border-l border-border/50">
                                <ScrollArea className="h-[calc(60vh+48px)] p-4">
                                <ul className="space-y-1">
                                    <li>
                                        <button
                                            onClick={() => handleFilterChange('category', 'all')}
                                            className="flex items-center justify-between w-full p-3 rounded-md font-semibold hover:bg-muted"
                                        >
                                            <span>همه دسته‌ها</span>
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                    </li>
                                    <Separator className="my-2" />
                                    {nestedCategories.map((category) => {
                                        const Icon = categoryIcons[category.slug] || SlidersHorizontal;
                                        const isActive = category.id === activeCategoryId;
                                        return (
                                            <li key={category.id}>
                                                <button
                                                    onMouseEnter={() => setActiveCategoryId(category.id)}
                                                    onClick={() => handleFilterChange('category', category.value)}
                                                    className={cn(
                                                        "flex items-center justify-between w-full p-3 rounded-md text-sm transition-colors",
                                                        isActive ? "bg-muted text-primary font-semibold" : "hover:bg-muted"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Icon className="h-5 w-5" />
                                                        <span>{category.name}</span>
                                                    </div>
                                                    <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            </li>
                                        )
                                    })}
                                </ul>
                                </ScrollArea>
                            </div>

                            {/* Subcategories Panel (Left side in RTL) */}
                            <div className="flex-1 p-6">
                                {activeCategory ? (
                                    <ScrollArea className="h-[60vh]">
                                    <div className="columns-2 md:columns-3 lg:columns-4 gap-x-8 p-1">
                                        {activeCategory.subCategories?.map((subCatL2) => (
                                            <div key={subCatL2.id} className="mb-6 break-inside-avoid">
                                                <button
                                                    onClick={() => handleFilterChange('category', subCatL2.value)}
                                                    className="font-semibold text-foreground hover:text-primary transition-colors text-right w-full mb-3 text-base"
                                                >
                                                    {subCatL2.name}
                                                </button>
                                                <ul className="space-y-2.5">
                                                    {subCatL2.subCategories?.map((subCatL3) => (
                                                        <li key={subCatL3.id}>
                                                            <button
                                                                onClick={() => handleFilterChange('category', subCatL3.value)}
                                                                className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-right"
                                                            >
                                                                {subCatL3.name}
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                    </ScrollArea>
                                ) : (
                                    <div className="flex h-full items-center justify-center text-muted-foreground">
                                        <p>برای مشاهده زیردسته‌ها، موس را روی یک دسته نگه دارید.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                <Button
                    variant="outline"
                    className="rounded-full shrink-0"
                    onClick={() => handleFilterChange('sort', filters.sort === 'newest' ? 'oldest' : 'newest')}
                >
                    <ArrowUpDown className="ms-2 h-4 w-4" />
                    {filters.sort === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}
                </Button>
            </div>
        </div>
      </div>


      <div className="container mx-auto max-w-4xl py-6 px-4 pb-24">
        <h1 className="text-2xl font-bold">تازه‌ترین نیازها</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {loading && requests.length === 0 && Array.from({ length: 6 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>با فیلترهای انتخاب شده، هیچ نیازی یافت نشد.</p>
                <Button variant="link" className="mt-2" onClick={() => setFilters({location: 'همه ایران', category: 'all', sort: 'newest'})}>
                    تلاش مجدد با حذف فیلترها
                </Button>
            </div>
          )}
          
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}

          {loading && requests.length > 0 && Array.from({ length: 3 }).map((_, i) => (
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

    

