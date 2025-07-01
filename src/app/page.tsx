'use client';

import * as React from 'react';
import { getRequests, getCategories, createNotificationSubscription, getUserNotificationSubscriptions } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { 
  Home, MessageSquare, User, Bell, Loader2, ArrowUpDown, X, SlidersHorizontal,
  Car,
  Laptop,
  Armchair,
  Wrench,
  Shirt,
  Ticket,
  Users,
  Briefcase,
  ChevronLeft,
  ArrowLeft,
  PlusCircle,
  Check,
} from 'lucide-react';
import Link from 'next/link';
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
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookmarkIconButton } from '@/components/ui/bookmark-icon-button';
import { AddRequestDialog } from '@/components/add-request-dialog';
import { InteractiveMenu, type InteractiveMenuItem } from '@/components/ui/modern-mobile-menu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';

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
    <Link href={`/requests/${request.id}`} className="block group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl rounded-tl-sm transition-transform duration-200 ease-in-out hover:-translate-y-1">
      <Card className="overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-shadow hover:shadow-xl rounded-xl rounded-tl-sm">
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
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
          <div className="text-primary text-sm font-semibold flex items-center gap-1">
              <span>مشاهده جزئیات</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          </div>
          <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
              <BookmarkIconButton />
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}

function RequestCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-xl rounded-tl-sm">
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
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  
  const [requests, setRequests] = React.useState<RequestData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [hasMore, setHasMore] = React.useState(true);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const { ref, inView } = useInView({ threshold: 0.5 });

  const [nestedCategories, setNestedCategories] = React.useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
  const { filters, setFilters } = useFilters();

  const [isCategoryPopoverOpen, setCategoryPopoverOpen] = React.useState(false);
  const [activeCategoryId, setActiveCategoryId] = React.useState<string | null>(null);
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  const [isNotifSubscribing, setIsNotifSubscribing] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(false);
  const [subscribedCategories, setSubscribedCategories] = React.useState<string[]>([]);
  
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
  
  React.useEffect(() => {
    async function fetchSubscriptions() {
        if (userProfile) {
            const subs = await getUserNotificationSubscriptions(userProfile.uid);
            setSubscribedCategories(subs);
        } else {
            setSubscribedCategories([]);
        }
    }
    fetchSubscriptions();
  }, [userProfile]);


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

    const params = {
      lastDocId: cursor,
      sort: filters.sort,
      location: filters.location === 'همه ایران' ? null : filters.location,
      category: filters.category === 'all' ? null : filters.category,
      specificFilters: filters.specificFilters,
    };
    
    try {
        const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests(params);
        setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);
    } catch (err) {
        console.error("Error fetching requests in component:", err);
        toast({ title: "خطا", description: "یک خطای پیش‌بینی نشده در بارگذاری آگهی‌ها رخ داد.", variant: "destructive" });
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
      setIsSubscribed(false);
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
  
  const handleNotifClick = async () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }

    const hasActiveFilters = filters.category !== 'all' || 
                             filters.location !== 'همه ایران' || 
                             Object.values(filters.specificFilters || {}).filter(Boolean).length > 0;

    if (!hasActiveFilters) {
        toast({
            title: "راهنمایی",
            description: "ابتدا حداقل یک فیلتر (دسته، موقعیت و...) را انتخاب کنید، سپس برای آن اعلان بسازید.",
            variant: "default"
        });
        return;
    }

    setIsNotifSubscribing(true);
    try {
        const result = await createNotificationSubscription({
            userId: userProfile.uid,
            filters: filters,
        });
        
        if (result.success) {
            setIsSubscribed(true);
            if (filters.category && filters.category !== 'all') {
                setSubscribedCategories(prev => [...new Set([...prev, filters.category])]);
            }
        }

        toast({
            title: result.success ? "موفق" : "توجه",
            description: result.message,
            variant: result.success ? "default" : "destructive",
        });

    } catch (error) {
        console.error("Subscription error:", error);
        toast({ title: "خطا", description: "مشکلی در ثبت اعلان پیش آمد.", variant: "destructive" });
    } finally {
        setIsNotifSubscribing(false);
    }
  };

  const menuItems: InteractiveMenuItem[] = [
    { label: 'خانه', icon: Home, onClick: () => window.scrollTo(0, 0) },
    { label: 'اعلانات', icon: Bell, onClick: () => handleNotifClick() },
    { label: 'افزودن', icon: PlusCircle, onClick: () => setIsAddRequestDialogOpen(true) },
    { label: 'چت', icon: MessageSquare, href: '/chat' },
    { label: 'پروفایل', icon: User, href: '/profile' },
  ];

  return (
    <div dir="rtl">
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
                                        const isSubscribedTo = subscribedCategories.includes(category.value);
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
                                                        {isSubscribedTo && <Bell className="h-3 w-3 text-primary" />}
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
                                    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-x-8 p-1">
                                        {activeCategory.subCategories?.map((subCatL2) => {
                                            const isL2Subscribed = subscribedCategories.includes(subCatL2.value);
                                            return (
                                                <div key={subCatL2.id} className="mb-6 break-inside-avoid">
                                                    <button
                                                        onClick={() => handleFilterChange('category', subCatL2.value)}
                                                        className="font-semibold text-foreground hover:text-primary transition-colors text-right w-full mb-3 text-base flex justify-start items-center gap-2"
                                                    >
                                                        <span>{subCatL2.name}</span>
                                                        {isL2Subscribed && <Bell className="h-3.5 w-3.5 text-primary" />}
                                                    </button>
                                                    <ul className="space-y-2.5">
                                                        {subCatL2.subCategories?.map((subCatL3) => {
                                                            const isL3Subscribed = subscribedCategories.includes(subCatL3.value);
                                                            return (
                                                                <li key={subCatL3.id}>
                                                                    <button
                                                                        onClick={() => handleFilterChange('category', subCatL3.value)}
                                                                        className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-right flex justify-start items-center gap-2"
                                                                    >
                                                                        <span>{subCatL3.name}</span>
                                                                        {isL3Subscribed && <Bell className="h-3.5 w-3.5 text-primary" />}
                                                                    </button>
                                                                </li>
                                                            )
                                                        })}
                                                    </ul>
                                                </div>
                                            )
                                        })}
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
            </div>
        </div>
      </div>


      <div className="container mx-auto max-w-3xl py-6 px-4 pb-24">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">تازه‌ترین نیازها</h1>
          <Button
            variant={isSubscribed ? "secondary" : "outline"}
            size="sm"
            onClick={handleNotifClick}
            disabled={isNotifSubscribing || isSubscribed}
            className="transition-all rounded-full"
          >
            {isSubscribed ? (
                <Check className="ms-2 h-4 w-4" />
            ) : isNotifSubscribing ? (
                <Loader2 className="ms-2 h-4 w-4 animate-spin" />
            ) : (
                <Bell className="ms-2 h-4 w-4" />
            )}
            {isSubscribed ? 'اعلان فعال شد' : isNotifSubscribing ? 'در حال فعال‌سازی...' : 'فعال‌سازی اعلان'}
          </Button>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {loading && requests.length === 0 && Array.from({ length: 6 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && (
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

       <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
         <InteractiveMenu items={menuItems} accentColor="hsl(var(--primary))" />
       </div>

      <AddRequestDialog 
        open={isAddRequestDialogOpen} 
        onOpenChange={setIsAddRequestDialogOpen}
        onSuccess={() => {
            fetchRequests(null, true);
        }}
      />
    </div>
  );
}
