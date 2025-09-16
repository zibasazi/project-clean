'use client';

import * as React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { 
  Filter, 
  X, 
  ChevronDown, 
  MapPin, 
  Calendar, 
  DollarSign,
  Star,
  Clock,
  Users,
  Zap,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOptions {
  // Location filters
  provinces: string[];
  cities: string[];
  neighborhoods: string[];
  
  // Category filters
  categories: string[];
  subcategories: string[];
  
  // Time filters
  timeRange: 'all' | 'today' | 'week' | 'month' | 'year';
  urgency: ('low' | 'medium' | 'high')[];
  
  // Budget filters
  budgetMin: number;
  budgetMax: number;
  budgetRange: [number, number];
  
  // User filters
  userRating: number;
  verifiedUsers: boolean;
  
  // Content filters
  hasImages: boolean;
  hasDescription: boolean;
  specificRequirements: string[];
  
  // Sort options
  sortBy: 'newest' | 'oldest' | 'most_popular' | 'budget_high' | 'budget_low' | 'relevance';
}

interface AdvancedFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset: () => void;
  className?: string;
}

const defaultFilters: FilterOptions = {
  provinces: [],
  cities: [],
  neighborhoods: [],
  categories: [],
  subcategories: [],
  timeRange: 'all',
  urgency: [],
  budgetMin: 0,
  budgetMax: 1000000000,
  budgetRange: [0, 1000000000],
  userRating: 0,
  verifiedUsers: false,
  hasImages: false,
  hasDescription: false,
  specificRequirements: [],
  sortBy: 'newest'
};

// Budget ranges in Toman
const budgetRanges = [
  { label: 'زیر 1 میلیون', value: [0, 1000000] },
  { label: '1 تا 5 میلیون', value: [1000000, 5000000] },
  { label: '5 تا 10 میلیون', value: [5000000, 10000000] },
  { label: '10 تا 50 میلیون', value: [10000000, 50000000] },
  { label: '50 تا 100 میلیون', value: [50000000, 100000000] },
  { label: '100 تا 500 میلیون', value: [100000000, 500000000] },
  { label: 'بالای 500 میلیون', value: [500000000, 1000000000] }
];

// Time range options
const timeRangeOptions = [
  { value: 'all', label: 'همه زمان‌ها' },
  { value: 'today', label: 'امروز' },
  { value: 'week', label: 'این هفته' },
  { value: 'month', label: 'این ماه' },
  { value: 'year', label: 'این سال' }
];

// Urgency options
const urgencyOptions = [
  { value: 'low', label: 'کم', color: 'bg-green-100 text-green-800' },
  { value: 'medium', label: 'متوسط', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: 'زیاد', color: 'bg-red-100 text-red-800' }
];

// Sort options
const sortOptions = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'oldest', label: 'قدیمی‌ترین' },
  { value: 'most_popular', label: 'محبوب‌ترین' },
  { value: 'budget_high', label: 'بالاترین بودجه' },
  { value: 'budget_low', label: 'پایین‌ترین بودجه' },
  { value: 'relevance', label: 'مرتبط‌ترین' }
];

