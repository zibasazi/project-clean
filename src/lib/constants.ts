export type SubCategory = {
  value: string;
  label: string;
};

export type Category = {
  value: string;
  label: string;
  subCategories?: SubCategory[];
};

export const CATEGORIES: Category[] = [
  {
    value: 'real_estate',
    label: 'املاک',
    subCategories: [
      { value: 'apartment_purchase', label: 'خرید آپارتمان' },
      { value: 'mortgage_rent', label: 'رهن و اجاره آپارتمان/خانه' },
      { value: 'land_purchase', label: 'خرید زمین/کلنگی' },
      { value: 'commercial_purchase_rent', label: 'خرید/اجاره تجاری و اداری' },
    ],
  },
  {
    value: 'electronics',
    label: 'لوازم الکترونیکی',
    subCategories: [
      { value: 'mobile_tablet', label: 'موبایل و تبلت' },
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
      { value: 'car_purchase', label: 'خرید خودرو' },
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
