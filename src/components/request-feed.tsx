
"use client";

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MockRequest } from '@/lib/mock-requests'; 
import { RequestMessageItem } from '@/components/request-message-item';
import { RequestForm, type RequestFormValues } from '@/components/request-form';
import { AuthModal } from '@/components/auth-modal';
import { CATEGORIES } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES } from '@/lib/iran-locations';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription as DialogDescriptionComponent,
  DialogTrigger, 
  DialogClose,
  DialogFooter
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, MapPin, ArrowLeft, LogIn, ListFilter, ListChecks, X, SlidersHorizontal, Plus, ChevronDown, UserCircle2, Home, Bookmark, Bell, Shield, LogOut } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ExpandableTabs } from '@/components/ui/expandable-tabs';
import { ContainerScroll, CardSticky } from '@/components/ui/cards-stack';
import { Skeleton } from '@/components/ui/skeleton';


interface RequestFeedProps {
  initialRequests: MockRequest[];
}

export function RequestFeed({ initialRequests }: RequestFeedProps) {
  const [user, loading, error] = useAuthState(auth);
  const [originalRequests, setOriginalRequests] = React.useState<MockRequest[]>(initialRequests); 
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedLocation, setSelectedLocation] = React.useState("همه ایران"); 
  const [isLocationModalOpen, setIsLocationModalOpen] = React.useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = React.useState('');
  const [currentSort, setCurrentSort] = React.useState("جدیدترین");
  const [activeCategoryFilter, setActiveCategoryFilter] = React.useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'all' | 'bookmarked'>('all');
  const [isNotificationModalOpen, setIsNotificationModalOpen] = React.useState(false);
  const [subscribedCategories, setSubscribedCategories] = React.useState<string[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  const mainRef = React.useRef<HTMLElement>(null);
  const [visibleCount, setVisibleCount] = React.useState(15);
  
  const navTabs = [
    { title: "آگهی‌ها", icon: Home },
    { title: "نشان‌ها", icon: Bookmark },
    { type: "separator" as const },
    { title: "ثبت", icon: Plus },
    { type: "separator" as const },
    { title: "نوتیف", icon: Bell },
  ];

  React.useEffect(() => {
    if (error) {
      toast({
        title: "خطای احراز هویت",
        description: "مشکلی در ارتباط با سرور پیش آمده است.",
        variant: "destructive"
      })
    }
  }, [error, toast])

  const handleTabChange = (index: number | null) => {
    switch (index) {
      case 0: setViewMode('all'); break;
      case 1: 
        if (!user) {
          setIsAuthModalOpen(true);
        } else {
          setViewMode('bookmarked'); 
        }
        break;
      case 3: 
        if (!user) {
          setIsAuthModalOpen(true);
        } else {
          setIsFormModalOpen(true); 
        }
        break;
      case 5: 
        if (!user) {
          setIsAuthModalOpen(true);
        } else {
          setIsNotificationModalOpen(true);
        }
        break;
      default: break;
    }
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setActiveCategoryFilter(null);
    setCurrentSort("جدیدترین");
    setSelectedLocation("همه ایران");
  };
  
  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleSignOut = () => {
    auth.signOut();
    toast({
      title: "با موفقیت خارج شدید."
    })
  };

  const handleToggleBookmark = (requestId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const toggle = (reqs: MockRequest[]) => 
      reqs.map(r => 
        r.id === requestId ? { ...r, isBookmarked: !r.isBookmarked } : r
      );
    
    setOriginalRequests(prev => toggle(prev));
  };

  const handleSubscriptionChange = (categoryValue: string, isChecked: boolean) => {
    setSubscribedCategories(prev => {
        if (isChecked) {
            return [...prev, categoryValue];
        } else {
            return prev.filter(val => val !== categoryValue);
        }
    });
  };

  const handleFormSubmit = (formData: RequestFormValues) => {
    const categoryObj = CATEGORIES.find(c => c.value === formData.category);
    const categoryLabel = categoryObj?.label || formData.category;
    
    let subCategoryLabel = "";
    if (formData.subCategory && categoryObj?.subCategories) {
      subCategoryLabel = categoryObj.subCategories.find(sc => sc.value === formData.subCategory)?.label || "";
    }
    const fullCategoryPath = subCategoryLabel ? `${categoryLabel} > ${subCategoryLabel}` : categoryLabel;

    let specificDetails = "";
    if (categoryObj) {
        const fieldsToShow = formData.subCategory 
            ? categoryObj.subCategories?.find(sc => sc.value === formData.subCategory)?.specificFields
            : categoryObj.specificFields;
        
        if (fieldsToShow) {
            specificDetails = fieldsToShow
                .map(field => {
                    const value = formData[field.name as keyof RequestFormValues];
                    return value ? `${field.label}: ${value}` : null;
                })
                .filter(Boolean)
                .join('\n');
        }
    }
     if (formData.budget && !(formData.mortgageAmount || formData.rentAmount)) {
       const budgetLine = `بودجه مدنظر: ${formData.budget}`;
       specificDetails = specificDetails ? `${specificDetails}\n${budgetLine}` : budgetLine;
    }

    const newRequestDescription = specificDetails ? `${formData.description}\n\nجزئیات تکمیلی:\n${specificDetails}` : formData.description;

    const newRequest: MockRequest = {
      id: Date.now().toString(),
      userName: user?.displayName || 'کاربر مهمان',
      avatarFallback: user?.displayName?.charAt(0) || 'ش',
      avatarImage: user?.photoURL || undefined,
      category: fullCategoryPath,
      description: newRequestDescription,
      timestamp: new Date().toISOString(),
      isOwnRequest: true,
      location: selectedLocation === 'همه ایران' ? 'تهران' : selectedLocation, 
      isBookmarked: false,
      jumps: formData.addJumps ? 10 : 0,
    };
    
    const updateStateWithNewRequest = (prevRequests: MockRequest[]) => {
        const decrementedOldRequests = prevRequests.map(req => ({
            ...req,
            jumps: req.jumps ? Math.max(0, req.jumps - 1) : 0,
        }));
        return [newRequest, ...decrementedOldRequests];
    };
    
    setOriginalRequests(updateStateWithNewRequest);

    if (subscribedCategories.includes(formData.category)) {
      toast({
        title: "📢 آگهی جدید در دسته مورد علاقه شما!",
        description: `یک نیاز جدید در دسته «${categoryLabel}» ثبت شد.`,
      });
    }

    setIsFormModalOpen(false); 
  };
  
  const filteredRequests = React.useMemo(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const lowerSelectedLocation = selectedLocation.toLowerCase();
    const lowerActiveCategoryFilter = activeCategoryFilter?.toLowerCase();

    const baseRequests = viewMode === 'bookmarked'
      ? originalRequests.filter(r => r.isBookmarked)
      : originalRequests;

    let tempRequests = baseRequests.filter(req => {
      const matchesSearchTerm = lowerSearchTerm === '' || 
                                req.description.toLowerCase().includes(lowerSearchTerm) ||
                                req.category.toLowerCase().includes(lowerSearchTerm);

      const matchesCategory = !lowerActiveCategoryFilter || 
                              req.category.toLowerCase().startsWith(lowerActiveCategoryFilter);
      
      const matchesLocation = lowerSelectedLocation === 'همه ایران' || (req.location && req.location.toLowerCase() === lowerSelectedLocation);

      return matchesSearchTerm && matchesCategory && matchesLocation;
    });

    tempRequests.sort((a, b) => {
        const aJumps = a.jumps ?? 0;
        const bJumps = b.jumps ?? 0;

        if (aJumps > 0 && bJumps <= 0) return -1;
        if (aJumps <= 0 && bJumps > 0) return 1;
        
        if (currentSort === "قدیمی‌ترین") {
            return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        }
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
    
    return tempRequests;

  }, [originalRequests, searchTerm, activeCategoryFilter, selectedLocation, viewMode, currentSort]);
  
  React.useEffect(() => {
    setVisibleCount(15);
    mainRef.current?.scrollTo(0, 0);
  }, [searchTerm, activeCategoryFilter, selectedLocation, viewMode, currentSort]);

  React.useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl || viewMode !== 'all') return;

    const handleScroll = () => {
        if (mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 500) {
            setVisibleCount(prevCount => {
                if (prevCount >= filteredRequests.length) {
                  return prevCount;
                }
                return prevCount + 10;
            });
        }
    };

    mainEl.addEventListener('scroll', handleScroll);
    return () => mainEl.removeEventListener('scroll', handleScroll);
  }, [filteredRequests, viewMode]);

  const activeFiltersCount = React.useMemo(() => {
    let count = 0;
    if (activeCategoryFilter) count++;
    return count;
  }, [activeCategoryFilter]);

  const handleLocationSelect = (cityName: string) => {
    setSelectedLocation(cityName);
    setIsLocationModalOpen(false);
    setLocationSearchTerm(''); 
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
                <RequestForm onActualFormSubmit={handleFormSubmit} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">مدیریت اعلان‌ها</DialogTitle>
            <DialogDescriptionComponent>
              دسته‌هایی را که می‌خواهید از ثبت آگهی جدید در آن‌ها مطلع شوید، انتخاب کنید.
            </DialogDescriptionComponent>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {CATEGORIES.map(category => (
                <div key={category.value} className="flex items-center space-x-2 rtl:space-x-reverse">
                    <Checkbox
                        id={`sub-${category.value}`}
                        checked={subscribedCategories.includes(category.value)}
                        onCheckedChange={(checked) => handleSubscriptionChange(category.value, !!checked)}
                    />
                    <Label htmlFor={`sub-${category.value}`} className="font-normal text-sm cursor-pointer">
                        {category.label}
                    </Label>
                </div>
            ))}
          </div>
          <DialogFooter>
              <DialogClose asChild>
                  <Button type="button" variant="secondary">بستن</Button>
              </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="flex flex-col h-full w-full max-w-5xl mx-auto bg-background dark:bg-card shadow-xl rounded-lg overflow-hidden sm:my-4 relative">
        <header className="p-3 border-b border-border bg-card dark:bg-muted/20 sticky top-0 z-20">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            
            {loading ? (
                <Skeleton className="h-10 w-10 rounded-full" />
            ) : user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                            <Avatar className="h-9 w-9 border">
                                <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                                <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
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
                        <DropdownMenuItem onSelect={() => router.push('/admin')}>
                            <Shield className="me-2 h-4 w-4" />
                            <span>پنل مدیریت</span>
                        </DropdownMenuItem>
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
                    <MapPin className="h-5 w-5 rtl:ml-2 ltr:mr-2" />
                    {selectedLocation}
                    <ChevronDown className="h-4 w-4 rtl:mr-1 ltr:ml-1 opacity-50" />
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
              <Search className="h-5 w-5 text-muted-foreground rtl:ml-2 ltr:mr-2" />
              <Input
                type="text"
                placeholder={`جستجو در ${activeCategoryFilter || 'همه‌ی نیازها'} در ${selectedLocation}...`}
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full h-9 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm p-0"
              />
              {searchTerm && (
                <Button variant="ghost" size="icon" onClick={handleClearSearch} className="h-7 w-7">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <Button variant="ghost" size="icon" onClick={handleRefresh}>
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
                  <ListFilter className="rtl:ml-1.5 ltr:mr-1.5 h-4 w-4" />
                  {currentSort}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => setCurrentSort("جدیدترین")}>جدیدترین</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setCurrentSort("قدیمی‌ترین")}>قدیمی‌ترین</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled>ارزان‌ترین (به زودی)</DropdownMenuItem>
                <DropdownMenuItem disabled>گران‌ترین (به زودی)</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {activeCategoryFilter && (
              <Button variant="outline" className="rounded-full border-primary/50 hover:bg-primary/5 text-primary text-xs sm:text-sm px-3 py-1 h-auto">
                <ListChecks className="rtl:ml-1.5 ltr:mr-1.5 h-4 w-4" />
                {activeCategoryFilter}
                <X onClick={() => setActiveCategoryFilter(null)} className="rtl:mr-1.5 ltr:ml-1.5 h-4 w-4 cursor-pointer hover:text-destructive" />
              </Button>
            )}
            
            {!activeCategoryFilter && (
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="rounded-full border-border hover:bg-muted/50 text-muted-foreground text-xs sm:text-sm px-3 py-1 h-auto">
                          <ListChecks className="rtl:ml-1.5 ltr:mr-1.5 h-4 w-4" />
                          انتخاب دسته
                      </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="max-h-80 overflow-y-auto">
                      {CATEGORIES.map(category => (
                          <DropdownMenuItem key={category.value} onSelect={() => setActiveCategoryFilter(category.label)}>
                              {category.label}
                          </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => setActiveCategoryFilter(null)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                          پاک کردن فیلتر دسته
                      </DropdownMenuItem>
                  </DropdownMenuContent>
              </DropdownMenu>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-full border-border hover:bg-muted/50 text-muted-foreground text-xs sm:text-sm px-3 py-1 h-auto">
                  <SlidersHorizontal className="rtl:ml-1.5 ltr:mr-1.5 h-4 w-4" />
                  {activeFiltersCount > 0 ? `${activeFiltersCount} فیلتر` : "فیلترها"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem disabled>فیلتر نمونه ۱ (غیرفعال)</DropdownMenuItem>
                <DropdownMenuItem disabled>فیلتر نمونه ۲ (غیرفعال)</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <main ref={mainRef} className={cn(
          "flex-1 min-h-0 overflow-y-auto p-4 pb-28",
          viewMode === 'bookmarked' && filteredRequests.length > 0 && "min-h-[200vh]"
        )}>
          {filteredRequests.length > 0 ? (
            viewMode === 'bookmarked' ? (
              <ContainerScroll>
                {filteredRequests.map((req, index) => (
                  <CardSticky key={req.id} index={index} className="w-full max-w-2xl mx-auto my-4">
                    <RequestMessageItem request={req} onToggleBookmark={handleToggleBookmark} />
                  </CardSticky>
                ))}
              </ContainerScroll>
            ) : (
             <>
                <div className="space-y-4">
                  {filteredRequests.slice(0, visibleCount).map((req) => (
                    <RequestMessageItem key={req.id} request={req} onToggleBookmark={handleToggleBookmark} />
                  ))}
                </div>
                {visibleCount < filteredRequests.length && (
                  <div className="flex justify-center items-center p-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                  </div>
                )}
              </>
            )
          ) : (
            <Card className="mt-10 text-center p-6 bg-card border-border/50 rounded-xl shadow-sm">
              <CardHeader>
                <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle className="text-xl font-semibold text-foreground">
                  {viewMode === 'bookmarked'
                    ? "هیچ درخواستی نشان نشده است"
                    : "نیازی مطابق با جستجو و فیلترهای شما یافت نشد"
                  }
                </CardTitle>
                <CardDescription className="text-muted-foreground mt-1">
                  {viewMode === 'bookmarked'
                    ? "می‌توانید با کلیک روی آیکون نشان در کنار هر درخواست، آن را به این لیست اضافه کنید."
                    : "عبارت جستجو یا فیلترهای خود را تغییر دهید یا جستجو را پاک کنید تا همه‌ی نیازها نمایش داده شوند."
                  }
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
