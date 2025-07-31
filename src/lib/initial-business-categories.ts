
export type CategoryTrait = {
  id: string;
  name: string;
  type: 'text' | 'number' | 'tags' | 'gallery';
  description?: string;
};

export type BusinessCategorySeed = {
  name: string;
  slug: string;
  description?: string;
  subCategories?: BusinessCategorySeed[];
  traits?: CategoryTrait[];
};

export const initialBusinessCategories: BusinessCategorySeed[] = [
  {
    name: 'غذا و نوشیدنی',
    slug: 'food-and-drink',
    subCategories: [
      {
        name: 'رستوران',
        slug: 'restaurant',
        traits: [
          { id: 'cuisine', name: 'نوع غذا', type: 'tags', description: 'مثلا: ایرانی، ایتالیایی، فست فود' },
          { id: 'hours', name: 'ساعات کاری', type: 'text', description: 'مثلا: ۱۲ ظهر تا ۱۱ شب' },
          { id: 'reservation', name: 'امکان رزرو', type: 'tags', description: 'دارد / ندارد' },
          { id: 'gallery', name: 'گالری تصاویر', type: 'gallery' },
        ]
      },
      { name: 'کافی شاپ', slug: 'coffee-shop' },
      { name: 'فست فود', slug: 'fast-food' },
      { name: 'نانوایی و قنادی', slug: 'bakery-confectionery' },
    ],
  },
  {
    name: 'خرید و خرده فروشی',
    slug: 'shopping-retail',
    subCategories: [
      { name: 'پوشاک و مد', slug: 'fashion-apparel' },
      { name: 'سوپرمارکت و هایپرمارکت', slug: 'supermarket' },
      { name: 'لوازم الکترونیکی', slug: 'electronics-store' },
      { name: 'لوازم خانگی', slug: 'home-goods' },
      { name: 'کتاب و لوازم التحریر', slug: 'bookstore' },
    ],
  },
  {
    name: 'خدمات حرفه‌ای و تجاری',
    slug: 'professional-services',
    subCategories: [
      { name: 'خدمات حقوقی و وکالت', slug: 'legal-services' },
      { name: 'حسابداری و مالی', slug: 'accounting-finance' },
      { name: 'بازاریابی و تبلیغات', slug: 'marketing-advertising' },
      { name: 'فناوری اطلاعات و نرم‌افزار', slug: 'it-software' },
    ],
  },
  {
    name: 'سلامت و پزشکی',
    slug: 'health-medical',
    subCategories: [
      {
        name: 'پزشک عمومی و متخصص',
        slug: 'physician',
        traits: [
          { id: 'specialty', name: 'تخصص', type: 'text', description: 'مثلا: قلب و عروق، پوست و مو' },
          { id: 'insurance', name: 'بیمه‌های طرف قرارداد', type: 'tags' },
        ],
      },
      { name: 'دندانپزشکی', slug: 'dentist' },
      { name: 'داروخانه', slug: 'pharmacy' },
      { name: 'کلینیک و بیمارستان', slug: 'clinic-hospital' },
    ],
  },
  {
    name: 'زیبایی و آرایشی',
    slug: 'beauty-cosmetics',
    subCategories: [
      { name: 'آرایشگاه مردانه', slug: 'barbershop' },
      { name: 'سالن زیبایی بانوان', slug: 'beauty-salon' },
      { name: 'فروشگاه لوازم آرایشی', slug: 'cosmetics-store' },
    ],
  },
  {
    name: 'تعمیرات و نگهداری',
    slug: 'repairs-maintenance',
    subCategories: [
      { name: 'تعمیرگاه خودرو', slug: 'auto-repair' },
      { name: 'تعمیرات لوازم خانگی', slug: 'appliance-repair' },
      { name: 'خدمات لوله‌کشی و تاسیسات', slug: 'plumbing' },
      { name: 'خدمات نظافت', slug: 'cleaning-services' },
    ],
  },
  {
    name: 'آموزش',
    slug: 'education',
    subCategories: [
      { name: 'آموزشگاه زبان', slug: 'language-school' },
      { name: 'آموزشگاه موسیقی', slug: 'music-school' },
      { name: 'آموزشگاه کنکور و تقویتی', slug: 'tutoring-center' },
      { name: 'مدارس', slug: 'school' },
    ],
  },
  {
    name: 'ورزش و تندرستی',
    slug: 'sports-fitness',
    subCategories: [
      { name: 'باشگاه بدنسازی', slug: 'gym' },
      { name: 'مجموعه ورزشی', slug: 'sports-complex' },
      { name: 'فروشگاه لوازم ورزشی', slug: 'sports-goods-store' },
    ],
  },
  {
    name: 'هنر و سرگرمی',
    slug: 'arts-entertainment',
    subCategories: [
      { name: 'سینما و تئاتر', slug: 'cinema-theater' },
      { name: 'گالری هنری', slug: 'art-gallery' },
      { name: 'مراکز تفریحی و بازی', slug: 'recreation-center' },
    ],
  },
];