export function AdvancedFilters({ 
  filters, 
  onFiltersChange, 
  onReset, 
  className 
}: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  // Update local filters when props change
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
  };

  const handleArrayFilterChange = (key: keyof FilterOptions, value: string, checked: boolean) => {
    const currentArray = localFilters[key] as string[];
    const newArray = checked 
      ? [...currentArray, value]
      : currentArray.filter(item => item !== value);
    
    handleFilterChange(key, newArray);
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
    setIsOpen(false);
  };

  const resetFilters = () => {
    setLocalFilters(defaultFilters);
    onReset();
    setIsOpen(false);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    
    if (localFilters.provinces.length > 0) count++;
    if (localFilters.cities.length > 0) count++;
    if (localFilters.neighborhoods.length > 0) count++;
    if (localFilters.categories.length > 0) count++;
    if (localFilters.subcategories.length > 0) count++;
    if (localFilters.timeRange !== 'all') count++;
    if (localFilters.urgency.length > 0) count++;
    if (localFilters.budgetRange[0] !== 0 || localFilters.budgetRange[1] !== 1000000000) count++;
    if (localFilters.userRating > 0) count++;
    if (localFilters.verifiedUsers) count++;
    if (localFilters.hasImages) count++;
    if (localFilters.hasDescription) count++;
    if (localFilters.specificRequirements.length > 0) count++;
    if (localFilters.sortBy !== 'newest') count++;
    
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className={cn("space-y-4", className)}>
      {/* Filter Trigger Button */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span>فیلترهای پیشرفته</span>
              {activeFiltersCount > 0 && (
                <Badge variant="default" className="ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </div>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-96 p-0" align="start">
          <Card className="border-0 shadow-none">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">فیلترهای پیشرفته</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6 max-h-96 overflow-y-auto">
              {/* Location Filters */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  مکان
                </h4>
                <div className="space-y-2">
                  <Label className="text-xs">استان‌ها</Label>
                  <div className="flex flex-wrap gap-1">
                    {['تهران', 'اصفهان', 'فارس', 'خراسان رضوی', 'آذربایجان شرقی', 'مازندران', 'گیلان', 'خوزستان'].map((province) => (
                      <Badge
                        key={province}
                        variant={localFilters.provinces.includes(province) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => handleArrayFilterChange('provinces', province, !localFilters.provinces.includes(province))}
                      >
                        {province}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Time Filters */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  زمان
                </h4>
                <div className="space-y-2">
                  <Label className="text-xs">بازه زمانی</Label>
                  <Select 
                    value={localFilters.timeRange} 
                    onValueChange={(value) => handleFilterChange('timeRange', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeRangeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">درجه فوریت</Label>
                  <div className="space-y-1">
                    {urgencyOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={option.value}
                          checked={localFilters.urgency.includes(option.value as any)}
                          onCheckedChange={(checked) => 
                            handleArrayFilterChange('urgency', option.value, checked as boolean)
                          }
                        />
                        <Label 
                          htmlFor={option.value} 
                          className="text-xs cursor-pointer"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Budget Filters */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  بودجه
                </h4>
                <div className="space-y-2">
                  <Label className="text-xs">
                    محدوده بودجه: {localFilters.budgetRange[0].toLocaleString()} - {localFilters.budgetRange[1].toLocaleString()} تومان
                  </Label>
                  <Slider
                    value={localFilters.budgetRange}
                    onValueChange={(value) => handleFilterChange('budgetRange', value)}
                    min={0}
                    max={1000000000}
                    step={1000000}
                    className="w-full"
                  />
                  <div className="flex flex-wrap gap-1">
                    {budgetRanges.map((range, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="cursor-pointer text-xs"
                        onClick={() => handleFilterChange('budgetRange', range.value)}
                      >
                        {range.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Separator />

              {/* User Filters */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  کاربر
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="verified"
                      checked={localFilters.verifiedUsers}
                      onCheckedChange={(checked) => handleFilterChange('verifiedUsers', checked)}
                    />
                    <Label htmlFor="verified" className="text-xs cursor-pointer">
                      فقط کاربران تایید شده
                    </Label>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">
                      حداقل امتیاز کاربر: {localFilters.userRating}
                    </Label>
                    <Slider
                      value={[localFilters.userRating]}
                      onValueChange={(value) => handleFilterChange('userRating', value[0])}
                      min={0}
                      max={5}
                      step={0.5}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Content Filters */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  محتوا
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasImages"
                      checked={localFilters.hasImages}
                      onCheckedChange={(checked) => handleFilterChange('hasImages', checked)}
                    />
                    <Label htmlFor="hasImages" className="text-xs cursor-pointer">
                      دارای تصویر
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasDescription"
                      checked={localFilters.hasDescription}
                      onCheckedChange={(checked) => handleFilterChange('hasDescription', checked)}
                    />
                    <Label htmlFor="hasDescription" className="text-xs cursor-pointer">
                      دارای توضیحات کامل
                    </Label>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Sort Options */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  مرتب‌سازی
                </h4>
                <div className="space-y-2">
                  <Label className="text-xs">مرتب‌سازی بر اساس</Label>
                  <Select 
                    value={localFilters.sortBy} 
                    onValueChange={(value) => handleFilterChange('sortBy', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sortOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            
            {/* Action Buttons */}
            <div className="p-4 pt-0 border-t">
              <div className="flex gap-2">
                <Button onClick={applyFilters} className="flex-1">
                  اعمال فیلترها
                </Button>
                <Button 
                  variant="outline" 
                  onClick={resetFilters}
                  className="flex-1"
                >
                  <RefreshCw className="h-4 w-4 me-2" />
                  بازنشانی
                </Button>
              </div>
            </div>
          </Card>
        </PopoverContent>
      </Popover>

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">فیلترهای فعال:</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-6 px-2 text-xs"
            >
              <X className="h-3 w-3 me-1" />
              پاک کردن همه
            </Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {localFilters.provinces.map((province) => (
              <Badge key={province} variant="secondary" className="text-xs">
                {province}
                <button
                  onClick={() => handleArrayFilterChange('provinces', province, false)}
                  className="mr-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {localFilters.urgency.map((urgency) => (
              <Badge key={urgency} variant="secondary" className="text-xs">
                {urgencyOptions.find(o => o.value === urgency)?.label}
                <button
                  onClick={() => handleArrayFilterChange('urgency', urgency, false)}
                  className="mr-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {localFilters.timeRange !== 'all' && (
              <Badge variant="secondary" className="text-xs">
                {timeRangeOptions.find(o => o.value === localFilters.timeRange)?.label}
                <button
                  onClick={() => handleFilterChange('timeRange', 'all')}
                  className="mr-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
