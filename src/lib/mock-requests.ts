
export type MockRequest = {
  id: string;
  userName: string;
  avatarFallback: string;
  avatarImage?: string;
  dataAiHint?: string;
  category: string;
  description: string;
  timestamp: string; // Should be ISO string for consistent sorting
  isOwnRequest?: boolean;
  location: string; // Added location field
  isBookmarked?: boolean;
  jumps?: number;
};

export const MOCK_REQUESTS: MockRequest[] = [
  {
    id: '1',
    userName: 'سارا احمدی',
    avatarFallback: 'سا',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'woman portrait',
    category: 'املاک > رهن و اجاره آپارتمان/خانه',
    description: 'نیازمند آپارتمان دو خوابه، حداقل ۸۰ متر در محدوده ونک یا جردن هستم. بودجه رهن تا ۵۰۰ میلیون و اجاره تا ۱۵ میلیون تومان.',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
    isOwnRequest: false,
    location: 'تهران',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '2',
    userName: 'علی رضایی',
    avatarFallback: 'عر',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'man portrait',
    category: 'وسایل نقلیه > خرید خودرو',
    description: 'خریدار پژو ۲۰۷ مدل ۹۹ یا ۱۴۰۰ سفید رنگ، کارکرد زیر ۵۰ هزار کیلومتر، بدون رنگ و خط و خش. لطفا فقط مصرف کننده تماس بگیرد.',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 90 minutes ago
    isOwnRequest: false,
    location: 'مشهد',
    isBookmarked: true,
    jumps: 8,
  },
  {
    id: '3',
    userName: 'مرکز خدماتی نوین',
    avatarFallback: 'مخ',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'office building',
    category: 'خدمات > فنی و مهندسی',
    description: 'به یک نفر متخصص لوله‌کشی آب و فاضلاب جهت همکاری در پروژه ساختمانی نیازمندیم. دارای حداقل ۵ سال سابقه کار مرتبط.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 60 minutes ago
    isOwnRequest: false,
    location: 'اصفهان',
    isBookmarked: false,
    jumps: 0,
  },
   {
    id: '4',
    userName: 'فروشگاه موبایل مرکزی',
    avatarFallback: 'فم',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'storefront electronics',
    category: 'لوازم الکترونیکی > موبایل و تبلت',
    description: 'درخواست خرید عمده گوشی موبایل سامسونگ A54 و A34 به تعداد بالا. لطفا همکاران واردکننده قیمت و شرایط خود را اعلام نمایند.',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
    isOwnRequest: false,
    location: 'تهران',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '5',
    userName: 'آموزشگاه زبان آوا',
    avatarFallback: 'آز',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'books library',
    category: 'خدمات > آموزشی',
    description: 'نیازمند مدرس زبان انگلیسی خانم، با سابقه تدریس آیلتس، برای همکاری در شیفت عصر هستیم. رزومه خود را ارسال کنید.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    isOwnRequest: false,
    location: 'مشهد',
    isBookmarked: true,
    jumps: 0,
  },
  {
    id: '6',
    userName: 'مینا کاظمی',
    avatarFallback: 'مک',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'woman smile',
    category: 'مربوط به خانه و آشپزخانه > مبلمان و لوازم چوبی',
    description: 'درخواست خرید مبلمان راحتی ۷ نفره، سبک مدرن، رنگ طوسی یا کرم. حداکثر بودجه ۴۰ میلیون تومان.',
    timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), // 20 minutes ago
    isOwnRequest: false,
    location: 'شیراز',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '7',
    userName: 'شرکت حمل و نقل سریع',
    avatarFallback: 'شح',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'delivery truck',
    category: 'خدمات > حمل و نقل و اسباب‌کشی',
    description: 'نیاز فوری به وانت بار مسقف برای اسباب کشی از محدوده پونک به مرکز شهر. تاریخ: فردا صبح.',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
    isOwnRequest: false,
    location: 'تهران',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '8',
    userName: 'آقای محمدی',
    avatarFallback: 'آم',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'man thinking',
    category: 'لوازم شخصی > کتاب، لوازم التحریر و هنری',
    description: 'درخواست کتاب "صد سال تنهایی" چاپ اصلی یا ترجمه معتبر. لطفا اگر موجود دارید اطلاع دهید.',
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), // 10 minutes ago
    isOwnRequest: false,
    location: 'مشهد',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '9',
    userName: 'استودیو عکاسی پرتو',
    avatarFallback: 'اع',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'camera lens',
    category: 'خدمات > مراسم و پذیرایی',
    description: 'نیازمند عکاس و فیلمبردار حرفه‌ای برای پوشش مراسم عقد و عروسی. ارائه نمونه کار الزامی است.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 minutes ago
    isOwnRequest: false,
    location: 'اصفهان',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '10',
    userName: 'فاطمه حسینی',
    avatarFallback: 'فح',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'woman professional',
    category: 'استخدام و کاریابی > اداری و مدیریت',
    description: 'به یک پرستار کودک خانم، با تجربه و صبور، برای نگهداری از کودک ۲ ساله در منزل نیازمندیم. محدوده نیاوران.',
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), // 2 minutes ago
    isOwnRequest: false,
    location: 'تهران',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '11',
    userName: 'گیم نت کهکشان',
    avatarFallback: 'گک',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'game controller',
    category: 'لوازم الکترونیکی > کنسول بازی و لوازم جانبی',
    description: 'خریدار تعداد ۵ عدد دسته بازی PS5 کارکرده و سالم. قیمت منصفانه.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
    isOwnRequest: false,
    location: 'مشهد',
    isBookmarked: false,
    jumps: 0,
  },
  {
    id: '12',
    userName: 'باغچه سبزیجات ارگانیک',
    avatarFallback: 'بس',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'vegetable garden',
    category: 'خدمات > نظافت و باغبانی',
    description: 'نیاز به باغبان ماهر برای رسیدگی هفتگی به باغچه سبزیجات ارگانیک در منطقه لواسان. کوددهی و سمپاشی ارگانیک.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
    isOwnRequest: false,
    location: 'تهران',
    isBookmarked: false,
    jumps: 0,
  }
];
