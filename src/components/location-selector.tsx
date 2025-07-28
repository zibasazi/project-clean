
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger
} from '@/components/ui/sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AccordionHeader,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MapPin, Search, X, Loader2, Check } from 'lucide-react';
import { useFilters } from '@/contexts/FilterContext';
import type { Province } from '@/lib/constants';
import { getLocations } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

export function LocationSelector() {
  const { filters, setFilters } = useFilters();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = React.useState(false);
  const [tempLocations, setTempLocations] = React.useState<string[]>(filters.location);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [provinces, setProvinces] = React.useState<Province[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setTempLocations(filters.location);
  }, [filters.location, isOpen]);

  React.useEffect(() => {
    if (isOpen) {
      const fetchLocations = async () => {
        setLoading(true);
        try {
          const fetchedProvinces = await getLocations();
          setProvinces(fetchedProvinces);
        } catch (error: any) {
          const description = error.code === 'unavailable'
              ? "اتصال به سرور برای دریافت موقعیت‌ها برقرار نشد."
              : "مشکلی در بارگذاری موقعیت‌ها پیش آمد.";
          toast({ title: "خطا", description, variant: "destructive" });
        } finally {
          setLoading(false);
        }
      };
      fetchLocations();
    }
  }, [isOpen, toast]);


  const handleConfirm = () => {
    setFilters(prev => ({ ...prev, location: tempLocations, neighborhood: null }));
    setIsOpen(false);
  };

  const handleToggleCity = (cityName: string) => {
    setTempLocations(prev => 
      prev.includes(cityName) 
        ? prev.filter(c => c !== cityName)
        : [...prev, cityName]
    );
  };
  
  const handleRemoveCity = (cityName: string) => {
    setTempLocations(prev => prev.filter(c => c !== cityName));
  }

  const handleReset = () => {
    setTempLocations([]);
  };

  const flatSearchResults = React.useMemo(() => {
    const query = searchTerm.trim();
    if (!query) return [];
    
    const results: { city: string; province: string }[] = [];
    
    provinces.forEach(province => {
      const provinceMatch = province.name.includes(query);
      province.cities.forEach(city => {
        if (provinceMatch || city.name.includes(query)) {
          results.push({ city: city.name, province: province.name });
        }
      });
    });
    const uniqueResults = Array.from(new Map(results.map(item => [item.city, item])).values());
    return uniqueResults;
  }, [searchTerm, provinces]);

  const hasSearchTerm = searchTerm.trim().length > 0;

  const getButtonText = () => {
    if (filters.location.length === 0) return 'کل ایران';
    if (filters.location.length === 1) return filters.location[0];
    return `${filters.location[0]} و ${filters.location.length - 1} شهر دیگر`;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
            <Button
                variant="ghost"
                className="h-10 w-10 p-0 text-muted-foreground sm:w-auto sm:px-3 sm:gap-2"
                aria-label="انتخاب شهر"
            >
                <MapPin className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline max-w-[150px] truncate">{getButtonText()}</span>
            </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="p-0 h-[90vh] flex flex-col rounded-t-2xl" dir="rtl">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-center text-lg">انتخاب شهر</SheetTitle>
          </SheetHeader>
          
          <div className="px-4 flex flex-col gap-2 pt-4">
            <div className="relative">
                <Input 
                    placeholder="جستجو در استان یا شهر..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="ps-10"
                />
                <Search className="absolute top-1/2 right-3 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            {tempLocations.length > 0 && (
                <div className="flex flex-wrap gap-1 items-center">
                    {tempLocations.map(city => (
                        <Badge key={city} variant="secondary" className="flex items-center gap-1">
                            {city}
                            <button onClick={() => handleRemoveCity(city)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                     <Button variant="link" size="sm" className="text-destructive text-xs" onClick={handleReset}>پاک کردن همه</Button>
                </div>
            )}
          </div>

          <ScrollArea className="flex-1 my-2">
             {loading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="p-4 pt-0">
                  {hasSearchTerm ? (
                    <div className="flex flex-col gap-1">
                      {flatSearchResults.length > 0 ? (
                        flatSearchResults.map((result, index) => (
                          <div
                            key={`${result.province}-${result.city}-${index}`}
                            className={cn('flex items-center justify-between text-sm p-3 rounded-md cursor-pointer text-right', tempLocations.includes(result.city) ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted')}
                            onClick={() => handleToggleCity(result.city)}
                          >
                            <div>
                                <span className="font-semibold">{result.city}</span>
                                <span className="text-xs text-muted-foreground ms-2">، {result.province}</span>
                            </div>
                            {tempLocations.includes(result.city) && <Check className="w-4 h-4 text-primary" />}
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground p-4">
                          هیچ موردی یافت نشد.
                        </div>
                      )}
                    </div>
                  ) : (
                    <Accordion type="multiple" className="w-full">
                        {provinces.map((province) => (
                            <AccordionItem value={province.name} key={province.id}>
                                <AccordionHeader className="flex">
                                    <AccordionTrigger 
                                        className="py-3 px-3 hover:no-underline rounded-md hover:bg-muted"
                                    >
                                        {province.name}
                                    </AccordionTrigger>
                                </AccordionHeader>
                                <AccordionContent>
                                    <div className="p-2 flex flex-col gap-1">
                                    {province.cities.map((city) => (
                                        <div 
                                            key={city.id} 
                                            className={cn('flex items-center justify-between text-sm p-2 rounded-md cursor-pointer text-right', tempLocations.includes(city.name) ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted')}
                                            onClick={() => handleToggleCity(city.name)}
                                        >
                                            {city.name}
                                            {tempLocations.includes(city.name) && <Check className="w-4 h-4 text-primary" />}
                                        </div>
                                    ))}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                  )}
                </div>
            )}
          </ScrollArea>
           <Separator />
          <SheetFooter className="p-4 gap-2 sm:justify-between flex-row bg-background">
            <Button variant="outline" className="w-full" onClick={() => setIsOpen(false)}>انصراف</Button>
            <Button className="w-full" onClick={handleConfirm}>تأیید</Button>
          </SheetFooter>
        </SheetContent>
    </Sheet>
  );
}
