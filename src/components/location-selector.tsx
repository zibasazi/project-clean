
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MapPin, Search, X, Loader2 } from 'lucide-react';
import { useFilters } from '@/contexts/FilterContext';
import type { Province } from '@/lib/constants';
import { getLocations } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function LocationSelector() {
  const { filters, setFilters } = useFilters();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = React.useState(false);
  const [tempLocation, setTempLocation] = React.useState(filters.location);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [provinces, setProvinces] = React.useState<Province[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Sync tempLocation if context changes from elsewhere
    setTempLocation(filters.location);
  }, [filters.location]);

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
    setFilters(prev => ({ ...prev, location: tempLocation }));
    setIsOpen(false);
  };

  const handleReset = () => {
    setTempLocation('کل ایران');
  };

  const flatSearchResults = React.useMemo(() => {
    const query = searchTerm.trim();
    if (!query) return [];
    
    const results: { city: string; province: string }[] = [];
    
    provinces.forEach(province => {
      const provinceMatch = province.name.includes(query);
      province.cities.forEach(city => {
        // Add city if it matches, OR if its parent province matches
        if (provinceMatch || city.name.includes(query)) {
          results.push({ city: city.name, province: province.name });
        }
      });
    });
    // Remove duplicate cities (if a city matched and its province also matched)
    const uniqueResults = Array.from(new Map(results.map(item => [item.city, item])).values());
    return uniqueResults;
  }, [searchTerm, provinces]);

  const hasSearchTerm = searchTerm.trim().length > 0;

  return (
    <>
      <Button
        variant="ghost"
        className="flex items-center gap-2 text-sm text-muted-foreground"
        onClick={() => setIsOpen(true)}
      >
        <MapPin className="h-4 w-4" />
        <span>{filters.location}</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg p-0 h-[90vh] flex flex-col" dir="rtl">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="text-center text-lg">انتخاب شهر</DialogTitle>
            <div className="flex items-center justify-between pt-4">
                <Button variant="link" className="text-destructive text-xs" onClick={handleReset}>حذف همه</Button>
                {tempLocation !== 'کل ایران' && (
                    <Badge variant="outline" className="flex items-center gap-2">
                        {tempLocation}
                        <button onClick={() => setTempLocation('کل ایران')} className="rounded-full hover:bg-muted p-0.5">
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
            </div>
          </DialogHeader>
          
          <div className="px-4">
            <div className="relative">
                <Input 
                    placeholder="جستجو در استان یا شهر..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="ps-10"
                />
                <Search className="absolute top-1/2 right-3 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <ScrollArea className="flex-1 my-2">
             {loading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="p-4 pt-2">
                  {hasSearchTerm ? (
                    <div className="flex flex-col gap-1">
                      {flatSearchResults.length > 0 ? (
                        flatSearchResults.map((result, index) => (
                          <div
                            key={`${result.province}-${result.city}-${index}`}
                            className={`text-sm p-3 rounded-md cursor-pointer text-right ${tempLocation === result.city ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted'}`}
                            onClick={() => setTempLocation(result.city)}
                          >
                            <span className="font-semibold">{result.city}</span>
                            <span className="text-xs text-muted-foreground ms-2">، {result.province}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground p-4">
                          هیچ موردی یافت نشد.
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div 
                          className={`flex items-center justify-between p-3 rounded-md cursor-pointer ${tempLocation === 'کل ایران' ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted'}`}
                          onClick={() => setTempLocation('کل ایران')}
                      >
                          <span>کل ایران</span>
                          {tempLocation === 'کل ایران' && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      <Accordion type="multiple" className="w-full">
                          {provinces.map((province) => (
                              <AccordionItem value={province.name} key={province.id}>
                                  <AccordionTrigger 
                                      className={`py-3 px-3 hover:no-underline rounded-md ${tempLocation === province.name ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted'}`}
                                      onClick={() => setTempLocation(province.name)}
                                  >
                                      {province.name}
                                  </AccordionTrigger>
                                  <AccordionContent>
                                      <div className="p-2 flex flex-col gap-1">
                                      {province.cities.map((city) => (
                                          <div 
                                              key={city.id} 
                                              className={`text-sm p-2 rounded-md cursor-pointer text-right ${tempLocation === city.name ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted'}`}
                                              onClick={() => setTempLocation(city.name)}
                                          >
                                              {city.name}
                                          </div>
                                      ))}
                                      </div>
                                  </AccordionContent>
                              </AccordionItem>
                          ))}
                      </Accordion>
                    </>
                  )}
                </div>
            )}
          </ScrollArea>

          <DialogFooter className="p-4 border-t gap-2 sm:justify-between flex-row">
            <Button variant="outline" className="w-full" onClick={() => setIsOpen(false)}>انصراف</Button>
            <Button className="w-full" onClick={handleConfirm}>تأیید</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
