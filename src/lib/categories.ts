
import {
  Car,
  Laptop,
  Armchair,
  Wrench,
  Shirt,
  Ticket,
  Users,
  Briefcase,
  HomeIcon,
  Building2,
  House,
  LandPlot,
  Handshake,
  Store,
  Bike,
  Smartphone,
  Gamepad2,
  Clapperboard,
  Camera,
  BookOpen,
  Dog,
  Music,
  GraduationCap,
  Sparkles,
  BadgePercent,
  Landmark,
  TrendingUp,
  Palette,
  HeartPulse,
  Truck,
  KeyRound,
  Ship,
  Tablet,
  Headphones,
  Monitor,
  Cpu,
  CookingPot,
  Refrigerator,
  WashingMachine,
  Microwave,
  Sofa,
  Table,
  Lamp,
  Image,
  Layers,
  PartyPopper,
  Watch,
  SprayCan,
  Baby,
  Plane,
  Dumbbell,
  CalendarDays,
  Presentation,
  Trophy,
  HeartHandshake,
  HardHat,
  Search,
  Dices,
} from 'lucide-react';
import type { Category } from './mock-requests';

const addParentValue = (categories: Category[], parentValue: string | null = null): Category[] => {
  return categories.map(category => {
    const newCategory = { ...category, parent: parentValue };
    if (newCategory.subCategories) {
      newCategory.subCategories = addParentValue(newCategory.subCategories, newCategory.value);
    }
    return newCategory;
  });
};

