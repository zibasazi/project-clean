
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
  specificFields?: FormFieldDefinition[];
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
        ],
      },
      {
        value: 'mortgage_rent',
        label: 'رهن و اجاره آپارتمان/خانه',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: سعادت آباد، مرکز شهر' },
          { name: 'mortgageAmount', label: 'مبلغ رهن (تومان)', type: 'text', placeholder: 'مثلاً: ۵۰۰,۰۰۰,۰۰۰ یا توافقی' },
          { name: 'rentAmount', label: 'مبلغ اجاره ماهانه (تومان)', type: 'text', placeholder: 'مثلاً: ۱۰,۰۰۰,۰۰۰ یا توافقی' },
        ],
      },
      {
        value: 'land_purchase',
        label: 'خرید زمین/کلنگی',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: شمال، لواسان' },
        ],
      },
      {
        value: 'commercial_purchase_rent',
        label: 'خرید/اجاره تجاری و اداری',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: ونک، جردن' },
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
          { name: 'desiredBrand', label: 'برند مدنظر', type: 'text', placeholder: 'مثلاً: سامسونگ، اپل' },
          { name: 'desiredModel', label: 'مدل مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: Galaxy S23, iPhone 14 Pro' },
          { name: 'minimumStorage', label: 'حداقل حافظه داخلی (گیگابایت - اختیاری)', type: 'number', placeholder: 'مثلاً: 128' },
        ]
      },
      { value: 'computer_laptop', label: 'کامپیوتر و لپ‌تاپ' },
      { value: 'home_appliances', label: 'صوتی و تصویری و لوازم خانگی برقی' },
      { value: 'game_console', label: 'کنسول بازی' },
    ],
  },
  {
    value: 'services',
    label: 'خدمات',
    subCategories: [
      { value: 'educational', label: 'آموزشی' },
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
