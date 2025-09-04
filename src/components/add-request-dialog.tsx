
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { 
    Loader2, 
    ChevronsUpDown,
    HomeIcon, Car, Laptop, Armchair, Wrench, Shirt, Ticket, Users as UsersIcon, Briefcase, Building2, House, Store, Handshake, LandPlot, Bike, Smartphone, Gamepad2, Clapperboard, Camera, Sparkles, GraduationCap, BookOpen, Dog, Music,
    BadgePercent, Landmark, TrendingUp, Palette, HeartPulse, Truck, KeyRound, Ship, Tablet, Headphones, Monitor, Cpu, CookingPot, Refrigerator, WashingMachine, Microwave, Sofa, Table, Lamp, Image, Layers, PartyPopper, Watch, SprayCan, Baby, Plane, Dumbbell, CalendarDays, Presentation, Trophy, HeartHandshake, HardHat, Search, Dices, Check
} from 'lucide-react';

import type { Category, FormFieldDefinition, Province, City } from '@/lib/constants';
import { getCategories, createRequest, getLocations } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useMediaQuery } from 'usehooks-ts';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { CategorySelector } from './category-selector';
import { useFilters } from '@/contexts/FilterContext';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const step1Schema = z.object({
  categoryValue: z.string().min(1, 'انتخاب دسته‌بندی الزامی است.'),
  title: z.string().min(5, 'عنوان باید حداقل ۵ کاراکتر باشد.').max(100, 'عنوان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.'),
  description: z.string().min(20, 'توضیحات باید حداقل ۲۰ کاراکتر باشد.').max(1000, 'توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.'),
  province: z.string().min(1, "استان را انتخاب کنید."),
  city: z.string().min(1, "شهر را انتخاب کنید."),
  neighborhood: z.string().optional(),
});

// Dynamic schema for step 2
const step2Schema = z.object({
  specifics: z.record(z.any()).optional(),
});

const fullSchema = step1Schema.merge(step2Schema);

type AddRequestFormValues = z.infer<typeof fullSchema>;

interface AddRequestDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function AddRequestDialog({ open, onOpenChange, onSuccess }: AddRequestDialogProps) {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { filters } = useFilters();

  const [step, setStep] = React.useState(1);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = React.useState<Category[]>([]);
  const [locations, setLocations] = React.useState<Province[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isCategorySelectorOpen, setCategorySelectorOpen] = React.useState(false);
  const [isLocationPreset, setIsLocationPreset] = React.useState(false);

  const form = useForm<AddRequestFormValues>({
    resolver: zodResolver(step === 1 ? step1Schema : fullSchema),
    mode: 'onChange',
  });
  
  // Reset state when dialog closes
  React.useEffect(() => {
    if (!open) {
        setTimeout(() => {
            form.reset();
            setStep(1);
            setSelectedCategory(null);
            setIsSubmitting(false);
            setIsLocationPreset(false);
        }, 300); // Delay to allow exit animation
    }
  }, [open, form]);

