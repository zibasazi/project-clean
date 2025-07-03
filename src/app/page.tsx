
'use client';

import * as React from 'react';
import { getRequests, getCategories, createNotificationSubscription, getUserNotificationSubscriptions, getBookmarkStatus } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { 
  Home, MessageSquare, User, Bell, Loader2, ArrowUpDown, X,
  Car,
  Laptop,
  Armchair,
  Wrench,
  Shirt,
  Ticket,
  Users,
  Briefcase,
  ArrowLeft,
  PlusCircle,
  Check,
  LayoutList,
  HomeIcon,
  HardHat,
  Search,
  Building2,
  House,
  LandPlot,
  Handshake,
  Store,
  Bike,
  Smartphone,
  Gamepad2,
  Clapperboard,
  Camera,
  BookOpen,
  Dog,
  Music,
  GraduationCap,
  Sparkles,
  BadgePercent,
  Landmark,
  TrendingUp,
  Palette,
  HeartPulse,
  Truck,
  KeyRound,
  Ship,
  Tablet,
  Headphones,
  Monitor,
  Cpu,
  CookingPot,
  Refrigerator,
  WashingMachine,
  Microwave,
  Sofa,
  Table,
  Lamp,
  Image,
  Layers,
  PartyPopper,
  Watch,
  SprayCan,
  Baby,
  Plane,
  Dumbbell,
  CalendarDays,
  Presentation,
  Trophy,
  HeartHandshake,
  Dices,
  Rocket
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
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddRequestDialog } from '@/components/add-request-dialog';
import { DockMenu, type DockMenuItem } from '@/components/ui/dock-menu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useMediaQuery } from 'usehooks-ts';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { CategorySelector } from '@/components/category-selector';
import { BookmarkButton } from '@/components/bookmark-button';


dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

