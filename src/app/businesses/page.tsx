
'use client';

import * as React from 'react';
import { getBusinesses, getBusinessCategories, getLocations } from '@/app/actions';
import type { Business, BusinessCategory } from '@/lib/mock-requests';
import type { Province } from '@/lib/constants';
import { Skeleton } from '@/components/ui/skeleton';
import { Home, MessageSquare, User, Briefcase, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DockMenu, type DockMenuItem } from '@/components/ui/dock-menu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { AddRequestDialog } from '@/components/add-request-dialog';
import { useBusinessFilters } from '@/contexts/BusinessFilterContext';
import { BusinessCard } from '@/components/business-card';

export default function BusinessesPage() {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  
  const [businesses, setBusinesses] = React.useState<Business[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [categories, setCategories] = React.useState<BusinessCategory[]>([]);
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  
  const { filters, setFilters } = useBusinessFilters();

  const fetchBusinesses = React.useCallback(async () => {
    setLoading(true);
    try {
        const result = await getBusinesses({ 
            category: filters.category === 'all' ? null : filters.category,
            location: filters.location.length > 0 ? filters.location : null,
        });
        setBusinesses(result);
    } catch (err: any) {
        toast({ title: "خطا", description: err.message, variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }, [filters.category, filters.location, toast]);

  React.useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  React.useEffect(() => {
    getBusinessCategories().then(setCategories);
  }, []);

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

  const handleCategoryFilterChange = (categorySlug: string) => {
    setFilters(prev => ({...prev, category: categorySlug, location: []}));
  }

  const BusinessCardSkeleton = () => (
    <div className="p-4 rounded-xl border bg-card shadow-sm">
        <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            </div>
        </div>
        <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="mt-4 flex justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-16" />
        </div>
    </div>
  );

  return (
    <>
    <div dir="rtl">
      <div className="sticky top-16 z-30 w-full border-b bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto flex h-auto min-h-16 max-w-7xl items-center gap-2 px-4 flex-wrap py-2">
            <Select dir="rtl" onValueChange={handleCategoryFilterChange} value={filters.category || 'all'}>
                <SelectTrigger className="w-full md:w-[250px]">
                    <SelectValue placeholder="همه دسته‌بندی‌ها" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">همه دسته‌بندی‌ها</SelectItem>
                    {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>

      <div className="container mx-auto max-w-3xl py-6 px-4 pb-24">
        <section aria-labelledby="businesses-heading" className="mb-6">
          <h1 id="businesses-heading" className="text-2xl font-bold">لیست کسب‌وکارها و خدمات</h1>
          <p className="text-muted-foreground mt-1">کسب‌وکارهای نزدیک خود را بیابید یا خدمات موردنیاز خود را پیدا کنید.</p>
        </section>
        
        <div className="grid grid-cols-1 gap-4">
          {loading && Array.from({ length: 6 }).map((_, i) => (
            <BusinessCardSkeleton key={`skeleton-${i}`} />
          ))}

          {!loading && businesses.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>با فیلترهای انتخاب شده، هیچ کسب‌وکاری یافت نشد.</p>
            </div>
          )}
          
          {businesses.map((biz) => (
            <BusinessCard key={biz.id} business={biz} />
          ))}
        </div>
        
      </div>

       <footer className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
         <DockMenu items={menuItems} activeLabel="کسب‌وکارها"/>
       </footer>
    </div>
    <AddRequestDialog 
        open={isAddRequestDialogOpen} 
        onOpenChange={setIsAddRequestDialogOpen}
        onSuccess={fetchBusinesses}
      />
    </>
  );
}
