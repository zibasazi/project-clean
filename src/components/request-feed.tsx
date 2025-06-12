
"use client";

import * as React from 'react';
import { MOCK_REQUESTS, type MockRequest } from '@/lib/mock-requests';
import { RequestMessageItem } from '@/components/request-message-item';
import { RequestForm, type RequestFormValues } from '@/components/request-form';
import { CATEGORIES } from '@/lib/constants';
import { IRAN_PROVINCES_CITIES, type Province as LocationProvince, type City as LocationCity } from '@/lib/iran-locations';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, MapPin, ArrowLeft, RefreshCw, ListFilter, ListChecks, X, SlidersHorizontal, SendHorizontal, ChevronDown, UserCircle2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

export function RequestFeed() {
  const [requests, setRequests] = React.useState<MockRequest[]>(MOCK_REQUESTS);
  const [searchTerm, setSearchTerm] = React.useState('');
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const [selectedLocation, setSelectedLocation] = React.useState("مشهد"); // Default location
  const [isLocationModalOpen, setIsLocationModalOpen] = React.useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = React.useState('');
  const [currentSort, setCurrentSort] = React.useState("جدیدترین");
  const [activeCategoryFilter, setActiveCategoryFilter] = React.useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false);
  
  // const getDisplayTimestamp = (timestamp: string): string => {
  //   try {
  //     const date = new Date(timestamp);
  //     // To avoid hydration mismatch, this kind of formatting should happen client-side within useEffect or similar
  //     // For now, let's keep it simple, but be aware of potential hydration issues if server/client timezones differ.
  //     // A better approach is to pass the ISO string to RequestMessageItem and format it there using useEffect.
  //     return date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
  //   } catch (error) {
  //     console.error("Error formatting date:", error);
  //     return "زمان نامشخص"; // Fallback for invalid dates
  //   }
  // };

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        // Scroll to bottom when a new request is added and it's likely the user's own
        const lastRequestIsOwn = requests.length > 0 && requests[requests.length - 1].isOwnRequest;
        if (lastRequestIsOwn) {
           viewport.scrollTop = viewport.scrollHeight;
        }
      }
    }
  }, [requests]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setActiveCategoryFilter(null);
    setCurrentSort("جدیدترین");
    // setSelectedLocation("مشهد"); // Optionally reset location
  };
  
  const handleClearSearch = () => {
    setSearchTerm('');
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


    const newRequest: MockRequest = {
      id: Date.now().toString(),
      userName: 'شما', 
      avatarFallback: 'ش',
      category: fullCategoryPath,
      description: specificDetails ? `${formData.description}\n\nجزئیات تکمیلی:\n${specificDetails}` : formData.description,
      timestamp: new Date().toISOString(), // Use ISO string for consistent sorting
      isOwnRequest: true,
      // location: selectedLocation, // Add location if you want to store it with the request
    };

    setRequests(prevRequests => [...prevRequests, newRequest]);
    setIsFormModalOpen(false); 
  };
  
  const processedRequests = React.useMemo(() => {
    let tempRequests = [...requests];

    if (currentSort === "جدیدترین") {
      tempRequests.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } else if (currentSort === "قدیمی‌ترین") {
      tempRequests.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }
    // Add logic for other sort options if implemented

    return tempRequests;
  }, [requests, currentSort]);

  const filteredRequests = React.useMemo(() => {
    return processedRequests.filter(req => 
      (req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.userName.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (activeCategoryFilter ? req.category.toLowerCase().includes(activeCategoryFilter.toLowerCase().split(' ')[0]) : true)
      // Add location filter logic here if requests have a location field and you want to filter by selectedLocation
    );
  }, [processedRequests, searchTerm, activeCategoryFilter]);

  const activeFiltersCount = React.useMemo(() => {
    let count = 0;
    if (activeCategoryFilter) count++;
    // Add other active filters to count if any
    return count;
  }, [activeCategoryFilter]);

  const handleLocationSelect = (cityName: string) => {
    setSelectedLocation(cityName);
    setIsLocationModalOpen(false);
    setLocationSearchTerm(''); // Reset search term after selection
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
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto bg-background dark:bg-card shadow-xl rounded-lg overflow-hidden my-0 sm:my-4">
      <header className="p-3 border-b border-border bg-card dark:bg-muted/20 sticky top-0 z-20">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Button variant="ghost" size="icon" className="relative" onClick={handleRefresh}>
            <RefreshCw className="h-5 w-5" />
            <Badge variant="destructive" className="absolute -top-1 -right-2 rtl:-left-2 rtl:right-auto text-xs px-1 py-0 leading-none">آزمایشی</Badge>
          </Button>
          
          <div className="flex-1 flex items-center border border-input rounded-md px-2 bg-background dark:bg-muted/30 focus-within:ring-1 focus-within:ring-ring">
            <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" className="h-auto p-1 text-sm text-muted-foreground whitespace-nowrap hover:bg-transparent">
                  <MapPin className="h-5 w-5 rtl:ml-2 ltr:mr-2" />
                  {selectedLocation}
                  <ChevronDown className="h-4 w-4 rtl:mr-1 ltr:ml-1 opacity-50" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md p-0 max-h-[80vh] flex flex-col">
                <DialogHeader className="p-4 border-b">
                  <DialogTitle className="text-center text-xl">انتخاب شهر</DialogTitle>
                </DialogHeader>
                <div className="p-4">
                  <Input 
                    type="text"
                    placeholder="جستجوی استان یا شهر..."
                    value={locationSearchTerm}
                    onChange={(e) => setLocationSearchTerm(e.target.value)}
                    className="mb-4"
                  />
                </div>
                <ScrollArea className="flex-1 min-h-0 px-4 pb-4"> {/* Added min-h-0 here */}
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
                </ScrollArea>
                 <div className="p-4 border-t flex justify-end">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">انصراف</Button>
                    </DialogClose>
                </div>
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

          <Button variant="ghost" size="icon" onClick={handleClearSearch}> {/* Changed this to clear search for now */}
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="p-3 border-b border-border bg-card dark:bg-muted/10 sticky top-[69px] z-10"> {/* Adjust top value based on actual header height */}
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
                     <DropdownMenuItem onSelect={() => setActiveCategoryFilter(null)} className="text-destructive">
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

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {filteredRequests.length > 0 ? (
            filteredRequests.map((req) => (
              <RequestMessageItem key={req.id} request={req} />
            ))
          ) : (
             <Card className="mt-10 text-center p-6 bg-card border-border/50 rounded-xl shadow-sm">
                <CardHeader>
                  <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <CardTitle className="text-xl font-semibold text-foreground">نیازی مطابق با جستجو و فیلترهای شما یافت نشد</CardTitle>
                  <CardDescription className="text-muted-foreground mt-1">
                    عبارت جستجو یا فیلترهای خود را تغییر دهید یا جستجو را پاک کنید تا همه‌ی نیازها نمایش داده شوند.
                  </CardDescription>
                </CardHeader>
              </Card>
          )}
        </div>
      </ScrollArea>
      
      <Dialog open={isFormModalOpen} onOpenChange={setIsFormModalOpen}>
        <footer className="p-4 border-t border-border bg-card dark:bg-muted/20 sticky bottom-0 z-10">
          <DialogTrigger asChild>
            <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg h-10 text-sm font-semibold">
              <SendHorizontal className="rtl:ml-2 ltr:mr-2 h-5 w-5" />
              ثبت درخواست جدید
            </Button>
          </DialogTrigger>
        </footer>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-center text-2xl font-headline text-primary">ثبت درخواست جدید</DialogTitle>
          </DialogHeader>
          <div className="p-6 pt-2">
            <RequestForm onActualFormSubmit={handleFormSubmit} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
