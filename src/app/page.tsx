
'use client';

import * as React from 'react';

export const dynamic = 'force-dynamic';
import type { Request as RequestData, Province, Category } from '@/lib/mock-requests';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { parseLocationParams, generateLocationPath, citiesToUrlParam, urlParamToCities } from '@/lib/url-params';
import { countries } from '@/lib/location-system';
import { cookieManager } from '@/lib/cookie-manager';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { 
  Home, MessageSquare, User, Bell, Loader2, ArrowUpDown, X,
  ArrowLeft,
  PlusCircle,
  LayoutList,
  Search,
  Rocket,
  SlidersHorizontal,
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import { useFilters } from '@/contexts/FilterContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddRequestDialog } from '@/components/add-request-dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useMediaQuery } from 'usehooks-ts';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from '@/components/ui/sheet';
import { CategorySelector } from '@/components/category-selector';
import { BookmarkButton } from '@/components/bookmark-button';
import { getBookmarkStatus, getRequests, getLocations } from '@/app/actions';
import { ALL_CATEGORIES, getCategoryIcon } from '@/lib/categories';


dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

function RequestCard({ request, isBookmarkedInitial }: { request: RequestData, isBookmarkedInitial: boolean }) {
  const formattedDate = dayjs(request.timestamp).fromNow();

  return (
    <div className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl rounded-tl-sm">
      <Card className="group overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-all hover:shadow-xl rounded-xl rounded-tl-sm hover:-translate-y-1 duration-200 ease-in-out">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
          <Link href={`/profile/${request.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10">
            <Avatar>
              <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
              <AvatarFallback>{request.userName?.charAt(0) || 'ک'}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 overflow-hidden">
            <Link href={`/profile/${request.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10 font-semibold truncate hover:underline">
              {request.userName}
            </Link>
            <p className="text-xs text-muted-foreground">{formattedDate}</p>
          </div>
          {request.jumps > 0 && (
             <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-400 shrink-0 gap-1 pl-2 pr-1.5">
                <Rocket className="h-3.5 w-3.5" />
                <span>پرش</span>
             </Badge>
          )}
          <Badge
            variant="outline"
            className="shrink-0"
          >
            {request.categoryPath ? request.categoryPath.split(' / ').slice(-2).join(' / ') : 'دسته‌بندی نشده'}
          </Badge>
        </CardHeader>
        <Link href={`/requests/${request.id}`} className="block p-4 pt-0 flex-grow text-current no-underline">
            <CardContent className="p-0 flex-grow">
                <p className="font-semibold text-base mb-2">{request.title}</p>
                <p className="text-sm leading-relaxed whitespace-pre-line line-clamp-3">
                {request.description}
                </p>
            </CardContent>
        </Link>
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
            <Link href={`/requests/${request.id}`} className="text-primary text-sm font-semibold flex items-center gap-1">
                <span>مشاهده جزئیات</span>
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
            <BookmarkButton
                requestId={request.id}
                initialState={isBookmarkedInitial}
            />
        </CardFooter>
      </Card>
    </div>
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

const PAGE_SIZE = 15;

function HomePageInner() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  
  const [requests, setRequests] = React.useState<RequestData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [hasMore, setHasMore] = React.useState(true);
  const [lastDoc, setLastDoc] = React.useState<any>(null);
  const [bookmarkStatus, setBookmarkStatus] = React.useState<Record<string, boolean>>({});
  const { ref, inView } = useInView({ threshold: 0.5 });

  const [nestedCategories] = React.useState<Category[]>(ALL_CATEGORIES);
  const [allLocations, setAllLocations] = React.useState<Province[]>([]);
  const [initialDataError, setInitialDataError] = React.useState<string | null>(null);
  const { filters, setFilters } = useFilters();
  
  const [isCategorySelectorOpen, setCategorySelectorOpen] = React.useState(false);
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false);
  
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [isClient, setIsClient] = React.useState(false);
  
  const isInitialFetch = React.useRef(true);
  
  React.useEffect(() => {
    setIsClient(true);
    
    // Get preferences from cookies first
    const prefs = cookieManager.getPreferences();
    
    // Parse URL parameters
    const locationParams = parseLocationParams(searchParams);
    const urlCities = urlParamToCities(locationParams.cities || '', countries);
    
    // Use URL params if available, otherwise use cookies
    const finalCities = urlCities.length > 0 ? urlCities : prefs.location.selectedCities;
    
    setFilters({
      location: finalCities.map(city => city.name),
      category: searchParams.get('category') || prefs.filters.category,
      sort: (searchParams.get('sort') as 'newest' | 'oldest') || prefs.filters.sort,
      specificFilters: prefs.filters.specificFilters,
      neighborhood: searchParams.get('neighborhood') || prefs.filters.neighborhood,
    });

    // Update last visit
    cookieManager.updateLastVisit();

    // Listen for openAddRequest event from dock menu
    const handleOpenAddRequest = () => {
      handleAddRequestClick();
    };

    window.addEventListener('openAddRequest', handleOpenAddRequest);
    
    return () => {
      window.removeEventListener('openAddRequest', handleOpenAddRequest);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleCategorySelect = (category: Category | null) => {
    if (category) {
      router.push(`/category/${category.value}`);
    } else {
      setCategorySelectorOpen(false);
    }
  };
  
  const fetchRequests = React.useCallback(async (cursor: any, refresh: boolean) => {
    setLoading(true);
    try {
      const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests({
        lastDoc: refresh ? null : cursor,
        sort: filters.sort,
        location: filters.location.length > 0 ? filters.location : null,
        category: filters.category === 'all' ? null : filters.category,
        neighborhood: filters.neighborhood,
        specificFilters: filters.specificFilters,
      });

      setLastDoc(newNextCursor);
      setHasMore(newHasMore);

      if (userProfile && newRequests.length > 0) {
        const requestIds = newRequests.map(r => r.id);
        const statuses = await getBookmarkStatus(userProfile.uid, requestIds);
        setBookmarkStatus(prev => ({ ...prev, ...statuses }));
      }

      setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
    } catch (err: any) {
      console.error(err);
      toast({ title: "خطا", description: err.message || "مشکلی در بارگذاری آگهی‌ها پیش آمد.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [filters, toast, userProfile]);

  React.useEffect(() => {
    const fetchInitialData = async () => {
        isInitialFetch.current = true;
        setLoading(true);
        setInitialDataError(null);
        try {
            await Promise.all([
                fetchRequests(null, true),
                getLocations().then(setAllLocations)
            ]);
        } catch (error: any) {
            console.error("Failed to fetch initial data:", error);
            setInitialDataError(error.message || "امکان بارگذاری اطلاعات اولیه وجود ندارد. لطفاً صفحه را رفرش کنید.");
        } finally {
            isInitialFetch.current = false;
            setLoading(false);
        }
    };
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
      if (isInitialFetch.current) return;
      if (inView && !loading && hasMore) {
          fetchRequests(lastDoc, false);
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, loading, hasMore, lastDoc]);

  React.useEffect(() => {
      if (isInitialFetch.current) return;
      fetchRequests(null, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);


  React.useEffect(() => {
    const fetchStatusForExistingRequests = async () => {
        if (userProfile && requests.length > 0) {
            const requestIds = requests.map(r => r.id);
            const statuses = await getBookmarkStatus(userProfile.uid, requestIds);
            setBookmarkStatus(statuses);
        } else if (!userProfile) {
            setBookmarkStatus({});
        }
    };
    fetchStatusForExistingRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);

  const handleFilterChange = (key: 'sort' | 'neighborhood', value: string | null) => {
    const newSearchParams = new URLSearchParams(searchParams.toString());
    
    if (key === 'neighborhood') {
      const neighborhoodValue = value === 'all-neighborhoods' ? null : value;
      setFilters(prev => ({ ...prev, neighborhood: neighborhoodValue }));
      
      if (neighborhoodValue) {
        newSearchParams.set('neighborhood', neighborhoodValue);
      } else {
        newSearchParams.delete('neighborhood');
      }
    } else if (value) {
      setFilters(prev => ({ ...prev, [key]: value as 'newest' | 'oldest' }));
      newSearchParams.set(key, value);
    }
    
    router.push(`/?${newSearchParams.toString()}`);
  };
  
  const handleAddRequestClick = () => {
    if (userProfile) {
      setIsAddRequestDialogOpen(true);
    } else {
      openAuthModal();
    }
  };

  

  const CategoryTriggerButton = (
    <Button className="bg-primary/90 text-primary-foreground hover:bg-primary shrink-0 rounded-full">
        <LayoutList className="ms-2 h-4 w-4" />
        دسته‌بندی‌ها
    </Button>
  );

  const categorySelectorContent = (
    <CategorySelector 
        isDesktop={isDesktop}
        nestedCategories={nestedCategories}
        onSelect={handleCategorySelect}
        onClose={() => setCategorySelectorOpen(false)}
        getIcon={getCategoryIcon}
    />
  );
  
  const availableNeighborhoods = React.useMemo(() => {
    if (filters.location.length !== 1 || !allLocations) return [];
    const selectedCityName = filters.location[0];
    for (const province of allLocations) {
        const city = province.cities.find(c => c.name === selectedCityName);
        if (city && city.neighborhoods) {
            return city.neighborhoods;
        }
    }
    return [];
  }, [filters.location, allLocations]);
  
  const filterControls = (
     <div className="space-y-6">
        <div className="space-y-2">
            <h4 className="font-semibold">محله</h4>
            <Select 
                dir="rtl" 
                onValueChange={(value) => handleFilterChange('neighborhood', value)} 
                value={filters.neighborhood || 'all-neighborhoods'}
                disabled={availableNeighborhoods.length === 0}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={
                        filters.location.length !== 1 
                            ? "ابتدا یک شهر را انتخاب کنید" 
                            : "همه محله‌ها"
                    } />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all-neighborhoods">همه محله‌ها</SelectItem>
                    {availableNeighborhoods.map(n => (
                      <SelectItem key={n.name} value={n.name}>{n.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {filters.location.length !== 1 && <p className="text-xs text-muted-foreground pt-1">فیلتر محله فقط با انتخاب یک شهر فعال می‌شود.</p>}
        </div>
        <div className="space-y-2">
            <h4 className="font-semibold">مرتب‌سازی</h4>
            <Select dir="rtl" onValueChange={(value) => handleFilterChange('sort', value as 'newest' | 'oldest')} value={filters.sort}>
                <SelectTrigger className="w-full">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="newest">جدیدترین</SelectItem>
                    <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
                </SelectContent>
            </Select>
        </div>
    </div>
  );


  if (initialDataError) {
      return (
          <div className="flex flex-col items-center justify-center h-screen text-center text-destructive">
              <h2 className="text-2xl font-bold">خطا در بارگذاری</h2>
              <p className="mt-2">{initialDataError}</p>
          </div>
      );
  }
  
  const renderFilterBar = () => {
    if (!isClient) {
      return (
        <div className="flex w-full items-center gap-2 py-2">
            <Skeleton className="h-9 w-36 rounded-full" />
            <Separator orientation="vertical" className="h-8 mx-1" />
            <Skeleton className="h-9 flex-1" />
        </div>
      );
    }

    if (isDesktop) {
      return (
        <div className="flex items-center gap-2 overflow-x-auto py-2 flex-grow">
            <Popover open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                <PopoverTrigger asChild>{CategoryTriggerButton}</PopoverTrigger>
                <PopoverContent className="w-[840px] p-0" dir="rtl" align="start">
                   {categorySelectorContent}
                </PopoverContent>
            </Popover>
            
            <Separator orientation="vertical" className="h-8 mx-1" />

            {availableNeighborhoods.length > 0 && (
              <>
              <Select dir="rtl" onValueChange={(value) => handleFilterChange('neighborhood', value)} value={filters.neighborhood || 'all-neighborhoods'}>
                <SelectTrigger className="rounded-full h-9 text-xs w-auto min-w-[150px]">
                  <SelectValue placeholder="انتخاب محله..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all-neighborhoods">همه محله‌ها</SelectItem>
                    {availableNeighborhoods.map(n => (
                      <SelectItem key={n.name} value={n.name}>{n.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Separator orientation="vertical" className="h-8 mx-1" />
              </>
            )}

            <Button
                variant="outline"
                className="rounded-full shrink-0"
                onClick={() => handleFilterChange('sort', filters.sort === 'newest' ? 'oldest' : 'newest')}
            >
                <ArrowUpDown className="ms-2 h-4 w-4" />
                {filters.sort === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}
            </Button>
        </div>
      );
    }

    return (
        <div className="flex items-center gap-2 py-2 flex-grow w-full">
            <Sheet open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                <SheetTrigger asChild>{CategoryTriggerButton}</SheetTrigger>
                <SheetContent side="right" className="w-full max-w-sm p-0" withCloseButton={false}>
                   {categorySelectorContent}
                </SheetContent>
            </Sheet>

            <Separator orientation="vertical" className="h-8 mx-1" />

             <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                <SheetTrigger asChild>
                     <Button variant="outline" className="w-full gap-2">
                        <SlidersHorizontal className="h-4 w-4" />
                        فیلترها
                    </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="rounded-t-2xl">
                    <SheetHeader>
                        <SheetTitle>فیلترها</SheetTitle>
                    </SheetHeader>
                    <div className="p-4">{filterControls}</div>
                     <SheetFooter>
                        <Button onClick={() => setIsFilterSheetOpen(false)} className="w-full">اعمال فیلترها</Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
  };

  return (
    <div dir="rtl">
      <div className="sticky top-16 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-auto min-h-16 max-w-7xl items-center gap-2 px-4 flex-wrap py-2">
          {renderFilterBar()}
        </div>
      </div>


      <div className="container mx-auto max-w-3xl py-6 px-4 pb-24">
        <section aria-labelledby="requests-heading" className="flex justify-between items-center mb-6">
          <h1 id="requests-heading" className="text-2xl font-bold">تازه‌ترین نیازها</h1>
          <Button
            variant={"outline"}
            size="sm"
            onClick={() => {
              toast({
                title: 'راهنمایی',
                description: 'برای ساخت اعلان، ابتدا از فیلترها، دسته یا موقعیت مورد نظر خود را انتخاب کنید.'
              })
            }}
            className="transition-all rounded-full"
          >
              <Bell className="ms-2 h-4 w-4" />
              <span>فعال‌سازی اعلان</span>
          </Button>
        </section>
        
        <div className="grid grid-cols-1 gap-4">
          {loading && requests.length === 0 && Array.from({ length: 6 }).map((_, i) => (
            <RequestCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && requests.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>با فیلترهای انتخاب شده، هیچ نیازی یافت نشد.</p>
                <Button variant="link" className="mt-2" onClick={() => setFilters(prev => ({...prev, location: [], neighborhood: null}))}>
                    تلاش مجدد با حذف فیلتر موقعیت
                </Button>
            </div>
          )}
          
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} isBookmarkedInitial={bookmarkStatus[req.id] || false} />
          ))}

          {loading && requests.length > 0 && Array.from({ length: 2 }).map((_, i) => (
            <RequestCardSkeleton key={`loading-more-${i}`} />
          ))}
        </div>
        
        {hasMore && !loading && <div ref={ref} className="h-10" />}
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

export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomePageInner />
    </Suspense>
  );
}
