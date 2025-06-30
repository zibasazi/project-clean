
'use client';

import * as React from 'react';
import { getRequests, getCategories } from '@/app/actions';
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
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';
import { Dock } from '@/components/ui/dock-two';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import type { Category, FormFieldDefinition } from '@/lib/constants';
import { useFilters } from '@/contexts/FilterContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { CreateRequestWizard } from '@/components/create-request-wizard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

function RequestCard({ request }: { request: RequestData }) {
  const { setFilters } = useFilters();
  const formattedDate = dayjs(request.timestamp).fromNow();

  const handleCategoryClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the parent link from firing
    e.preventDefault(); // Prevent default link behavior
    setFilters(prev => ({
      ...prev,
      category: request.category, // Use the slug from the request object
      specificFilters: {}, // Reset specific filters
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top to see results
  };

  return (
    <Link href={`/requests/${request.id}`} className="block group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg transition-transform duration-200 ease-in-out hover:-translate-y-1">
      <Card className="overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-shadow hover:shadow-xl">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
          <Avatar>
            <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
            <AvatarFallback>{request.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="font-semibold truncate">{request.userName}</p>
            <p className="text-xs text-muted-foreground">{formattedDate}</p>
          </div>
          <Badge
            variant="outline"
            onClick={handleCategoryClick}
            className="cursor-pointer hover:bg-muted shrink-0"
          >
            {request.categoryPath.split(' / ').slice(-2).join(' / ')}
          </Badge>
        </CardHeader>
        <CardContent className="p-4 pt-0 flex-grow">
          <p className="font-semibold text-base mb-2">{request.title}</p>
          <p className="text-sm leading-relaxed whitespace-pre-line line-clamp-3">
            {request.description}
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <div className="text-primary text-sm font-semibold flex items-center gap-1">
              <span>مشاهده جزئیات</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </CardFooter>
      </Card>
    </Link>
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

  const [isCategoryPopoverOpen, setCategoryPopoverOpen] = React.useState(false);
  const [activeCategoryId, setActiveCategoryId] = React.useState<string | null>(null);
  
  const [error, setError] = React.useState<string | null>(null);

  const activeCategory = activeCategoryId
    ? nestedCategories.find((c) => c.id === activeCategoryId)
    : null;
    
  const selectedCategory = React.useMemo(() => {
    if (filters.category === 'all') return null;
    return flatCategories.find(c => c.value === filters.category);
  }, [filters.category, flatCategories]);

  React.useEffect(() => {
    if (!isCategoryPopoverOpen) {
      setActiveCategoryId(null);
    }
  }, [isCategoryPopoverOpen]);

  const categoryIcons: { [key: string]: React.ElementType } = {
    'real-estate': Home,
    'vehicles': Car,
    'electronics': Laptop,
    'home-appliances': Armchair,
    'services': Wrench,
    'personal-items': Shirt,
    'entertainment': Ticket,
    'social': Users,
    'jobs': Briefcase,
  };
  
  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false) => {
    if (loading && !refresh) return;
    setLoading(true);
    setError(null);

    const params = {
      lastDocId: cursor,
      sort: filters.sort,
      location: filters.location === 'همه ایران' ? null : filters.location,
      category: filters.category === 'all' ? null : filters.category,
      specificFilters: filters.specificFilters,
    };
    
    try {
        const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore, error: fetchError } = await getRequests(params);
        if (fetchError) {
            setError(fetchError);
            toast({
              title: "ارتباط با پایگاه داده ناموفق بود",
              description: "در حال نمایش داده‌های نمونه آفلاین هستیم. لطفاً تنظیمات Firebase خود را بررسی کنید.",
              variant: "destructive",
            });
        }

        setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);
    } catch (err) {
        console.error("Error fetching requests in component:", err);
        setError("یک خطای پیش‌بینی نشده در بارگذاری آگهی‌ها رخ داد.");
    } finally {
        setLoading(false);
    }
  }, [loading, filters, toast]);
  
  // Effect for initial data load
  React.useEffect(() => {
    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const fetchedCategories = await getCategories();
            setNestedCategories(fetchedCategories);

            const flattened: Category[] = [];
            const flatten = (cats: Category[]) => {
                for (const cat of cats) {
                    flattened.push(cat);
                    if (cat.subCategories && cat.subCategories.length > 0) {
                        flatten(cat.subCategories);
                    }
                }
            };
            flatten(fetchedCategories);
            setFlatCategories(flattened);

        } catch (err) {
            console.error("Error on initial load: ", err);
            toast({ title: "خطا", description: "مشکلی در بارگذاری اولیه پیش آمد.", variant: "destructive" });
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
  
  const handleFilterChange = (key: keyof Omit<typeof filters, 'specificFilters'>, value: string) => {
    setFilters(prev => {
        const newFilters = { ...prev, [key]: value as any };
        if (key === 'category') {
            newFilters.specificFilters = {}; // Reset specific filters on category change
        }
        return newFilters;
    });
    if (key === 'category') {
        setCategoryPopoverOpen(false);
    }
  };
  
  const handleSpecificFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
        ...prev,
        specificFilters: {
            ...prev.specificFilters,
            [key]: value,
        },
    }));
  };
  
  const clearAllFilters = () => {
    setFilters({location: 'همه ایران', category: 'all', sort: 'newest', specificFilters: {}});
  }

  const activeFilterCount = (filters.category !== 'all' ? 1 : 0) + 
                             (filters.location !== 'همه ایران' ? 1 : 0) +
                             Object.values(filters.specificFilters || {}).filter(Boolean).length;

  const handleToast = (feature: string) => {
    toast({
      title: 'قابلیت در حال توسعه',
      description: `ویژگی "${feature}" به زودی اضافه خواهد شد.`,
    });
  };
  
  const handleNotifClick = () => {
    toast({
        title: "قابلیت در حال توسعه",
        description: "سیستم اعلان‌ها (نوتیف) به زودی فعال خواهد شد. شما می‌توانید برای فیلترهای موردنظرتان اشتراک ایجاد کنید تا از آگهی‌های جدید باخبر شوید."
    });
  }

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
        <div className="container mx-auto flex h-auto min-h-16 max-w-7xl items-center gap-2 px-4 flex-wrap py-2">
            <div className="flex items-center gap-2 overflow-x-auto py-2">
                
                <Popover open={isCategoryPopoverOpen} onOpenChange={setCategoryPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button className="bg-primary/90 text-primary-foreground hover:bg-primary shrink-0 rounded-full">
                            <SlidersHorizontal className="ms-2 h-4 w-4" />
                            همه فیلترها
                            {activeFilterCount > 0 && (
                                <Badge className="bg-background text-primary -me-1 ms-2">{activeFilterCount}</Badge>
                            )}
                        </Button>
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

                <Separator orientation="vertical" className="h-8 mx-1" />

                {/* Active Filters Display */}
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

                 {/* Dynamic Specific Filters */}
                 {selectedCategory?.specificFields?.map((field: FormFieldDefinition) => (
                    <div key={field.name} className="shrink-0">
                        {field.type === 'select' ? (
                             <Select dir="rtl" onValueChange={(value) => handleSpecificFilterChange(field.name, value)} value={filters.specificFilters?.[field.name] || ''}>
                                <SelectTrigger className="rounded-full h-9 text-xs">
                                    <SelectValue placeholder={field.label} />
                                </SelectTrigger>
                                <SelectContent>
                                    {field.options?.map(option => (
                                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : (
                            <Input
                                type={field.type}
                                placeholder={field.label}
                                className="rounded-full h-9 text-xs"
                                value={filters.specificFilters?.[field.name] || ''}
                                onChange={(e) => handleSpecificFilterChange(field.name, e.target.value)}
                            />
                        )}
                    </div>
                ))}
                
                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" className="text-xs rounded-full" onClick={clearAllFilters}>پاک کردن همه</Button>
                )}

                <Separator orientation="vertical" className="h-8 mx-1" />

                <Button
                    variant="outline"
                    className="rounded-full shrink-0"
                    onClick={() => handleFilterChange('sort', filters.sort === 'newest' ? 'oldest' : 'newest')}
                >
                    <ArrowUpDown className="ms-2 h-4 w-4" />
                    {filters.sort === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}
                </Button>
                
                <Button variant="outline" className="rounded-full shrink-0" onClick={handleNotifClick}>
                    <Bell className="ms-2 h-4 w-4" />
                    نوتیف
                </Button>
            </div>
        </div>
      </div>


      <div className="container mx-auto max-w-3xl py-6 px-4 pb-24">
        <h1 className="text-2xl font-bold mb-6">تازه‌ترین نیازها</h1>
        
        {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg mb-6">
                <h3 className="font-bold flex items-center gap-2"><AlertCircle className="w-5 h-5" /> خطای ارتباط با پایگاه داده</h3>
                <p className="text-sm mt-2">{error}</p>
            </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {loading && requests.length === 0 && Array.from({ length: 6 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && !error && (
            <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>با فیلترهای انتخاب شده، هیچ نیازی یافت نشد.</p>
                <Button variant="link" className="mt-2" onClick={clearAllFilters}>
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

       <CreateRequestWizard 
        open={isSheetOpen} 
        onOpenChange={setIsSheetOpen} 
        onFormSubmit={() => fetchRequests(null, true)}
        categories={nestedCategories}
      />
    </div>
  );
}