export const ALL_CATEGORIES_UNPROCESSED: Category[] = [
    {
        id: 'real-estate',
        name: 'املاک',
        value: 'real-estate',
        label: 'املاک',
        icon: HomeIcon,
        subCategories: [
            {
                id: 'residential-sale',
                name: 'فروش مسکونی',
                value: 'real-estate-residential-sale',
                label: 'فروش مسکونی',
                icon: Building2,
                subCategories: [
                    { id: 'apartment-sale', name: 'آپارتمان', value: 'real-estate-residential-sale-apartment-sale', label: 'آپارتمان', icon: Building2, specificFields: [{name: 'bedrooms', label: 'تعداد اتاق', type: 'select', options: [{value: '1', label: '۱'}, {value: '2', label: '۲'}, {value: '3', label: '۳+'}]}]},
                    { id: 'villa-sale', name: 'خانه و ویلا', value: 'real-estate-residential-sale-villa-sale', label: 'خانه و ویلا', icon: House },
                    { id: 'land-sale', name: 'زمین و کلنگی', value: 'real-estate-residential-sale-land-sale', label: 'زمین و کلنگی', icon: LandPlot },
                ],
            },
            {
                id: 'residential-rent',
                name: 'اجاره مسکونی',
                value: 'real-estate-residential-rent',
                label: 'اجاره مسکونی',
                icon: House,
                 subCategories: [
                    { id: 'apartment-rent', name: 'آپارتمان', value: 'real-estate-residential-rent-apartment-rent', label: 'آپارتمان', icon: Building2, specificFields: [{name: 'bedrooms', label: 'تعداد اتاق', type: 'select', options: [{value: '1', label: '۱'}, {value: '2', label: '۲'}, {value: '3', label: '۳+'}]}]},
                    { id: 'villa-rent', name: 'خانه و ویلا', value: 'real-estate-residential-rent-villa-rent', label: 'خانه و ویلا', icon: House },
                ],
            },
            {
                id: 'commercial-sale',
                name: 'فروش اداری و تجاری',
                value: 'real-estate-commercial-sale',
                label: 'فروش اداری و تجاری',
                icon: Store,
                 subCategories: [
                    { id: 'office-sale', name: 'دفتر کار، اتاق و مطب', value: 'real-estate-commercial-sale-office-sale', label: 'دفتر کار', icon: Briefcase },
                    { id: 'shop-sale', name: 'مغازه و غرفه', value: 'real-estate-commercial-sale-shop-sale', label: 'مغازه', icon: Store },
                    { id: 'industrial-sale', name: 'صنعتی، کشاورزی و تجاری', value: 'real-estate-commercial-sale-industrial-sale', label: 'صنعتی', icon: HardHat },
                ],
            },
            {
                id: 'commercial-rent',
                name: 'اجاره اداری و تجاری',
                value: 'real-estate-commercial-rent',
                label: 'اجاره اداری و تجاری',
                icon: Store,
                 subCategories: [
                    { id: 'office-rent', name: 'دفتر کار، اتاق و مطب', value: 'real-estate-commercial-rent-office-rent', label: 'دفتر کار', icon: Briefcase },
                    { id: 'shop-rent', name: 'مغازه و غرفه', value: 'real-estate-commercial-rent-shop-rent', label: 'مغازه', icon: Store },
                    { id: 'industrial-rent', name: 'صنعتی، کشاورزی و تجاری', value: 'real-estate-commercial-rent-industrial-rent', label: 'صنعتی', icon: HardHat },
                ],
            },
            {
                id: 'real-estate-services',
                name: 'خدمات املاک',
                value: 'real-estate-real-estate-services',
                label: 'خدمات املاک',
                icon: Handshake,
                 subCategories: [
                    { id: 'agency-services', name: 'آژانس املاک', value: 'real-estate-real-estate-services-agency', label: 'آژانس املاک', icon: Handshake },
                    { id: 'construction-partnership', name: 'مشارکت در ساخت', value: 'real-estate-real-estate-services-construction-partnership', label: 'مشارکت در ساخت', icon: HardHat },
                    { id: 'pre-sale-services', name: 'پیش‌فروش', value: 'real-estate-real-estate-services-pre-sale', label: 'پیش‌فروش', icon: BadgePercent },
                ],
            },
        ],
    },
    {
        id: 'vehicles',
        name: 'وسایل نقلیه',
        value: 'vehicles',
        label: 'وسایل نقلیه',
        icon: Car,
        subCategories: [
            { id: 'car', name: 'خودرو', value: 'vehicles-car', label: 'خودرو', icon: Car,
              subCategories: [
                { id: 'car-ride', name: 'سواری', value: 'vehicles-car-car-ride', label: 'سواری', icon: Car },
                { id: 'car-heavy', name: 'سنگین', value: 'vehicles-car-car-heavy', label: 'سنگین', icon: Truck },
                { id: 'car-classic', name: 'کلاسیک', value: 'vehicles-car-car-classic', label: 'کلاسیک', icon: Car },
                { id: 'car-rental', name: 'اجاره‌ای', value: 'vehicles-car-car-rental', label: 'اجاره‌ای', icon: KeyRound },
              ]
            },
            { id: 'motorcycle', name: 'موتورسیکلت', value: 'vehicles-motorcycle', label: 'موتورسیکلت', icon: Bike },
            { id: 'spare-parts', name: 'قطعات یدکی و لوازم جانبی', value: 'vehicles-spare-parts', label: 'قطعات یدکی', icon: Wrench },
            { id: 'boat', name: 'قایق و لوازم جانبی', value: 'vehicles-boat', label: 'قایق', icon: Ship },
        ]
    },
    {
        id: 'electronics',
        name: 'لوازم الکترونیکی',
        value: 'electronics',
        label: 'لوازم الکترونیکی',
        icon: Laptop,
        subCategories: [
            { id: 'mobile-tablet', name: 'موبایل و تبلت', value: 'electronics-mobile-tablet', label: 'موبایل و تبلت', icon: Smartphone,
              subCategories: [
                { id: 'mobile-phone', name: 'گوشی موبایل', value: 'electronics-mobile-tablet-mobile-phone', label: 'گوشی موبایل', icon: Smartphone },
                { id: 'tablet', name: 'تبلت', value: 'electronics-mobile-tablet-tablet', label: 'تبلت', icon: Tablet },
                { id: 'mobile-accessories', name: 'لوازم جانبی', value: 'electronics-mobile-tablet-mobile-accessories', label: 'لوازم جانبی', icon: Headphones },
              ]
            },
            { id: 'computer', name: 'رایانه', value: 'electronics-computer', label: 'رایانه', icon: Laptop,
              subCategories: [
                { id: 'desktop-computer', name: 'رایانه رومیزی', value: 'electronics-computer-desktop-computer', label: 'رومیزی', icon: Monitor },
                { id: 'laptop', name: 'لپ‌تاپ', value: 'electronics-computer-laptop', label: 'لپ‌تاپ', icon: Laptop },
                { id: 'computer-parts', name: 'قطعات و لوازم جانبی', value: 'electronics-computer-computer-parts', label: 'قطعات', icon: Cpu },
              ]
            },
            { id: 'game-console', name: 'کنسول، بازی‌ ویدئویی و آنلاین', value: 'electronics-game-console', label: 'کنسول و بازی', icon: Gamepad2 },
            { id: 'audio-video', name: 'صوتی و تصویری', value: 'electronics-audio-video', label: 'صوتی و تصویری', icon: Clapperboard },
            { id: 'camera', name: 'دوربین عکاسی و فیلم‌برداری', value: 'electronics-camera', label: 'دوربین', icon: Camera },
        ]
    },
    {
        id: 'home-appliances',
        name: 'لوازم خانگی',
        value: 'home-appliances',
        label: 'لوازم خانگی',
        icon: Armchair,
        subCategories: [
            { id: 'kitchen-appliances', name: 'لوازم آشپزخانه', value: 'home-appliances-kitchen-appliances', label: 'لوازم آشپزخانه', icon: CookingPot,
              subCategories: [
                { id: 'refrigerator', name: 'یخچال و فریزر', value: 'home-appliances-kitchen-appliances-refrigerator', label: 'یخچال', icon: Refrigerator },
                { id: 'washing-machine', name: 'ماشین لباسشویی و ظرفشویی', value: 'home-appliances-kitchen-appliances-washing-machine', label: 'ماشین شستشو', icon: WashingMachine },
                { id: 'stove-microwave', name: 'اجاق گاز و مایکروویو', value: 'home-appliances-kitchen-appliances-stove-microwave', label: 'اجاق و مایکروویو', icon: Microwave },
                { id: 'cooking-utensils', name: 'ظروف و وسایل آشپزخانه', value: 'home-appliances-kitchen-appliances-cooking-utensils', label: 'ظروف', icon: CookingPot },
              ]
            },
            { id: 'furniture-decor', name: 'مبلمان و لوازم چوبی', value: 'home-appliances-furniture-decor', label: 'مبلمان و دکور', icon: Sofa,
              subCategories: [
                { id: 'sofa-chair', name: 'مبلمان و صندلی', value: 'home-appliances-furniture-decor-sofa-chair', label: 'مبلمان', icon: Sofa },
                { id: 'table-closet', name: 'میز و کمد', value: 'home-appliances-furniture-decor-table-closet', label: 'میز و کمد', icon: Table },
                { id: 'lighting', name: 'نور و روشنایی', value: 'home-appliances-furniture-decor-lighting', label: 'روشنایی', icon: Lamp },
                { id: 'decorative-art', name: 'تزیینی و آثار هنری', value: 'home-appliances-furniture-decor-decorative-art', label: 'تزیینی', icon: Image },
              ]
            },
            { id: 'rugs', name: 'فرش و گلیم', value: 'home-appliances-rugs', label: 'فرش و گلیم', icon: Layers },
            { id: 'building-industrial', name: 'ابزار و وسایل ساختمانی', value: 'home-appliances-building-industrial', label: 'ابزار ساختمانی', icon: HardHat },
        ]
    },
     {
        id: 'services',
        name: 'خدمات',
        value: 'services',
        label: 'خدمات',
        icon: Wrench,
        subCategories: [
            { id: 'cleaning', name: 'نظافت', value: 'services-cleaning', label: 'نظافت', icon: Sparkles },
            { id: 'repairs', name: 'تعمیرات', value: 'services-repairs', label: 'تعمیرات', icon: Wrench },
            { id: 'transportation', name: 'حمل و نقل', value: 'services-transportation', label: 'حمل و نقل', icon: Truck },
            { id: 'beauty-health', name: 'آرایشگری و زیبایی', value: 'services-beauty-health', label: 'زیبایی', icon: HeartPulse },
            { id: 'events-catering', name: 'مراسم و پذیرایی', value: 'services-events-catering', label: 'مراسم', icon: PartyPopper },
            { id: 'education', name: 'آموزش', value: 'services-education', label: 'آموزش', icon: GraduationCap },
        ]
    },
    {
        id: 'personal-items',
        name: 'وسایل شخصی',
        value: 'personal-items',
        label: 'وسایل شخصی',
        icon: Shirt,
        subCategories: [
            { id: 'clothing', name: 'پوشاک', value: 'personal-items-clothing', label: 'پوشاک', icon: Shirt },
            { id: 'jewelry-watches', name: 'جواهرات و ساعت', value: 'personal-items-jewelry-watches', label: 'جواهرات', icon: Watch },
            { id: 'cosmetics-health', name: 'آرایشی و بهداشتی', value: 'personal-items-cosmetics-health', label: 'آرایشی', icon: SprayCan },
            { id: 'kids-baby', name: 'وسایل بچه و اسباب بازی', value: 'personal-items-kids-baby', label: 'کودک', icon: Baby },
        ]
    },
    {
        id: 'entertainment',
        name: 'سرگرمی و فراغت',
        value: 'entertainment',
        label: 'سرگرمی',
        icon: Dices,
         subCategories: [
            { id: 'books', name: 'کتاب و مجله', value: 'entertainment-books', label: 'کتاب', icon: BookOpen },
            { id: 'tickets', name: 'بلیط (کنسرت، تئاتر و...)', value: 'entertainment-tickets', label: 'بلیط', icon: Ticket },
            { id: 'tours', name: 'تور و چارتر', value: 'entertainment-tours', label: 'تور', icon: Plane },
            { id: 'sports-fitness', name: 'ورزش و تناسب اندام', value: 'entertainment-sports-fitness', label: 'ورزش', icon: Dumbbell },
            { id: 'pets', name: 'حیوانات خانگی', value: 'entertainment-pets', label: 'حیوانات', icon: Dog },
            { id: 'musical-instruments', name: 'آلات موسیقی', value: 'entertainment-musical-instruments', label: 'موسیقی', icon: Music },
        ]
    },
     {
        id: 'social',
        name: 'اجتماعی',
        value: 'social',
        label: 'اجتماعی',
        icon: Users,
         subCategories: [
            { id: 'events', name: 'رویداد', value: 'social-events', label: 'رویداد', icon: CalendarDays,
              subCategories: [
                { id: 'cultural-artistic', name: 'فرهنگی و هنری', value: 'social-events-cultural-artistic', label: 'فرهنگی', icon: Palette },
                { id: 'conference', name: 'همایش و کنفرانس', value: 'social-events-conference', label: 'همایش', icon: Presentation },
                { id: 'sporting', name: 'ورزشی', value: 'social-events-sporting', label: 'ورزشی', icon: Trophy },
              ]
            },
            { id: 'volunteering', name: 'داوطلبانه', value: 'social-volunteering', label: 'داوطلبانه', icon: HeartHandshake },
            { id: 'lost-found', name: 'گم‌شده‌ها و پیدا‌شده‌ها', value: 'social-lost-found', label: 'گم‌شده‌ها', icon: Search },
        ]
    },
    {
        id: 'jobs',
        name: 'استخدام و کاریابی',
        value: 'jobs',
        label: 'استخدام',
        icon: Briefcase,
         subCategories: [
            { id: 'admin-management', name: 'اداری و مدیریت', value: 'jobs-admin-management', label: 'اداری', icon: Briefcase },
            { id: 'it', name: 'فناوری اطلاعات و اینترنت', value: 'jobs-it', label: 'فناوری اطلاعات', icon: Laptop },
            { id: 'finance-legal', name: 'مالی و حقوقی', value: 'jobs-finance-legal', label: 'مالی و حقوقی', icon: Landmark },
            { id: 'marketing-sales', name: 'بازاریابی و فروش', value: 'jobs-marketing-sales', label: 'بازاریابی', icon: TrendingUp },
            { id: 'engineering', name: 'فنی و مهندسی', value: 'jobs-engineering', label: 'فنی و مهندسی', icon: HardHat },
            { id: 'art-media', name: 'هنر و رسانه', value: 'jobs-art-media', label: 'هنر و رسانه', icon: Palette },
            { id: 'health-beauty', name: 'درمانی، زیبایی و بهداشتی', value: 'jobs-health-beauty', label: 'درمانی و زیبایی', icon: HeartPulse },
        ]
    },
];

export const ALL_CATEGORIES = addParentValue(ALL_CATEGORIES_UNPROCESSED);


// --- Helper Functions ---

// Flatten the categories array for easier lookup
const flattenCategories = (categories: Category[]): Category[] => {
  let flat: Category[] = [];
  for (const category of categories) {
    flat.push(category);
    if (category.subCategories) {
      flat = flat.concat(flattenCategories(category.subCategories));
    }
  }
  return flat;
};

const FLAT_CATEGORIES = flattenCategories(ALL_CATEGORIES);

export const getCategoryByValue = (value: string | null | undefined): Category | undefined => {
  if (!value) return undefined;
  return FLAT_CATEGORIES.find(c => c.value === value);
};

export const getCategoryIcon = (value: string | null | undefined) => {
    const category = getCategoryByValue(value);
    return category?.icon || Dices;
};