function RequestCard({ request, isBookmarkedInitial }: { request: RequestData, isBookmarkedInitial: boolean }) {
  const formattedDate = dayjs(request.timestamp).fromNow();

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
          {request.jumps && request.jumps > 0 && (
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
           <BookmarkButton
              requestId={request.id}
              initialState={isBookmarkedInitial}
            />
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
  const [bookmarkStatus, setBookmarkStatus] = React.useState<Record<string, boolean>>({});
  const { ref, inView } = useInView({ threshold: 0.5 });

  const [nestedCategories, setNestedCategories] = React.useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
  const { filters, setFilters } = useFilters();
  
  const [isCategorySelectorOpen, setCategorySelectorOpen] = React.useState(false);
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  const [isNotifSubscribing, setIsNotifSubscribing] = React.useState(false);
  const [subscribedCategories, setSubscribedCategories] = React.useState<string[]>([]);

  const isDesktop = useMediaQuery('(min-width: 768px)');
    
   const selectedCategory = React.useMemo(() => (
    filters.category === 'all' 
        ? null 
        : flatCategories.find(c => c.value === filters.category)
   ), [filters.category, flatCategories]);
  
  React.useEffect(() => {
    async function fetchSubscriptions() {
        if (userProfile) {
            try {
                const subs = await getUserNotificationSubscriptions(userProfile.uid);
                setSubscribedCategories(subs);
            } catch (error) {
                console.error("Failed to get user subscriptions:", error);
                // Silently fail is okay for this non-critical feature.
            }
        } else {
            setSubscribedCategories([]);
        }
    }
    fetchSubscriptions();
  }, [userProfile]);


  const categoryIcons: { [key: string]: React.ElementType } = {
    // Main Categories
    'real-estate': HomeIcon,
    'jobs': Briefcase,
    'vehicles': Car,
    'electronics': Laptop,
    'home-appliances': Lamp,
    'services': Wrench,
    'personal-items': Watch,
    'entertainment': Dices,
    'social': Users,

    // --- Real Estate ---
    'real-estate-residential-sale': Building2,
    'real-estate-residential-rent': House,
    'real-estate-commercial-sale': Store,
    'real-estate-commercial-rent': Store,
    'real-estate-real-estate-services': Handshake,
    // Level 3
    'real-estate-residential-sale-apartment-sale': Building2,
    'real-estate-residential-sale-villa-sale': House,
    'real-estate-residential-sale-land-sale': LandPlot,
    'real-estate-residential-rent-apartment-rent': Building2,
    'real-estate-residential-rent-villa-rent': House,
    'real-estate-commercial-sale-office-sale': Briefcase,
    'real-estate-commercial-sale-shop-sale': Store,
    'real-estate-commercial-sale-industrial-sale': HardHat,
    'real-estate-commercial-rent-office-rent': Briefcase,
    'real-estate-commercial-rent-shop-rent': Store,
    'real-estate-commercial-rent-industrial-rent': HardHat,
    'real-estate-real-estate-services-agency': Handshake,
    'real-estate-real-estate-services-construction-partnership': HardHat,
    'real-estate-real-estate-services-pre-sale': BadgePercent,

    // --- Jobs ---
    'jobs-admin-management': Briefcase,
    'jobs-it': Laptop,
    'jobs-finance-legal': Landmark,
    'jobs-marketing-sales': TrendingUp,
    'jobs-engineering': HardHat,
    'jobs-art-media': Palette,
    'jobs-health-beauty': HeartPulse,

    // --- Vehicles ---
    'vehicles-car': Car,
    'vehicles-motorcycle': Bike,
    'vehicles-spare-parts': Wrench,
    'vehicles-boat': Ship,
    // Level 3
    'vehicles-car-car-ride': Car,
    'vehicles-car-car-heavy': Truck,
    'vehicles-car-car-classic': Car,
    'vehicles-car-car-rental': KeyRound,

    // --- Electronics ---
    'electronics-mobile-tablet': Smartphone,
    'electronics-computer': Laptop,
    'electronics-game-console': Gamepad2,
    'electronics-audio-video': Clapperboard,
    'electronics-camera': Camera,
    // Level 3
    'electronics-mobile-tablet-mobile-phone': Smartphone,
    'electronics-mobile-tablet-tablet': Tablet,
    'electronics-mobile-tablet-mobile-accessories': Headphones,
    'electronics-computer-desktop-computer': Monitor,
    'electronics-computer-laptop': Laptop,
    'electronics-computer-computer-parts': Cpu,

    // --- Home Appliances ---
    'home-appliances-kitchen-appliances': CookingPot,
    'home-appliances-furniture-decor': Armchair,
    'home-appliances-rugs': Layers,
    'home-appliances-building-industrial': HardHat,
    // Level 3
    'home-appliances-kitchen-appliances-refrigerator': Refrigerator,
    'home-appliances-kitchen-appliances-washing-machine': WashingMachine,
    'home-appliances-kitchen-appliances-stove-microwave': Microwave,
    'home-appliances-kitchen-appliances-cooking-utensils': CookingPot,
    'home-appliances-furniture-decor-sofa-chair': Sofa,
    'home-appliances-furniture-decor-table-closet': Table,
    'home-appliances-furniture-decor-lighting': Lamp,
    'home-appliances-furniture-decor-decorative-art': Image,

    // --- Services ---
    'services-cleaning': Sparkles,
    'services-repairs': Wrench,
    'services-transportation': Truck,
    'services-beauty-health': HeartPulse,
    'services-events-catering': PartyPopper,
    'services-education': GraduationCap,

    // --- Personal Items ---
    'personal-items-clothing': Shirt,
    'personal-items-jewelry-watches': Watch,
    'personal-items-cosmetics-health': SprayCan,
    'personal-items-kids-baby': Baby,

    // --- Entertainment ---
    'entertainment-books': BookOpen,
    'entertainment-tickets': Ticket,
    'entertainment-tours': Plane,
    'entertainment-sports-fitness': Dumbbell,
    'entertainment-pets': Dog,
    'entertainment-musical-instruments': Music,

    // --- Social ---
    'social-events': CalendarDays,
    'social-volunteering': HeartHandshake,
    'social-lost-found': Search,
    // Level 3
    'social-events-cultural-artistic': Palette,
    'social-events-conference': Presentation,
    'social-events-sporting': Trophy,
  };
  
  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false) => {
    if (loading && !refresh) return;
    setLoading(true);

    const params = {
      lastDocId: cursor,
      sort: filters.sort,
      location: filters.location === 'کل ایران' ? null : filters.location,
      category: filters.category === 'all' ? null : filters.category,
      q: filters.q || undefined,
      specificFilters: filters.specificFilters,
    };
    
    try {
        const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests(params);
        
        if (userProfile && newRequests.length > 0) {
            const requestIds = newRequests.map(r => r.id);
            const statuses = await getBookmarkStatus(userProfile.uid, requestIds);
            setBookmarkStatus(prev => ({ ...prev, ...statuses }));
        }

        setRequests(prev => refresh ? newRequests : [...prev, ...newRequests]);
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);
    } catch (err: any) {
        console.error("Error fetching requests in component:", err);
        const description = err.code === 'unavailable'
            ? "خطا در اتصال به شبکه. لطفاً اینترنت خود را بررسی کنید."
            : "یک خطای پیش‌بینی نشده در بارگذاری آگهی‌ها رخ داد.";
        toast({ title: "خطا", description, variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [loading, filters, toast, userProfile]);
  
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

        } catch (err: any) {
            console.error("Error on initial load: ", err);
            const description = err.code === 'unavailable'
                ? "خطا در اتصال به شبکه. لطفاً اینترنت خود را بررسی کنید."
                : "مشکلی در بارگذاری اولیه پیش آمد.";
            toast({ title: "خطا", description, variant: "destructive" });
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

  // Effect to re-fetch bookmark statuses when user logs in/out
  React.useEffect(() => {
    const fetchStatusForExistingRequests = async () => {
        if (userProfile && requests.length > 0) {
            try {
                const requestIds = requests.map(r => r.id);
                const statuses = await getBookmarkStatus(userProfile.uid, requestIds);
                setBookmarkStatus(statuses);
            } catch (error) {
                console.error("Failed to get bookmark statuses:", error);
                // Silently fail is okay for this non-critical feature.
            }
        } else if (!userProfile) {
            setBookmarkStatus({});
        }
    };
    fetchStatusForExistingRequests();
  // This dependency array is correct now; it runs when user changes or when the initial set of requests is loaded.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);
  

  const handleFilterChange = (key: 'sort', value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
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
    setFilters(prev => ({
        ...prev,
        category: 'all',
        sort: 'newest',
        q: '',
        specificFilters: {},
    }));
  }

  const activeFilterCount = (filters.category !== 'all' ? 1 : 0) + 
                             Object.values(filters.specificFilters || {}).filter(Boolean).length;
  
  const hasActiveFilters = activeFilterCount > 0 || !!filters.q;
  
  const handleNotifClick = async () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }

    const hasActiveFiltersForNotif = filters.category !== 'all' || 
                             Object.values(filters.specificFilters || {}).filter(Boolean).length > 0;

    if (!hasActiveFiltersForNotif) {
        toast({
            title: "راهنمایی",
            description: "ابتدا حداقل یک فیلتر (دسته و...) را انتخاب کنید، سپس برای آن اعلان بسازید.",
            variant: "default"
        });
        return;
    }

    setIsNotifSubscribing(true);
    const isCurrentlySubscribed = subscribedCategories.includes(filters.category!);
    try {
        const result = await createNotificationSubscription({
            userId: userProfile.uid,
            filters: { ...filters, location: filters.location === 'کل ایران' ? '' : filters.location },
        });
        
        if (result.success) {
            if (filters.category && filters.category !== 'all') {
                setSubscribedCategories(prev => [...new Set([...prev, filters.category!])]);
            }
        }

        toast({
            title: result.success ? "موفق" : "توجه",
            description: result.message,
            variant: result.success ? "default" : isCurrentlySubscribed ? "default" : "destructive",
        });

    } catch (error) {
        console.error("Subscription error:", error);
        toast({ title: "خطا", description: "مشکلی در ثبت اعلان پیش آمد.", variant: "destructive" });
    } finally {
        setIsNotifSubscribing(false);
    }
  };

  const menuItems: DockMenuItem[] = [
    { label: 'خانه', icon: Home, onClick: () => window.scrollTo(0, 0) },
    { label: 'اعلانات', icon: Bell, onClick: () => handleNotifClick() },
    { label: 'افزودن', icon: PlusCircle, onClick: () => setIsAddRequestDialogOpen(true) },
    { label: 'چت', icon: MessageSquare, href: '/chat' },
    { label: 'پروفایل', icon: User, href: '/profile' },
  ];

  const isSubscribedToCurrentCategory = filters.category ? subscribedCategories.includes(filters.category) : false;

  const CategoryTriggerButton = (
    <Button className="bg-primary/90 text-primary-foreground hover:bg-primary shrink-0 rounded-full">
        <LayoutList className="ms-2 h-4 w-4" />
        دسته‌بندی‌ها
        {activeFilterCount > 0 && (
            <Badge className="bg-background text-primary -me-1 ms-2">{activeFilterCount}</Badge>
        )}
    </Button>
  );

  const categorySelectorContent = (
    <CategorySelector 
        isDesktop={isDesktop}
        nestedCategories={nestedCategories}
        onClose={() => setCategorySelectorOpen(false)}
        categoryIcons={categoryIcons}
    />
  );

  return (
    <div dir="rtl">
      {/* Filter Bar */}
      <div className="sticky top-16 z-30 w-full border-b bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto flex h-auto min-h-16 max-w-7xl items-center gap-2 px-4 flex-wrap py-2">
            <div className="flex items-center gap-2 overflow-x-auto py-2 flex-grow">
                
                {isDesktop ? (
                    <Popover open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                        <PopoverTrigger asChild>{CategoryTriggerButton}</PopoverTrigger>
                        <PopoverContent className="w-[840px] p-0" dir="rtl" align="start">
                           {categorySelectorContent}
                        </PopoverContent>
                    </Popover>
                ) : (
                     <Sheet open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                        <SheetTrigger asChild>{CategoryTriggerButton}</SheetTrigger>
                        <SheetContent side="right" className="w-full max-w-sm p-0" withCloseButton={false}>
                           {categorySelectorContent}
                        </SheetContent>
                    </Sheet>
                )}
                
                <Separator orientation="vertical" className="h-8 mx-1" />

                {/* Active Filters Display */}
                {filters.category !== 'all' && (
                    <Badge variant="outline" className="py-2 px-3 flex items-center gap-2 text-sm border-primary text-primary bg-primary/10 shrink-0 rounded-full">
                        دسته: {flatCategories.find(c => c.value === filters.category)?.name.replace(/— /g, '')}
                         <button onClick={() => setFilters(p => ({...p, category: 'all'}))} className="rounded-full hover:bg-foreground/10 p-0.5">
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
                
                {hasActiveFilters && (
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
        <section aria-labelledby="requests-heading" className="flex justify-between items-center mb-6">
          <h1 id="requests-heading" className="text-2xl font-bold">تازه‌ترین نیازها</h1>
          <Button
            variant={isSubscribedToCurrentCategory ? "default" : "outline"}
            size="sm"
            onClick={handleNotifClick}
            disabled={isNotifSubscribing || isSubscribedToCurrentCategory}
            className="transition-all rounded-full"
          >
            {isSubscribedToCurrentCategory ? (
                <Check className="ms-2 h-4 w-4" />
            ) : isNotifSubscribing ? (
                <Loader2 className="ms-2 h-4 w-4 animate-spin" />
            ) : (
                <Bell className="ms-2 h-4 w-4" />
            )}
            {isSubscribedToCurrentCategory ? 'اعلان فعال است' : isNotifSubscribing ? 'در حال فعال‌سازی...' : 'فعال‌سازی اعلان'}
          </Button>
        </section>
        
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
            <RequestCard key={req.id} request={req} isBookmarkedInitial={bookmarkStatus[req.id] || false} />
          ))}

          {loading && requests.length > 0 && Array.from({ length: 2 }).map((_, i) => (
            <RequestCardSkeleton key={`loading-more-${i}`} />
          ))}
        </div>
        
        {hasMore && !loading && <div ref={ref} className="h-10" />}
      </div>

       <footer className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
         <DockMenu items={menuItems} />
       </footer>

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
