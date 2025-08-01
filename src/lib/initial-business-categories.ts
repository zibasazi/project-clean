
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
          { id: 'cuisine', name: 'نوع غذا', type: 'tags', description: 'مثلا: ایرانی، ایتالیایی، فست فود، دریایی' },
          { id: 'special_diets', name: 'رژیم‌های خاص', type: 'tags', description: 'مثلا: گیاهی، وگان، بدون گلوتن' },
          { id: 'price_range', name: 'محدوده قیمت', type: 'tags', description: 'اقتصادی، متوسط، گران' },
          { id: 'gallery', name: 'گالری تصاویر', type: 'gallery', description: 'عکس از محیط و غذاها' },
        ]
      },
      { name: 'کافی شاپ', slug: 'coffee-shop', traits: [
          { id: 'has_wifi', name: 'اینترنت بی‌سیم', type: 'tags', description: 'دارد / ندارد' },
          { id: 'good_for_work', name: 'مناسب برای کار', type: 'tags', description: 'دارد / ندارد' },
          { id: 'gallery', name: 'گالری تصاویر', type: 'gallery' },
      ]},
      { name: 'فست فود و پیتزا', slug: 'fast-food' },
      { name: 'نانوایی و قنادی', slug: 'bakery-confectionery' },
      { name: 'آبمیوه و بستنی', slug: 'juice-ice-cream' },
      { name: 'تهیه غذا (کترینگ)', slug: 'catering' },
    ],
  },
  {
    name: 'خرید و خرده فروشی',
    slug: 'shopping-retail',
    subCategories: [
      { name: 'پوشاک، کیف و کفش', slug: 'fashion-apparel' },
      { name: 'سوپرمارکت و هایپرمارکت', slug: 'supermarket' },
      { name: 'لوازم الکترونیکی', slug: 'electronics-store' },
      { name: 'لوازم خانگی', slug: 'home-goods' },
      { name: 'کتاب و لوازم التحریر', slug: 'bookstore' },
      { name: 'طلا و جواهرات', slug: 'jewelry' },
      { name: 'مبلمان و دکوراسیون', slug: 'furniture-decor' },
      { name: 'گل و گیاه', slug: 'flowers-plants' },
    ],
  },
  {
    name: 'سلامت و پزشکی',
    slug: 'health-medical',
    subCategories: [
      {
        name: 'پزشکان',
        slug: 'physicians',
        traits: [
          { id: 'specialty', name: 'تخصص', type: 'text', description: 'مثلا: قلب و عروق، پوست و مو، اطفال' },
          { id: 'insurance', name: 'بیمه‌های طرف قرارداد', type: 'tags', description: 'مثلا: تامین اجتماعی، خدمات درمانی، ایران' },
          { id: 'online_appointment', name: 'نوبت‌دهی آنلاین', type: 'tags', description: 'دارد / ندارد' },
        ],
      },
      { name: 'دندانپزشکی', slug: 'dentistry' },
      { name: 'داروخانه', slug: 'pharmacy' },
      { name: 'بیمارستان و کلینیک', slug: 'clinic-hospital' },
      { name: 'فیزیوتراپی و توانبخشی', slug: 'physiotherapy' },
      { name: 'روانشناسی و مشاوره', slug: 'psychology-counseling' },
    ],
  },
  {
    name: 'خدمات حرفه‌ای و تجاری',
    slug: 'professional-services',
    subCategories: [
      { name: 'خدمات حقوقی و وکالت', slug: 'legal-services', traits: [{ id: 'legal_specialty', name: 'حوزه تخصصی', type: 'tags', description: 'خانواده، کیفری، ثبتی' }] },
      { name: 'حسابداری و خدمات مالی', slug: 'accounting-finance' },
      { name: 'بازاریابی و تبلیغات', slug: 'marketing-advertising' },
      { name: 'طراحی وب و نرم‌افزار', slug: 'it-software' },
      { name: 'معماری و دکوراسیون داخلی', slug: 'architecture-interior-design' },
      { name: 'مشاوره مدیریت', slug: 'management-consulting' },
    ],
  },
  {
    name: 'تعمیرات و خدمات منزل',
    slug: 'repairs-home-services',
    subCategories: [
      { name: 'تعمیرگاه خودرو', slug: 'auto-repair', traits: [
          {id: 'car_brands', name: 'برندهای تخصصی', type: 'tags', description: 'ایران خودرو، سایپا، مدیران خودرو'},
          {id: 'mobile_service', name: 'خدمات سیار', type: 'tags', description: 'دارد / ندارد'},
      ]},
      { name: 'تعمیرات لوازم خانگی', slug: 'appliance-repair' },
      { name: 'نظافت منزل و محل کار', slug: 'cleaning-services' },
      { name: 'لوله‌کشی و تاسیسات', slug: 'plumbing' },
      { name: 'باربری و اسباب‌کشی', slug: 'moving-transport' },
      { name: 'باغبانی و فضای سبز', slug: 'gardening' },
    ],
  },
  {
    name: 'زیبایی و آرایشی',
    slug: 'beauty-cosmetics',
    subCategories: [
      { name: 'آرایشگاه مردانه', slug: 'barbershop' },
      { name: 'سالن زیبایی بانوان', slug: 'beauty-salon' },
      { name: 'فروشگاه لوازم آرایشی', slug: 'cosmetics-store' },
      { name: 'کلینیک پوست و مو', slug: 'skin-hair-clinic' },
    ],
  },
  {
    name: 'ورزش و تندرستی',
    slug: 'sports-fitness',
    subCategories: [
      { name: 'باشگاه بدنسازی', slug: 'gym', traits: [
        {id: 'facilities', name: 'امکانات', type: 'tags', description: 'استخر، سونا، مربی خصوصی'},
      ]},
      { name: 'مجموعه ورزشی', slug: 'sports-complex' },
      { name: 'فروشگاه لوازم ورزشی', slug: 'sports-goods-store' },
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
      { name: 'آموزشگاه رانندگی', slug: 'driving-school'},
    ],
  },
  {
    name: 'املاک و مستغلات',
    slug: 'real-estate-services',
    subCategories: [
        { name: 'آژانس املاک', slug: 'real-estate-agency', traits: [
            { id: 'expertise', name: 'تخصص', type: 'tags', description: 'مسکونی، اداری، تجاری، صنعتی' },
            { id: 'areas_covered', name: 'مناطق تحت پوشش', type: 'tags', description: 'مثلا: شمال تهران، غرب تهران' },
        ]},
        { name: 'دفتر فنی و مهندسی', slug: 'engineering-office' },
    ]
  },
  {
    name: 'هنر و سرگرمی',
    slug: 'arts-entertainment',
    subCategories: [
      { name: 'سینما و تئاتر', slug: 'cinema-theater' },
      { name: 'گالری هنری', slug: 'art-gallery' },
      { name: 'مراکز تفریحی و بازی', slug: 'recreation-center' },
      { name: 'عکاسی و فیلمبرداری', slug: 'photography-videography' },
    ],
  },
  {
    name: 'گردشگری و اقامت',
    slug: 'tourism-hospitality',
    subCategories: [
        { name: 'هتل و هتل آپارتمان', slug: 'hotel' },
        { name: 'اقامتگاه بومگردی', slug: 'ecolodge' },
        { name: 'آژانس مسافرتی', slug: 'travel-agency' },
    ]
  },
];
