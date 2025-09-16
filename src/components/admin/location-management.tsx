'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  MapPin, 
  Building, 
  Globe,
  Save,
  X
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getLocationManager, Country, Province, City } from '@/lib/location-manager';
import { countries } from '@/lib/location-system';

interface LocationManagementProps {
  className?: string;
}

export function LocationManagement({ className }: LocationManagementProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [editingItem, setEditingItem] = React.useState<{
    type: 'country' | 'province' | 'city';
    data: any;
    countryId?: string;
    provinceId?: string;
  } | null>(null);
  const [isAdding, setIsAdding] = React.useState<{
    type: 'country' | 'province' | 'city';
    countryId?: string;
    provinceId?: string;
  } | null>(null);

  const locationManager = getLocationManager();
  const [allCountries, setAllCountries] = React.useState<Country[]>(countries);

  // Search results
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return {
        countries: allCountries,
        provinces: allCountries.flatMap(c => c.provinces),
        cities: allCountries.flatMap(c => c.provinces.flatMap(p => p.cities)),
      };
    }
    return locationManager.searchLocations(searchQuery);
  }, [searchQuery, allCountries, locationManager]);

  // Add new item
  const handleAdd = (type: 'country' | 'province' | 'city', countryId?: string, provinceId?: string) => {
    setIsAdding({ type, countryId, provinceId });
  };

  // Edit item
  const handleEdit = (type: 'country' | 'province' | 'city', data: any, countryId?: string, provinceId?: string) => {
    setEditingItem({ type, data, countryId, provinceId });
  };

  // Delete item
  const handleDelete = (type: 'country' | 'province' | 'city', id: string, countryId?: string, provinceId?: string) => {
    if (confirm('آیا مطمئن هستید که می‌خواهید این آیتم را حذف کنید؟')) {
      let success = false;
      switch (type) {
        case 'country':
          success = locationManager.removeCountry(id);
          break;
        case 'province':
          if (countryId) success = locationManager.removeProvince(countryId, id);
          break;
        case 'city':
          if (countryId && provinceId) success = locationManager.removeCity(countryId, provinceId, id);
          break;
      }
      
      if (success) {
        toast({ title: 'موفق', description: 'آیتم با موفقیت حذف شد' });
        setAllCountries([...locationManager.getAllCountries()]);
      } else {
        toast({ title: 'خطا', description: 'خطا در حذف آیتم', variant: 'destructive' });
      }
    }
  };

  // Export data
  const handleExport = () => {
    const data = locationManager.exportLocations();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'locations.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: 'موفق', description: 'داده‌ها صادر شد' });
  };

  // Import data
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = e.target?.result as string;
            const success = locationManager.importLocations(data);
            if (success) {
              setAllCountries([...locationManager.getAllCountries()]);
              toast({ title: 'موفق', description: 'داده‌ها با موفقیت وارد شد' });
            } else {
              toast({ title: 'خطا', description: 'خطا در وارد کردن داده‌ها', variant: 'destructive' });
            }
          } catch (error) {
            toast({ title: 'خطا', description: 'فایل نامعتبر است', variant: 'destructive' });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">مدیریت مکان‌ها</h2>
          <p className="text-muted-foreground">مدیریت کشورها، استان‌ها و شهرها</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            صادر
          </Button>
          <Button onClick={handleImport} variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            وارد
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="جستجو در مکان‌ها..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">کشورها</p>
                <p className="text-2xl font-bold">{searchResults.countries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">استان‌ها</p>
                <p className="text-2xl font-bold">{searchResults.provinces.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">شهرها</p>
                <p className="text-2xl font-bold">{searchResults.cities.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="countries" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="countries">کشورها</TabsTrigger>
          <TabsTrigger value="provinces">استان‌ها</TabsTrigger>
          <TabsTrigger value="cities">شهرها</TabsTrigger>
        </TabsList>

        {/* Countries Tab */}
        <TabsContent value="countries" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">کشورها</h3>
            <Button onClick={() => handleAdd('country')} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              افزودن کشور
            </Button>
          </div>
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {searchResults.countries.map((country) => (
                <Card key={country.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{country.name}</h4>
                        <p className="text-sm text-muted-foreground">{country.nameEn}</p>
                        <Badge variant="secondary" className="mt-1">
                          {country.provinces.length} استان
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit('country', country)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete('country', country.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Provinces Tab */}
        <TabsContent value="provinces" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">استان‌ها</h3>
            <Button onClick={() => handleAdd('province')} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              افزودن استان
            </Button>
          </div>
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {searchResults.provinces.map((province) => (
                <Card key={province.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{province.name}</h4>
                        <p className="text-sm text-muted-foreground">{province.nameEn}</p>
                        <Badge variant="secondary" className="mt-1">
                          {province.cities.length} شهر
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit('province', province)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete('province', province.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Cities Tab */}
        <TabsContent value="cities" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">شهرها</h3>
            <Button onClick={() => handleAdd('city')} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              افزودن شهر
            </Button>
          </div>
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {searchResults.cities.map((city) => (
                <Card key={city.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{city.name}</h4>
                        <p className="text-sm text-muted-foreground">{city.nameEn}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit('city', city)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete('city', city.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
