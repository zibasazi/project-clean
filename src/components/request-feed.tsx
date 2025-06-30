
"use client";

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Request as RequestData } from '@/lib/mock-requests'; 
import { RequestMessageItem } from '@/components/request-message-item';
import { RequestForm } from '@/components/request-form';
import { AuthModal } from '@/components/auth-modal';
import { CATEGORIES, SubCategory, Category, FormFieldDefinition } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES } from '@/lib/iran-locations';
import { useAuth } from '@/hooks/useAuth';
import { auth, db } from '@/lib/firebase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogClose,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, MapPin, ArrowLeft, LogIn, ListFilter, ListChecks, X, SlidersHorizontal, Plus, ChevronDown, UserCircle2, Home, Bell, Shield, LogOut, User } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ExpandableTabs } from '@/components/ui/expandable-tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { getRequests } from '@/app/actions';

const RequestItemSkeleton = () => (
    <div className="w-full max-w-2xl shadow-lg rounded-xl overflow-hidden text-right border-border/30 bg-card p-4">
        <div className="flex flex-row items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
            <div className="flex-grow space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
        <div className="p-4 pt-4 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
        </div>
    </div>
);

interface RequestFeedProps {
    initialRequests: RequestData[];
    initialNextCursor: string | null;
    initialHasMore: boolean;
}

