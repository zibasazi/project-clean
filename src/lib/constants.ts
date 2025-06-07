
import type * as z from 'zod';

export type FormFieldDefinition = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: z.ZodTypeAny;
};

export type SubCategory = {
  value: string;
  label: string;
  specificFields?: FormFieldDefinition[];
};

export type Category = {
  value: string;
  label: string;
  subCategories?: SubCategory[];
  specificFields?: FormFieldDefinition[]; // For categories without subcategories or general fields
};

export const CATEGORIES: Category[] = [
  {
    value: 'real_estate',
    label: 'املاک',
    subCategories: [
      {
        value: 'apartment_purchase',
        label: 'خرید آپارتمان',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: سعادت آباد، مرکز شهر' },
          { name: 'minAreaSize', label: 'حداقل متراژ (متر مربع - اختیاری)', type: 'number', placeholder: 'مثلاً: 70' },
          { name: 'numberOfRooms', label: 'تعداد اتاق خواب (اختیاری)', type: 'select', options: [{value: '0', label: 'بدون اتاق'}, {value: '1', label: 'یک'}, {value: '2', label: 'دو'}, {value: '3', label: 'سه'}, {value: '4', label: 'چهار و بیشتر'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'mortgage_rent',
        label: 'رهن و اجاره آپارتمان/خانه',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: سعادت آباد، مرکز شهر' },
          { name: 'mortgageAmount', label: 'مبلغ رهن (تومان)', type: 'text', placeholder: 'مثلاً: ۵۰۰,۰۰۰,۰۰۰ یا توافقی' },
          { name: 'rentAmount', label: 'مبلغ اجاره ماهانه (تومان)', type: 'text', placeholder: 'مثلاً: ۱۰,۰۰۰,۰۰۰ یا توافقی' },
          { name: 'minAreaSizeRent', label: 'حداقل متراژ (متر مربع - اختیاری)', type: 'number', placeholder: 'مثلاً: 70' },
          { name: 'numberOfRoomsRent', label: 'تعداد اتاق خواب (اختیاری)', type: 'select', options: [{value: '0', label: 'بدون اتاق'}, {value: '1', label: 'یک'}, {value: '2', label: 'دو'}, {value: '3', label: 'سه'}, {value: '4', label: 'چهار و بیشتر'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'land_purchase',
        label: 'خرید زمین/کلنگی',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: شمال، لواسان' },
          { name: 'landUsage', label: 'نوع کاربری (اختیاری)', type: 'text', placeholder: 'مسکونی، تجاری، کشاورزی و ...' },
        ],
      },
      {
        value: 'commercial_purchase_rent',
        label: 'خرید/اجاره تجاری و اداری',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: ونک، جردن' },
          { name: 'commercialType', label: 'نوع ملک تجاری (دفتر کار، مغازه و ... - اختیاری)', type: 'text', placeholder: 'مثلاً: دفتر کار، مغازه' },
        ],
      },
    ],
  },
  {
    value: 'electronics',
    label: 'لوازم الکترونیکی',
    subCategories: [
      {
        value: 'mobile_tablet',
        label: 'موبایل و تبلت',
        specificFields: [
          { name: 'desiredBrand', label: 'برند مدنظر', type: 'text', placeholder: 'مثلاً: سامسونگ، اپل، شیائومی' },
          { name: 'desiredModel', label: 'مدل مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: Galaxy S23, iPhone 14 Pro' },
          { name: 'minimumStorage', label: 'حداقل حافظه داخلی (گیگابایت - اختیاری)', type: 'number', placeholder: 'مثلاً: 128' },
          { name: 'condition', label: 'وضعیت کالا (اختیاری)', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used', label: 'کارکرده در حد نو'}, {value: 'parts', label: 'قطعات/اوراقی'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'computer_laptop', 
        label: 'کامپیوتر و لپ‌تاپ',
        specificFields: [
          { name: 'computerType', label: 'نوع دستگاه', type: 'select', options: [{value: 'laptop', label: 'لپ‌تاپ'}, {value: 'desktop', label: 'کامپیوتر رومیزی (کیس کامل)'}, {value: 'all_in_one', label: 'آل این وان'}, {value: 'parts', label: 'قطعات'}], placeholder: 'انتخاب کنید...' },
          { name: 'pcBrand', label: 'برند (اختیاری)', type: 'text', placeholder: 'مثلاً: ایسوس، لنوو، اپل' },
          { name: 'minRam', label: 'حداقل RAM (گیگابایت - اختیاری)', type: 'number', placeholder: 'مثلاً: 8' },
          { name: 'processorFamily', label: 'خانواده پردازنده (اختیاری)', type: 'text', placeholder: 'مثلاً: Core i5, Ryzen 7' },
        ]
      },
      { value: 'home_appliances', label: 'صوتی و تصویری و لوازم خانگی برقی' },
      { value: 'game_console', label: 'کنسول بازی' },
    ],
  },
  {
    value: 'services',
    label: 'خدمات',
    subCategories: [
      { 
        value: 'educational', 
        label: 'آموزشی',
        specificFields: [
          { name: 'subjectNeeded', label: 'موضوع آموزش مورد نیاز', type: 'text', placeholder: 'مثلاً: زبان انگلیسی، ریاضی، برنامه‌نویسی پایتون' },
          { name: 'educationLevel', label: 'سطح آموزش (اختیاری)', type: 'select', options: [{value: 'beginner', label: 'مقدماتی'}, {value: 'intermediate', label: 'متوسط'}, {value: 'advanced', label: 'پیشرفته'}], placeholder: 'انتخاب کنید...' },
          { name: 'preferredTime', label: 'زمان برگزاری کلاس (اختیاری)', type: 'text', placeholder: 'مثلاً: بعد از ظهرها، آخر هفته' },
        ]
      },
      { value: 'technical_engineering', label: 'فنی و مهندسی' },
      { value: 'cleaning_gardening', label: 'نظافت و باغبانی' },
      { value: 'transportation', label: 'حمل و نقل' },
      { value: 'repair_maintenance', label: 'تعمیرات و نگهداری' },
    ],
  },
  {
    value: 'vehicles',
    label: 'وسایل نقلیه',
    subCategories: [
      {
        value: 'car_purchase',
        label: 'خرید خودرو',
        specificFields: [
          { name: 'desiredCarBrand', label: 'برند خودروی مدنظر', type: 'text', placeholder: 'مثلاً: ایران خودرو، سایپا، BMW' },
          { name: 'desiredCarModel', label: 'مدل خودروی مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: پژو پارس، تیبا، X3' },
          { name: 'maxMileage', label: 'حداکثر کارکرد (کیلومتر - اختیاری)', type: 'number', placeholder: 'مثلاً: 50000' },
          { name: 'minManufactureYear', label: 'سال ساخت (از - اختیاری)', type: 'number', placeholder: 'مثلاً: 1398' },
          { name: 'carColor', label: 'رنگ خودرو (اختیاری)', type: 'text', placeholder: 'مثلاً: سفید، مشکی، نقره‌ای' },
        ]
      },
      { value: 'motorcycle_purchase', label: 'خرید موتور سیکلت' },
      { value: 'car_parts', label: 'قطعات یدکی خودرو' },
    ],
  },
  {
    value: 'personal_items',
    label: 'لوازم شخصی',
    subCategories: [
        { value: 'clothing_accessories', label: 'پوشاک و اکسسوری' },
        { value: 'books_stationery', label: 'کتاب و لوازم التحریر' },
        { value: 'musical_instruments', label: 'آلات موسیقی' },
    ],
  }
];

    