  React.useEffect(() => {
    if (open) {
      setIsLoading(true);
      Promise.all([getCategories(), getLocations()])
        .then(([fetchedCategories, fetchedLocations]) => {
          setCategories(fetchedCategories);
          const flattened: Category[] = [];
          const flatten = (cats: Category[]) => {
            for (const cat of cats) {
              flattened.push(cat);
              if (cat.subCategories && cat.subCategories.length > 0) {
                flatten(cat.subCategories);
              }
            }
          };
          flatten(fetchedCategories);
          setFlatCategories(flattened);
          setLocations(fetchedLocations);
        })
        .catch((error: any) => {
          toast({
            title: 'خطا در بارگذاری اطلاعات اولیه',
            description: error.message,
            variant: 'destructive',
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [open, toast]);

  // Sync with global filters when dialog opens
  React.useEffect(() => {
    if (open && locations.length > 0) {
        if (filters.location.length === 1) {
            const selectedCityName = filters.location[0];
            let found = false;
            for (const province of locations) {
                const city = province.cities.find(c => c.name === selectedCityName);
                if (city) {
                    form.setValue('province', province.name, { shouldValidate: true });
                    form.setValue('city', city.name, { shouldValidate: true });
                    setIsLocationPreset(true);
                    found = true;
                    break;
                }
            }
            if (!found) setIsLocationPreset(false);
        } else {
            // If multiple or no cities are selected, user must choose from scratch.
            form.setValue('province', '');
            form.setValue('city', '');
            form.setValue('neighborhood', '');
            setIsLocationPreset(false);
        }
    }
  }, [open, locations, filters.location, form]);

  const categoryIcons: { [key: string]: React.ElementType } = {
    'real-estate': HomeIcon, 'jobs': Briefcase, 'vehicles': Car, 'electronics': Laptop, 'home-appliances': Lamp, 'services': Wrench, 'personal-items': Watch, 'entertainment': Dices, 'social': UsersIcon,
    'real-estate-residential-sale': Building2, 'real-estate-residential-rent': House, 'real-estate-commercial-sale': Store, 'real-estate-commercial-rent': Store, 'real-estate-real-estate-services': Handshake,
    'real-estate-residential-sale-apartment-sale': Building2, 'real-estate-residential-sale-villa-sale': House, 'real-estate-residential-sale-land-sale': LandPlot, 'real-estate-residential-rent-apartment-rent': Building2, 'real-estate-residential-rent-villa-rent': House,
    'real-estate-commercial-sale-office-sale': Briefcase, 'real-estate-commercial-sale-shop-sale': Store, 'real-estate-commercial-sale-industrial-sale': HardHat, 'real-estate-commercial-rent-office-rent': Briefcase, 'real-estate-commercial-rent-shop-rent': Store, 'real-estate-commercial-rent-industrial-rent': HardHat,
    'real-estate-real-estate-services-agency': Handshake, 'real-estate-real-estate-services-construction-partnership': HardHat, 'real-estate-real-estate-services-pre-sale': BadgePercent, 'jobs-admin-management': Briefcase, 'jobs-it': Laptop, 'jobs-finance-legal': Landmark, 'jobs-marketing-sales': TrendingUp, 'jobs-engineering': HardHat, 'jobs-art-media': Palette, 'jobs-health-beauty': HeartPulse, 'vehicles-car': Car, 'vehicles-motorcycle': Bike, 'vehicles-spare-parts': Wrench, 'vehicles-boat': Ship,
    'vehicles-car-car-ride': Car, 'vehicles-car-car-heavy': Truck, 'vehicles-car-car-classic': Car, 'vehicles-car-car-rental': KeyRound, 'electronics-mobile-tablet': Smartphone, 'electronics-computer': Laptop, 'electronics-game-console': Gamepad2, 'electronics-audio-video': Clapperboard, 'electronics-camera': Camera,
    'electronics-mobile-tablet-mobile-phone': Smartphone, 'electronics-mobile-tablet-tablet': Tablet, 'electronics-mobile-tablet-mobile-accessories': Headphones, 'electronics-computer-desktop-computer': Monitor, 'electronics-computer-laptop': Laptop, 'electronics-computer-computer-parts': Cpu,
    'home-appliances-kitchen-appliances': CookingPot, 'home-appliances-furniture-decor': Armchair, 'home-appliances-rugs': Layers, 'home-appliances-building-industrial': HardHat, 'home-appliances-kitchen-appliances-refrigerator': Refrigerator,
    'home-appliances-kitchen-appliances-washing-machine': WashingMachine, 'home-appliances-kitchen-appliances-stove-microwave': Microwave, 'home-appliances-kitchen-appliances-cooking-utensils': CookingPot,
    'home-appliances-furniture-decor-sofa-chair': Sofa, 'home-appliances-furniture-decor-table-closet': Table, 'home-appliances-furniture-decor-lighting': Lamp, 'home-appliances-furniture-decor-decorative-art': Image, 'services-cleaning': Sparkles, 'services-repairs': Wrench, 'services-transportation': Truck, 'services-beauty-health': HeartPulse, 'services-events-catering': PartyPopper, 'services-education': GraduationCap, 'personal-items-clothing': Shirt, 'personal-items-jewelry-watches': Watch, 'personal-items-cosmetics-health': SprayCan, 'personal-items-kids-baby': Baby, 'entertainment-books': BookOpen,
    'entertainment-tickets': Ticket, 'entertainment-tours': Plane, 'entertainment-sports-fitness': Dumbbell,
    'entertainment-pets': Dog, 'entertainment-musical-instruments': Music, 'social-events': CalendarDays,
    'social-volunteering': HeartHandshake, 'social-lost-found': Search,
    'social-events-cultural-artistic': Palette, 'social-events-conference': Presentation, 'social-events-sporting': Trophy,
  };

  const handleCategorySelect = (category: Category) => {
    form.setValue('categoryValue', category.value, { shouldValidate: true });
    setSelectedCategory(category || null);
    setCategorySelectorOpen(false); // Close popover/sheet on select
  };
  
  const onSubmit = async (data: AddRequestFormValues) => {
    if (!userProfile) {
      toast({
        title: 'خطا: عدم ورود به سیستم',
        description: 'برای ثبت آگهی، ابتدا باید وارد حساب کاربری خود شوید.',
        variant: 'destructive',
      });
      onOpenChange(false);
      openAuthModal();
      return;
    }
    setIsSubmitting(true);
    try {
        const category = flatCategories.find(c => c.value === data.categoryValue);
        if (!category) {
            throw new Error("دسته‌بندی نامعتبر است.");
        }
        
        const getPath = (cat: Category): string[] => {
            if (!cat.parentId) return [cat.name];
            const parent = flatCategories.find(c => c.id === cat.parentId);
            if (!parent) return [cat.name];
            return [...getPath(parent), cat.name];
        }

        await createRequest({
            title: data.title,
            description: data.description,
            category: category.value,
            categoryPath: getPath(category).join(' / '),
            province: data.province,
            city: data.city,
            neighborhood: data.neighborhood,
            specifics: data.specifics || {},
            jumps: 0,
            user: {
              userId: userProfile.uid,
              userName: userProfile.displayName || 'کاربر',
              username: userProfile.username,
              avatarImage: userProfile.photoURL,
              // avatarFallback: userProfile.displayName?.charAt(0).toUpperCase() || 'ک',
              email: userProfile.email || null,
            },
        });
        
        toast({ title: "موفق!", description: "درخواست شما با موفقیت ثبت شد و پس از تایید مدیر، در سایت نمایش داده خواهد شد.", duration: 5000 });
        onSuccess();
        onOpenChange(false);
    } catch (err: any) {
        const description = err.code === 'unavailable'
            ? "اتصال به سرور برقرار نشد."
            : err.message || "مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید.";
        toast({ title: "خطا", description, variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  const processStep1 = async () => {
    const isValid = await form.trigger(['categoryValue', 'title', 'description', 'province', 'city']);
    if (isValid) {
        const currentValues = form.getValues();
        const category = flatCategories.find(c => c.value === currentValues.categoryValue);
        if (category && category.specificFields && category.specificFields.length > 0) {
            setStep(2);
        } else {
            await onSubmit(currentValues);
        }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };
  
  const renderField = (fieldDef: FormFieldDefinition) => {
    const fieldName = `specifics.${fieldDef.name}` as const;

    return (
      <FormField
        key={fieldDef.name}
        control={form.control}
        name={fieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{fieldDef.label}</FormLabel>
            {fieldDef.type === 'select' ? (
              <Select dir="rtl" onValueChange={field.onChange} value={field.value ?? ''}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={fieldDef.placeholder || 'انتخاب کنید...'} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {fieldDef.options?.map(option => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : fieldDef.type === 'textarea' ? (
              <FormControl>
                <Textarea placeholder={fieldDef.placeholder} {...field} value={field.value ?? ''}/>
              </FormControl>
            ) : (
              <FormControl>
                <Input type={fieldDef.type} placeholder={fieldDef.placeholder} {...field} value={field.value ?? ''}/>
              </FormControl>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };
  
  const FADE_IN_VARIANTS = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 30 },
  };

  const categorySelectorContent = (
    <CategorySelector 
        isDesktop={isDesktop}
        nestedCategories={categories}
        onSelect={(category) => category && handleCategorySelect(category)}
        onClose={() => setCategorySelectorOpen(false)}
        categoryIcons={categoryIcons}
    />
  );
  
  const categoryDisplayName = React.useMemo(() => {
    if (!selectedCategory) return "انتخاب دسته‌بندی...";

    const path: string[] = [selectedCategory.name];
    let current = selectedCategory;
    while(current.parentId) {
        const parent = flatCategories.find(c => c.id === current.parentId);
        if (parent) {
            path.unshift(parent.name);
            current = parent;
        } else {
            break;
        }
    }
    return path.join(' / ');
  }, [selectedCategory, flatCategories]);

  const watchedProvince = form.watch('province');
  const watchedCity = form.watch('city');

  const citiesForSelectedProvince = React.useMemo(() => {
    if (!watchedProvince) return [];
    return locations.find(p => p.name === watchedProvince)?.cities || [];
  }, [watchedProvince, locations]);

  const neighborhoodsForSelectedCity = React.useMemo(() => {
      if (!watchedCity) return [];
      const cityData = citiesForSelectedProvince.find(c => c.name === watchedCity);
      return cityData?.neighborhoods || [];
  }, [watchedCity, citiesForSelectedProvince]);

  React.useEffect(() => {
    if (form.getValues('province') !== watchedProvince) {
        form.setValue('city', '');
        form.setValue('neighborhood', '');
    }
  }, [watchedProvince, form]);

  React.useEffect(() => {
    if (form.getValues('city') !== watchedCity) {
        form.setValue('neighborhood', '');
    }
  }, [watchedCity, form]);


  const LocationCombobox = ({
      field,
      data,
      placeholder,
      emptyText
  }: {
      field: any;
      data: { value: string; label: string }[];
      placeholder: string;
      emptyText: string;
  }) => {
      const [open, setOpen] = React.useState(false);

      return (
          <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                  <FormControl>
                      <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                          )}
                      >
                          {field.value
                              ? data.find(
                                  (item) => item.value === field.value
                              )?.label
                              : placeholder}
                          <ChevronsUpDown className="ms-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                  </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" dir="rtl">
                  <Command>
                      <CommandInput placeholder={`${placeholder}...`} />
                      <CommandList>
                          <CommandEmpty>{emptyText}</CommandEmpty>
                          <CommandGroup>
                              {data.map((item) => (
                                  <CommandItem
                                      value={item.label}
                                      key={item.value}
                                      onSelect={() => {
                                          form.setValue(field.name, item.value, { shouldValidate: true });
                                          setOpen(false);
                                      }}
                                  >
                                      <Check
                                          className={cn(
                                              "me-2 h-4 w-4",
                                              item.value === field.value
                                                  ? "opacity-100"
                                                  : "opacity-0"
                                          )}
                                      />
                                      {item.label}
                                  </CommandItem>
                              ))}
                          </CommandGroup>
                      </CommandList>
                  </Command>
              </PopoverContent>
          </Popover>
      );
  }


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0" dir="rtl">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-2xl font-bold">
                    {step === 1 ? 'ثبت نیازمندی جدید' : 'جزئیات بیشتر (اختیاری)'}
                    </DialogTitle>
                    <DialogDescription>
                    {step === 1 ? 'برای شروع، اطلاعات اصلی نیازمندی خود را وارد کنید.' : 'با وارد کردن این جزئیات، آگهی شما بهتر دیده می‌شود.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 min-h-[450px] overflow-y-auto">
                    <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            variants={FADE_IN_VARIANTS}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{ duration: 0.3 }}
                            className="space-y-6"
                        >
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="categoryValue"
                                    render={({ field }) => (
                                    <FormItem className="sm:col-span-2">
                                        <FormLabel>دسته‌بندی</FormLabel>
                                        {isLoading ? (
                                            <div className="w-full h-10 rounded-md bg-muted animate-pulse" />
                                        ) : isDesktop ? (
                                            <Popover open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            className="w-full justify-between"
                                                        >
                                                            <span className="truncate">{categoryDisplayName}</span>
                                                            <ChevronsUpDown className="ms-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-[840px] p-0" align="start">
                                                    {categorySelectorContent}
                                                </PopoverContent>
                                            </Popover>
                                        ) : (
                                            <Sheet open={isCategorySelectorOpen} onOpenChange={setCategorySelectorOpen}>
                                                <SheetTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            className="w-full justify-between"
                                                        >
                                                            <span className="truncate">{categoryDisplayName}</span>
                                                            <ChevronsUpDown className="ms-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </SheetTrigger>
                                                <SheetContent side="right" className="w-full max-w-sm p-0" withCloseButton={false}>
                                                    {categorySelectorContent}
                                                </SheetContent>
                                            </Sheet>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                {isLocationPreset ? (
                                    <div className="sm:col-span-2 space-y-2">
                                        <FormLabel>موقعیت</FormLabel>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary" className="text-base py-1 px-3">
                                                {form.getValues('province')} / {form.getValues('city')}
                                            </Badge>
                                            <Button
                                                type="button"
                                                variant="link"
                                                className="text-xs p-1 h-auto"
                                                onClick={() => {
                                                    setIsLocationPreset(false);
                                                    form.setValue('province', '');
                                                    form.setValue('city', '');
                                                    form.setValue('neighborhood', '');
                                                }}
                                            >
                                                (تغییر)
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name="province"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>استان</FormLabel>
                                                    <LocationCombobox
                                                        field={field}
                                                        data={locations.map(p => ({ value: p.name, label: p.name }))}
                                                        placeholder="استان را انتخاب کنید"
                                                        emptyText="استان یافت نشد"
                                                    />
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="city"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>شهر</FormLabel>
                                                     <LocationCombobox
                                                        field={field}
                                                        data={citiesForSelectedProvince.map(c => ({ value: c.name, label: c.name }))}
                                                        placeholder={watchedProvince ? "شهر را انتخاب کنید" : "ابتدا استان را انتخاب کنید"}
                                                        emptyText="شهر یافت نشد"
                                                    />
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}
                                 <div className="sm:col-span-2">
                                    <FormField control={form.control} name="neighborhood" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>محله</FormLabel>
                                            <Select dir="rtl" onValueChange={field.onChange} value={field.value || ''} disabled={!watchedCity || neighborhoodsForSelectedCity.length === 0}>
                                                <FormControl><SelectTrigger><SelectValue placeholder={!watchedCity ? "ابتدا شهر را انتخاب کنید" : neighborhoodsForSelectedCity.length > 0 ? "انتخاب کنید (اختیاری)..." : "محله‌ای برای این شهر ثبت نشده"} /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {neighborhoodsForSelectedCity.map(n => <SelectItem key={n.name} value={n.name}>{n.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                </div>
                            </div>
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>عنوان نیازمندی</FormLabel>
                                    <FormControl>
                                    <Input placeholder="مثلاً: خریدار فوری آپارتمان دو خوابه" {...field} value={field.value ?? ''} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>توضیحات کامل</FormLabel>
                                    <FormControl>
                                    <Textarea
                                        placeholder="تمام جزئیاتی که برای شما مهم است را اینجا بنویسید..."
                                        rows={5}
                                        {...field}
                                        value={field.value ?? ''}
                                    />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </motion.div>
                    )}
                    {step === 2 && (
                        <motion.div
                        key="step2"
                        variants={FADE_IN_VARIANTS}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                        >
                        {selectedCategory?.specificFields?.map(renderField)}
                        {(!selectedCategory?.specificFields || selectedCategory.specificFields.length === 0) && (
                            <p className="text-center text-muted-foreground py-10">هیچ فیلتر اختصاصی برای این دسته‌بندی وجود ندارد.</p>
                        )}
                        </motion.div>
                    )}
                    </AnimatePresence>
                </div>

                <DialogFooter className="p-6 pt-0 flex flex-col gap-2 bg-muted/50 border-t">
                    {isSubmitting ? (
                    <div className="flex flex-col items-center gap-2 text-primary py-4">
                        <Loader2 className="w-8 h-8 animate-spin" />
                        <p>در حال ثبت آگهی...</p>
                    </div>
                    ) : (
                    <>
                        {step === 1 && (
                        <Button type="button" onClick={processStep1} className="w-full h-11 text-base">
                            ادامه
                        </Button>
                        )}
                        {step === 2 && (
                        <div className="w-full space-y-2">
                            <div className="flex w-full gap-2">
                            <Button type="button" variant="outline" onClick={handleBack} className="w-1/3 h-11">
                                بازگشت
                            </Button>
                            <Button type="submit" className="flex-grow h-11 text-base">
                                ثبت نهایی آگهی
                            </Button>
                            </div>
                            {selectedCategory?.specificFields && selectedCategory.specificFields.length > 0 && (
                            <Button type="submit" variant="link" className="w-full text-muted-foreground">
                                رد کردن و ثبت آگهی
                            </Button>
                            )}
                        </div>
                        )}
                    </>
                    )}
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