export function RequestFeed({ initialRequests, initialNextCursor, initialHasMore }: RequestFeedProps) {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  // Feed State
  const [requests, setRequests] = React.useState<RequestData[]>(initialRequests);
  const [loading, setLoading] = React.useState(false); // For subsequent loads only
  const [nextCursor, setNextCursor] = React.useState<string | null>(initialNextCursor);
  const [hasMore, setHasMore] = React.useState(initialHasMore);

  // Filter State
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedLocation, setSelectedLocation] = React.useState("همه ایران"); 
  const [currentSort, setCurrentSort] = React.useState("جدیدترین");
  const [activeCategoryFilter, setActiveCategoryFilter] = React.useState<string | null>(null);
  const [specificFilters, setSpecificFilters] = React.useState<Record<string, string>>({});
  
  // Modal State
  const [isLocationModalOpen, setIsLocationModalOpen] = React.useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = React.useState('');
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = React.useState(false);

  const mainRef = React.useRef<HTMLElement>(null);
  const isInitialRender = React.useRef(true);
  
  const navTabs = [
    { title: "آگهی‌ها", icon: Home },
    { type: "separator" as const },
    { title: "ثبت", icon: Plus },
    { type: "separator" as const },
    { title: "نوتیف", icon: Bell },
  ];

  const handleFetchRequests = React.useCallback(async (fetchMore = false) => {
    if (loading) return;
    setLoading(true);
    
    const cursor = fetchMore ? nextCursor : null;

    try {
        const { requests: newRequests, nextCursor: newNextCursor, hasMore: newHasMore } = await getRequests({
            lastDocId: cursor,
            category: activeCategoryFilter,
            location: selectedLocation,
            sort: currentSort === 'قدیمی‌ترین' ? 'oldest' : 'newest',
            specificFilters: specificFilters,
        });

        if (fetchMore) {
            setRequests(prev => [...prev, ...newRequests]);
        } else {
            setRequests(newRequests);
            mainRef.current?.scrollTo(0, 0);
        }
        setNextCursor(newNextCursor);
        setHasMore(newHasMore);

    } catch (error) {
        console.error("Error fetching requests:", error);
        toast({ title: "خطا", description: "مشکلی در دریافت اطلاعات پیش آمد.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [nextCursor, activeCategoryFilter, selectedLocation, currentSort, specificFilters, toast, loading]);
  
  const currentSpecificFields = React.useMemo(() => {
    if (!activeCategoryFilter) return [];

    const findFields = (): FormFieldDefinition[] => {
        const parts = activeCategoryFilter.split(' > ');
        const mainCatLabel = parts[0];
        const subCatLabel = parts[1];

        const category = CATEGORIES.find(c => c.label === mainCatLabel);
        if (!category) return [];

        if (subCatLabel) {
            const subCategory = category.subCategories?.find(sc => sc.label === subCatLabel);
            return subCategory?.specificFields || [];
        }
        
        // Return no fields if only a main category with subcategories is selected
        if (category.subCategories && category.subCategories.length > 0) {
            return [];
        }

        // Return fields if a main category with no subcategories is selected
        return category.specificFields || [];
    };
    return findFields();
  }, [activeCategoryFilter]);
  
  React.useEffect(() => {
      setSpecificFilters({});
  }, [activeCategoryFilter]);

  // Effect for re-fetching on filter changes (with debounce)
  React.useEffect(() => {
    if (isInitialRender.current) {
        isInitialRender.current = false;
        return;
    }
    const handler = setTimeout(() => {
        handleFetchRequests(false);
    }, 500);

    return () => {
        clearTimeout(handler);
    };
  }, [activeCategoryFilter, selectedLocation, currentSort, specificFilters, handleFetchRequests]);
  
  // Effect for infinite scroll
  React.useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;
    const handleScroll = () => {
      if (mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 300 && hasMore && !loading) {
        handleFetchRequests(true);
      }
    };
    mainEl.addEventListener('scroll', handleScroll);
    return () => mainEl.removeEventListener('scroll', handleScroll);
  }, [loading, hasMore, handleFetchRequests]);

  const handleTabChange = (index: number | null) => {
    switch (index) {
      case 0: break;
      case 2: 
        if (!user) setIsAuthModalOpen(true);
        else setIsFormModalOpen(true); 
        break;
      case 4: 
        if (!user) setIsAuthModalOpen(true);
        else setIsNotificationModalOpen(true);
        break;
      default: break;
    }
  };
  
  const handleSignOut = () => {
    auth.signOut();
    toast({
      title: "با موفقیت خارج شدید."
    })
  };
  
  // Client-side search filtering on the paginated results
  const filteredRequests = React.useMemo(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    if (!lowerSearchTerm) return requests;
    return requests.filter(req => 
      req.description.toLowerCase().includes(lowerSearchTerm) ||
      req.category.toLowerCase().includes(lowerSearchTerm)
    );
  }, [requests, searchTerm]);

  const handleLocationSelect = (cityName: string) => {
    setSelectedLocation(cityName);
    setIsLocationModalOpen(false);
    setLocationSearchTerm(''); 
  };
  
  const handleSpecificFilterChange = (name: string, value: string) => {
      setSpecificFilters(prev => {
          const newFilters = { ...prev };
          if (!value || value === 'all') {
              delete newFilters[name];
          } else {
              newFilters[name] = value;
          }
          return newFilters;
      });
  };

  const filteredLocations = React.useMemo(() => {
    if (!locationSearchTerm.trim()) {
      return IRAN_PROVINCES_CITIES;
    }
    const lowerSearchTerm = locationSearchTerm.toLowerCase();
    return IRAN_PROVINCES_CITIES
      .map(province => ({
        ...province,
        cities: province.cities.filter(city => city.name.toLowerCase().includes(lowerSearchTerm)),
      }))
      .filter(province => province.name.toLowerCase().includes(lowerSearchTerm) || province.cities.length > 0);
  }, [locationSearchTerm]);

  const isAdmin = userProfile?.role === 'admin' || userProfile?.role === 'super-admin';

  return (
    <>
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />

      <Dialog open={isFormModalOpen} onOpenChange={setIsFormModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-2 shrink-0">
            <DialogTitle className="text-center text-2xl font-headline text-primary">ثبت درخواست جدید</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="p-6 pt-2">
                <RequestForm 
                  onFormSubmitSuccess={() => {
                    setIsFormModalOpen(false);
                    handleFetchRequests(false); // Re-fetch on new submission
                  }}
                />
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">مدیریت اعلان‌ها</DialogTitle>
            <DialogDescription>
              این قابلیت به زودی اضافه خواهد شد.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
              <DialogClose asChild>
                  <Button type="button">متوجه شدم</Button>
              </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="flex flex-col h-full w-full max-w-5xl mx-auto bg-background dark:bg-card shadow-xl rounded-lg overflow-hidden sm:my-4 relative">
        <header className="p-3 border-b border-border bg-card dark:bg-muted/20 sticky top-0 z-20">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            
            {authLoading ? (
                <Skeleton className="h-10 w-10 rounded-full" />
            ) : user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                            <Avatar className="h-9 w-9 border">
                                <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} data-ai-hint="person avatar" />
                                <AvatarFallback>{user.displayName?.charAt(0) || <User className="h-5 w-5" />}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56 mt-2">
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{user.displayName}</p>
                                <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => router.push('/profile')}>
                            <UserCircle2 className="me-2 h-4 w-4" />
                            <span>پروفایل من</span>
                        </DropdownMenuItem>
                        {isAdmin && (
                            <DropdownMenuItem onSelect={() => router.push('/admin/dashboard')}>
                                <Shield className="me-2 h-4 w-4" />
                                <span>پنل مدیریت</span>
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={handleSignOut}>
                            <LogOut className="me-2 h-4 w-4" />
                            <span>خروج</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <Button variant="outline" size="icon" onClick={() => setIsAuthModalOpen(true)}>
                    <LogIn className="h-5 w-5" />
                    <span className="sr-only">ورود یا ثبت‌نام</span>
                </Button>
            )}

            <div className="flex-1 flex items-center border border-input rounded-md px-2 bg-background dark:bg-muted/30 focus-within:ring-1 focus-within:ring-ring">
              <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" className="h-auto p-1 text-sm text-primary whitespace-nowrap hover:bg-transparent">
                    <MapPin className="h-5 w-5 ms-2" />
                    {selectedLocation}
                    <ChevronDown className="h-4 w-4 ms-1 opacity-50" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md p-0 max-h-[80vh] flex flex-col">
                  <DialogHeader className="p-4 border-b shrink-0">
                    <DialogTitle className="text-center text-xl">انتخاب شهر</DialogTitle>
                  </DialogHeader>
                   <div className="p-4 border-b shrink-0 space-y-4">
                    <Button 
                      className="w-full" 
                      onClick={() => handleLocationSelect('همه ایران')}
                      variant={selectedLocation === 'همه ایران' ? 'default' : 'outline'}
                    >
                      همه ایران
                    </Button>
                    <Input 
                      type="text"
                      placeholder="جستجوی استان یا شهر..."
                      value={locationSearchTerm}
                      onChange={(e) => setLocationSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto">
                    <div className="px-4 pb-4 pt-2">
                      {filteredLocations.length === 0 && (
                        <p className="text-center text-muted-foreground py-4">موردی یافت نشد.</p>
                      )}
                      <Accordion type="multiple" className="w-full">
                        {filteredLocations.map((province) => (
                          <AccordionItem value={province.name} key={province.name}>
                            <AccordionTrigger className="py-3 hover:no-underline">
                              {province.name}
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="space-y-1 pt-2">
                                {province.cities.map((city) => (
                                  <li key={city.name}>
                                    <Button
                                      variant="ghost"
                                      className="w-full justify-start h-auto py-2 px-2 text-sm font-normal"
                                      onClick={() => handleLocationSelect(city.name)}
                                    >
                                      {city.name}
                                    </Button>
                                  </li>
                                ))}
                                {province.cities.length === 0 && locationSearchTerm && (
                                    <li className="text-sm text-muted-foreground px-2 py-2">
                                      شهری مطابق با جستجوی شما در این استان یافت نشد.
                                    </li>
                                )}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  </div>
                  <DialogFooter className="p-4 border-t shrink-0">
                      <DialogClose asChild>
                          <Button type="button" variant="outline">انصراف</Button>
                      </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <div className="h-4 w-px bg-border mx-2"></div>
              <Search className="h-5 w-5 text-muted-foreground ms-2" />
              <Input
                type="text"
                placeholder={`جستجو در ${activeCategoryFilter || 'همه‌ی نیازها'} در ${selectedLocation}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm p-0"
              />
              {searchTerm && (
                <Button variant="ghost" size="icon" onClick={() => setSearchTerm('')} className="h-7 w-7">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <Button variant="ghost" size="icon" onClick={() => { setSearchTerm(''); setActiveCategoryFilter(null); setCurrentSort("جدیدترین"); setSelectedLocation("همه ایران"); }}>
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">بازنشانی جستجو</span>
            </Button>
          </div>
        </header>

        <div className="p-3 border-b border-border bg-card dark:bg-muted/10 sticky top-[69px] z-10">
          <div className="flex items-center space-x-2 rtl:space-x-reverse overflow-x-auto pb-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-full border-primary/50 hover:bg-primary/5 text-primary text-xs sm:text-sm px-3 py-1 h-auto">
                  <ListFilter className="ms-1.5 h-4 w-4" />
                  {currentSort}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => setCurrentSort("جدیدترین")}>جدیدترین</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setCurrentSort("قدیمی‌ترین")}>قدیمی‌ترین</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {activeCategoryFilter ? (
              <div className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/50 bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">
                <ListChecks className="h-4 w-4" />
                <span>{activeCategoryFilter}</span>
                <button
                  aria-label="پاک کردن فیلتر"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveCategoryFilter(null);
                  }}
                  className="-me-1 inline-flex items-center justify-center rounded-full p-0.5 transition-colors hover:bg-destructive/20 hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="rounded-full border-border hover:bg-muted/50 text-muted-foreground text-xs sm:text-sm px-3 py-1 h-auto">
                            <ListChecks className="ms-1.5 h-4 w-4" />
                            انتخاب دسته
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="max-h-96 overflow-y-auto">
                        <DropdownMenuLabel>انتخاب دسته‌بندی</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {CATEGORIES.map((category) =>
                            category.subCategories && category.subCategories.length > 0 ? (
                            <DropdownMenuSub key={category.value}>
                                <DropdownMenuSubTrigger>
                                <span>{category.label}</span>
                                </DropdownMenuSubTrigger>
                                <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem onSelect={() => setActiveCategoryFilter(category.label)}>
                                    همه موارد {category.label}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    {category.subCategories.map((subCat) => (
                                    <DropdownMenuItem
                                        key={subCat.value}
                                        onSelect={() => setActiveCategoryFilter(`${category.label} > ${subCat.label}`)}
                                    >
                                        {subCat.label}
                                    </DropdownMenuItem>
                                    ))}
                                </DropdownMenuSubContent>
                                </DropdownMenuPortal>
                            </DropdownMenuSub>
                            ) : (
                            <DropdownMenuItem key={category.value} onSelect={() => setActiveCategoryFilter(category.label)}>
                                {category.label}
                            </DropdownMenuItem>
                            )
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setActiveCategoryFilter(null)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                            پاک کردن فیلتر
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-full border-border hover:bg-muted/50 text-muted-foreground text-xs sm:text-sm px-3 py-1 h-auto">
                  <SlidersHorizontal className="ms-1.5 h-4 w-4" />
                  {activeCategoryFilter ? `1 فیلتر` : "فیلترها"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem disabled>فیلترهای بیشتر به زودی...</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {currentSpecificFields.length > 0 && (
          <div className="p-4 border-b border-border bg-muted/30">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {currentSpecificFields.map(field => (
                <div key={field.name}>
                  <Label htmlFor={`filter-${field.name}`} className="text-xs mb-1 block">{field.label}</Label>
                  {field.type === 'select' && field.options ? (
                    <Select
                      value={specificFilters[field.name] || ''}
                      onValueChange={value => handleSpecificFilterChange(field.name, value)}
                    >
                      <SelectTrigger id={`filter-${field.name}`} className="h-9 text-xs">
                        <SelectValue placeholder={field.placeholder || 'انتخاب کنید...'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">همه موارد</SelectItem>
                        {field.options.map(option => (
                          <SelectItem key={option.value} value={option.value} className="text-xs">
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={`filter-${field.name}`}
                      type={field.type}
                      placeholder={field.placeholder || ''}
                      value={specificFilters[field.name] || ''}
                      onChange={e => handleSpecificFilterChange(field.name, e.target.value)}
                      className="h-9 text-xs"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <main ref={mainRef} className="flex-1 min-h-0 overflow-y-auto p-4 pb-28">
            {requests.length === 0 && !loading ? (
                <Card className="mt-10 text-center p-6 bg-card border-border/50 rounded-xl shadow-sm">
                  <CardHeader>
                    <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <CardTitle className="text-xl font-semibold text-foreground">
                      نیازی یافت نشد
                    </CardTitle>
                    <CardDescription className="text-muted-foreground mt-1">
                      عبارت جستجو یا فیلترهای خود را تغییر دهید یا یک آگهی جدید ثبت کنید.
                    </CardDescription>
                  </CardHeader>
                </Card>
            ) : filteredRequests.length > 0 ? (
             <>
                <div className="space-y-4">
                  {filteredRequests.map((req) => (
                    <RequestMessageItem key={req.id} request={req} />
                  ))}
                </div>
                {loading && (
                  <div className="flex justify-center items-center p-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                  </div>
                )}
              </>
          ) : (
             <Card className="mt-10 text-center p-6 bg-card border-border/50 rounded-xl shadow-sm">
              <CardHeader>
                <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle className="text-xl font-semibold text-foreground">
                  نیازی یافت نشد
                </CardTitle>
                <CardDescription className="text-muted-foreground mt-1">
                  عبارت جستجو یا فیلترهای خود را تغییر دهید یا یک آگهی جدید ثبت کنید.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </main>
        
        <footer className="fixed bottom-4 inset-x-0 z-30 flex justify-center items-end gap-2">
            <ExpandableTabs tabs={navTabs} onChange={handleTabChange} />
        </footer>
      </div>
    </>
  );
}
