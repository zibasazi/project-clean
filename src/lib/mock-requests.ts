
export type MockRequest = {
  id: string;
  userName: string;
  avatarFallback: string;
  avatarImage?: string;
  category: string;
  description: string;
  timestamp: string;
  isOwnRequest?: boolean; // For potential future use if user sends requests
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
    timestamp: '۱۰:۳۰ صبح',
  },
  {
    id: '2',
    userName: 'علی رضایی',
    avatarFallback: 'عر',
    category: 'وسایل نقلیه > خرید خودرو',
    description: 'خریدار پژو ۲۰۷ مدل ۹۹ یا ۱۴۰۰ سفید رنگ، کارکرد زیر ۵۰ هزار کیلومتر، بدون رنگ و خط و خش. لطفا فقط مصرف کننده تماس بگیرد.',
    timestamp: '۱۱:۱۵ صبح',
  },
  {
    id: '3',
    userName: 'مرکز خدماتی نوین',
    avatarFallback: 'مخ',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'office building',
    category: 'خدمات > فنی و مهندسی',
    description: 'به یک نفر متخصص لوله‌کشی آب و فاضلاب جهت همکاری در پروژه ساختمانی نیازمندیم. دارای حداقل ۵ سال سابقه کار مرتبط.',
    timestamp: '۱۲:۰۰ ظهر',
    isOwnRequest: false, 
  },
   {
    id: '4',
    userName: 'فروشگاه موبایل مرکزی',
    avatarFallback: 'فم',
    category: 'لوازم الکترونیکی > موبایل و تبلت',
    description: 'درخواست خرید عمده گوشی موبایل سامسونگ A54 و A34 به تعداد بالا. لطفا همکاران واردکننده قیمت و شرایط خود را اعلام نمایند.',
    timestamp: '۱:۴۵ بعد از ظهر',
  },
  {
    id: '5',
    userName: 'آموزشگاه زبان آوا',
    avatarFallback: 'آز',
    avatarImage: 'https://placehold.co/100x100.png',
    dataAiHint: 'books library',
    category: 'خدمات > آموزشی',
    description: 'نیازمند مدرس زبان انگلیسی خانم، با سابقه تدریس آیلتس، برای همکاری در شیفت عصر هستیم. رزومه خود را ارسال کنید.',
    timestamp: '۲:۲۰ بعد از ظهر',
  },
  {
    id: '6',
    userName: 'مینا کاظمی',
    avatarFallback: 'مک',
    category: 'مربوط به خانه و آشپزخانه > مبلمان و لوازم چوبی',
    description: 'درخواست خرید مبلمان راحتی ۷ نفره، سبک مدرن، رنگ طوسی یا کرم. حداکثر بودجه ۴۰ میلیون تومان.',
    timestamp: '۳:۰۰ بعد از ظهر',
  }
];
