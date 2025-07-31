
'use client';

import * as React from 'react';
import { getBusinesses, getCategories } from '@/app/actions';
import type { Business, Category } from '@/lib/mock-requests';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Home, MessageSquare, User, Briefcase, MapPin, PlusCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';
import { useFilters } from '@/contexts/FilterContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DockMenu, type DockMenuItem } from '@/components/ui/dock-menu';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { AddRequestDialog } from '@/components/add-request-dialog';

dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

function BusinessCard({ business }: { business: Business }) {
  const formattedDate = dayjs(business.timestamp).fromNow();

  const traitEntries = Object.entries(business.traits || {}).slice(0, 3);

  return (
    <div className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl rounded-tl-sm">
      <Card className="group overflow-hidden shadow-lg h-full flex flex-col border-border/50 transition-shadow hover:shadow-xl rounded-xl rounded-tl-sm hover:-translate-y-1 transition-transform duration-200 ease-in-out">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
          <Link href={`/profile/${business.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10">
            <Avatar>
              <AvatarImage src={business.avatarImage} alt={business.userName} data-ai-hint="person avatar" />
              <AvatarFallback>{business.avatarFallback}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 overflow-hidden">
            <Link href={`/profile/${business.username}`} onClick={(e) => e.stopPropagation()} className="relative z-10 font-semibold truncate hover:underline">
              {business.businessName}
            </Link>
            <p className="text-xs text-muted-foreground">ارائه شده توسط {business.userName}</p>
          </div>
          <Badge
            variant="outline"
            className="shrink-0"
          >
            {business.categoryPath ? business.categoryPath.split(' / ').slice(-1)[0] : 'دسته‌بندی نشده'}
          </Badge>
        </CardHeader>
        <CardContent className="p-4 pt-0 flex-grow">
            <p className="text-sm leading-relaxed whitespace-pre-line line-clamp-3">
            {business.description}
            </p>
             {traitEntries.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t">
                    {traitEntries.map(([key, value]) => (
                         <Badge key={key} variant="secondary" className="font-normal">
                             {Array.isArray(value) ? value.join(', ') : String(value)}
                         </Badge>
                    ))}
                </div>
            )}
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
            <div className="text-muted-foreground text-sm flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{business.province}, {business.city}</span>
            </div>
            <span className="text-xs text-muted-foreground">{formattedDate}</span>
        </CardFooter>
      </Card>
    </div>
  );
}

function BusinessCardSkeleton() {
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

export default function JobsPage() {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  
  const [businesses, setBusinesses] = React.useState<Business[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isAddRequestDialogOpen, setIsAddRequestDialogOpen] = React.useState(false);
  
  const { filters, setFilters } = useFilters();

  const fetchBusinesses = React.useCallback(async () => {
    setLoading(true);
    try {
        const result = await getBusinesses({ 
            category: filters.category,
            location: filters.location,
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
    getCategories().then(allCategories => {
        // Find the "services" category and its subcategories
        const servicesCategory = allCategories.find(c => c.slug === 'services');
        const serviceSubCategories = servicesCategory ? [servicesCategory, ...(servicesCategory.subCategories || [])] : [];
        setCategories(serviceSubCategories);
    });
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
    { label: 'کسب‌وکارها', icon: Briefcase, href: '/jobs' },
    { label: 'چت', icon: MessageSquare, href: '/chat' },
    { label: 'پروفایل', icon: User, href: '/profile' },
  ];

  const handleCategoryFilterChange = (categorySlug: string) => {
    setFilters(prev => ({...prev, category: categorySlug, location: []}));
  }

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
        <section aria-labelledby="jobs-heading" className="mb-6">
          <h1 id="jobs-heading" className="text-2xl font-bold">لیست کسب‌وکارها و خدمات</h1>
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
         <DockMenu items={menuItems} />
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
