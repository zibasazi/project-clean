'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronDown } from 'lucide-react';
import { useFilters } from '@/contexts/FilterContext';
import { useToast } from '@/hooks/use-toast';
import { CitySelectorPopup } from './ui/city-selector-popup';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { City, decodeLocationParams, encodeLocationParams } from '@/lib/location-system';
import { useRouter, useSearchParams } from 'next/navigation';
import { citiesToUrlParam } from '@/lib/url-params';
import { cookieManager } from '@/lib/cookie-manager';
import { Suspense } from 'react';

function LocationSelectorContent({ children }: { children: React.ReactNode }) {
  const { filters, setFilters } = useFilters();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedCities, setSelectedCities] = React.useState<City[]>([]);

  // Initialize selected cities from cookies and filters
  React.useEffect(() => {
    // First try to get from cookies
    const prefs = cookieManager.getPreferences();
    if (prefs.location.selectedCities.length > 0) {
      setSelectedCities(prefs.location.selectedCities);
    } else if (filters.location && filters.location.length > 0) {
      // Fallback to filters (legacy support)
      const cities = filters.location.map(cityName => ({
        id: cityName.toLowerCase().replace(/\s+/g, '-'),
        name: cityName,
        nameEn: cityName
      }));
      setSelectedCities(cities);
    } else {
      setSelectedCities([]);
    }
  }, [filters.location]);

  const handleSelectionChange = (cities: City[]) => {
    setSelectedCities(cities);
    
    // Save to cookies first
    cookieManager.updateLocation(cities);
    
    setFilters(prev => ({ 
      ...prev, 
      location: cities.map(city => city.name),
      neighborhood: null 
    }));
    
    // Update URL parameters
    const newSearchParams = new URLSearchParams(searchParams.toString());
    const citiesParam = citiesToUrlParam(cities);
    
    if (citiesParam) {
      newSearchParams.set('cities', citiesParam);
    } else {
      newSearchParams.delete('cities');
    }
    
    // Remove neighborhood when location changes
    newSearchParams.delete('neighborhood');
    
    router.push(`/?${newSearchParams.toString()}`);
    
    toast({
      title: "انتخاب مکان",
      description: `${cities.length} شهر انتخاب شد و ذخیره شد`,
    });
  };

  const getLocationDisplayText = () => {
    if (selectedCities.length === 0) return 'انتخاب مکان';
    if (selectedCities.length === 1) return selectedCities[0].name;
    return `${selectedCities.length} شهر انتخاب شده`;
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className={cn(
          "h-9 px-3 gap-2 text-sm font-normal",
          selectedCities.length > 0 && "bg-primary/10 text-primary"
        )}
      >
        <MapPin className="h-4 w-4" />
        <span className="truncate max-w-[120px]">
          {getLocationDisplayText()}
        </span>
        {selectedCities.length > 0 && (
          <Badge variant="secondary" className="h-5 px-1.5 text-xs">
            {selectedCities.length}
          </Badge>
        )}
        <ChevronDown className="h-3 w-3 opacity-50" />
      </Button>

      <CitySelectorPopup
        open={isOpen}
        onOpenChange={setIsOpen}
        selectedCities={selectedCities}
        onSelectionChange={handleSelectionChange}
        title="انتخاب شهر"
        description="شهرهای مورد نظر خود را انتخاب کنید"
      />
    </>
  );
}

export function LocationSelector({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LocationSelectorContent>{children}</LocationSelectorContent>
    </Suspense>
  );
}