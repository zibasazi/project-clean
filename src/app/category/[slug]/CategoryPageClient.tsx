
'use client';

import * as React from 'react';
import { getRequests, createNotificationSubscription, getUserNotificationSubscriptions, getBookmarkStatus, getLocations } from '@/app/actions';
import type { Request as RequestData } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { Bell, Loader2, ArrowUpDown, ArrowLeft, PlusCircle, Check, Rocket, Home, MessageSquare, User, SlidersHorizontal, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import type { Category, FormFieldDefinition, Province } from '@/lib/constants';
import { useFilters } from '@/contexts/FilterContext';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddRequestDialog } from '@/components/add-request-dialog';
import { DockMenu, type DockMenuItem } from '@/components/ui/dock-menu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { BookmarkButton } from '@/components/bookmark-button';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { useMediaQuery } from 'usehooks-ts';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from '@/components/ui/sheet';

dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

function RequestCard({ request, isBookmarkedInitial }: { request: RequestData, isBookmarkedInitial: boolean }) {
  const formattedDate = dayjs(request.timestamp).fromNow();

  return (
    <div className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl rounded-tl-sm">
      <Card className="group overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-shadow hover:shadow-xl rounded-xl rounded-tl-sm hover:-translate-y-1 transition-transform duration-200 ease-in-out">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
          <Link href={`/profile/${request.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10">
            <Avatar>
              <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
              <AvatarFallback>{request.avatarFallback}</AvatarFallback>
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

interface CategoryPageClientProps {
    initialRequests: RequestData[];
    initialNextCursor: string | null;
    initialHasMore: boolean;
    category: Category;
    breadcrumbs: { name: string; slug: string }[];
}

export default function CategoryPageClient({ 
    initialRequests, 
    initialNextCursor, 
    initialHasMore, 
    category, 
    breadcrumbs 
}: CategoryPageClientProps) {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  
  const [requests, setRequests] = React.useState<RequestData[]>(initialRequests);
  const [loading, setLoading] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(initialHasMore);
  const [nextCursor, setNextCursor] = React.useState<string | null>(initialNextCursor);
  const [bookmarkStatus, setBookmarkStatus] = React.useState<Record<string, boolean>>({});
  const { ref, inView } = useInView({ threshold: 0.5 });
  
  const { filters, setFilters } = useFilters();
  const [allLocations, setAllLocations] = React.useState<Province[]>([]);
  
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  const [isNotifSubscribing, setIsNotifSubscribing] = React.useState(false);
  const [subscribedCategories, setSubscribedCategories] = React.useState<string[]>([]);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [isClient, setIsClient] = React.useState(false);
  const isInitialMount = React.useRef(true);


  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Set the category from the URL into the filter context when the page loads or category changes.
  React.useEffect(() => {
    setFilters(prev => ({ ...prev, category: category.slug, specificFilters: {}, neighborhood: null }));
    isInitialMount.current = true; // Reset initial mount state on category change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category.slug]);

  React.useEffect(() => {
    getLocations().then(setAllLocations).catch(err => {
      toast({ title: "خطا", description: "امکان بارگذاری موقعیت‌ها وجود ندارد.", variant: "destructive"})
    })
  }, [toast]);
  
  React.useEffect(() => {
    async function fetchSubscriptions() {
        if (userProfile) {
            try {
                const subs = await getUserNotificationSubscriptions(userProfile.uid);
                setSubscribedCategories(subs);
            } catch (error) {
               console.error("Failed to get user subscriptions:", error);
            }
        } else {
            setSubscribedCategories([]);
        }
    }
    fetchSubscriptions();
  }, [userProfile]);

  const fetchRequests = React.useCallback(async (cursor: string | null = null, refresh = false) => {
    if (loading && !refresh) return;
    setLoading(true);

    const params = {
      lastDocId: cursor,
      sort: filters.sort,
      location: filters.location.length > 0 ? filters.location : null,
      category: category.slug, // Always use the category from the page props
      neighborhood: filters.neighborhood,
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
        toast({ title: "خطا", description: err.message, variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [loading, filters.sort, filters.location, filters.neighborhood, filters.specificFilters, category.slug, userProfile, toast]);
  
  React.useEffect(() => {
    if (inView && !loading && hasMore) {
      fetchRequests(nextCursor);
    }
  }, [inView, loading, hasMore, nextCursor, fetchRequests]);

  // Refetch when filters change, but NOT on initial mount
  React.useEffect(() => {
    if (isInitialMount.current) {
        isInitialMount.current = false; // Initial data is handled by props
        // Restore initial props if filters are cleared
        setRequests(initialRequests);
        setNextCursor(initialNextCursor);
        setHasMore(initialHasMore);
        return;
    }
    fetchRequests(null, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.sort, filters.specificFilters, filters.location, filters.neighborhood]);

  React.useEffect(() => {
    const fetchStatusForExistingRequests = async () => {
      if (userProfile && requests.length > 0) {
        try {
          const requestIds = requests.map((r) => r.id);
          const statuses = await getBookmarkStatus(userProfile.uid, requestIds);
          setBookmarkStatus(statuses);
        } catch (error) {
          console.error("Failed to get bookmark statuses on page load:", error);
        }
      } else if (!userProfile) {
        setBookmarkStatus({});
      }
    };
    fetchStatusForExistingRequests();
  }, [userProfile, requests]);
  

  const handleFilterChange = (key: 'sort' | 'neighborhood', value: string | null) => {
    if (key === 'neighborhood') {
      setFilters(prev => ({ ...prev, neighborhood: value === 'all-neighborhoods' ? null : value }));
    } else if (value) { // Ensure value is not null for sort
      setFilters(prev => ({ ...prev, [key]: value as 'newest' | 'oldest' }));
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
  
  const clearSpecificFilters = () => {
    setFilters(prev => ({ ...prev, specificFilters: {} }));
  }

  const activeFilterCount = Object.values(filters.specificFilters || {}).filter(Boolean).length;
  
  const handleNotifClick = async () => {
    if (!userProfile) {
      openAuthModal();
      return;
    }
    setIsNotifSubscribing(true);
    try {
        await createNotificationSubscription({
            userId: userProfile.uid,
            filters: { ...filters, category: category.slug, location: filters.location, neighborhood: filters.neighborhood },
        });
        
        setSubscribedCategories(prev => [...new Set([...prev, category.slug])]);
        toast({
            title: "موفق",
            description: "اشتراک شما برای دریافت اعلان ثبت شد. به محض یافتن آگهی جدید، به شما اطلاع داده خواهد شد.",
        });

    } catch (err: any) {
        const isAlreadySubscribed = err.message?.includes("قبلاً برای این مجموعه فیلتر");
        toast({
            title: isAlreadySubscribed ? "توجه" : "خطا",
            description: err.message,
            variant: isAlreadySubscribed ? "default" : "destructive",
        });
    } finally {
        setIsNotifSubscribing(false);
    }
  };

  const handleAddRequestClick = () => {
    if (userProfile) {
      setIsAddRequestDialogOpen(true);
    } else {
      openAuthModal();
    }
  };

  const menuItems: DockMenuItem[] = [
    { label: 'خانه', icon: Home, href: '/' },
    { label: 'افزودن', icon: PlusCircle, onClick: handleAddRequestClick },
    { label: 'کسب‌وکارها', icon: Briefcase, href: '/businesses' },
    { label: 'چت', icon: MessageSquare, href: '/chat' },
    { label: 'پروفایل', icon: User, href: '/profile' },
  ];

  const isSubscribedToCurrentCategory = subscribedCategories.includes(category.slug);
  
  const breadcrumbItems = breadcrumbs.map(b => ({ name: b.name, href: `/category/${b.slug}` }));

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
        {category?.specificFields && category.specificFields.length > 0 && (
            <div className="space-y-4">
                <h4 className="font-semibold">فیلترهای اختصاصی</h4>
                <div className="grid grid-cols-2 gap-4">
                    {category.specificFields.map((field: FormFieldDefinition) => (
                        <div key={field.name}>
                            {field.type === 'select' ? (
                                <Select dir="rtl" onValueChange={(value) => handleSpecificFilterChange(field.name, value)} value={filters.specificFilters?.[field.name] || ''}>
                                    <SelectTrigger className="text-xs">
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
                                    className="text-xs"
                                    value={filters.specificFilters?.[field.name] || ''}
                                    onChange={(e) => handleSpecificFilterChange(field.name, e.target.value)}
                                />
                            )}
                        </div>
                    ))}
                </div>
                 {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" className="text-xs" onClick={clearSpecificFilters}>پاک کردن فیلترها ({activeFilterCount})</Button>
                )}
            </div>
        )}
        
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


  const renderFilterBar = () => {
    if (!isClient) {
        return (
            <div className="w-full">
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
        );
    }

    if (isDesktop) {
        return (
            <div className="flex items-center gap-2 overflow-x-auto py-2 flex-grow">
                {category?.specificFields?.map((field: FormFieldDefinition) => (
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
                    <Button variant="ghost" size="sm" className="text-xs rounded-full" onClick={clearSpecificFilters}>پاک کردن فیلترها ({activeFilterCount})</Button>
                )}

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
        <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetTrigger asChild>
                    <Button variant="outline" className="w-full gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    فیلترها
                    {activeFilterCount > 0 && <Badge>{activeFilterCount}</Badge>}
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
    );
  };

  return (
    <div dir="rtl">
      <div className="sticky top-16 z-30 w-full border-b bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto flex h-auto min-h-16 max-w-7xl items-center gap-2 px-4 flex-wrap py-2">
            {renderFilterBar()}
        </div>
      </div>

      <div className="container mx-auto max-w-3xl py-6 px-4 pb-24">
        <Breadcrumb items={breadcrumbItems} />
        <section aria-labelledby="requests-heading" className="flex justify-between items-center mb-6">
          <h1 id="requests-heading" className="text-2xl font-bold">نیازمندی‌های {category.name}</h1>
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
                <Button variant="link" className="mt-2" onClick={clearSpecificFilters}>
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

    
