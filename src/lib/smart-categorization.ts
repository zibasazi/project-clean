// Smart categorization system for demand market
export interface CategorySuggestion {
  category: string;
  subcategory: string;
  confidence: number;
  keywords: string[];
}

export interface CategorizationResult {
  primary: CategorySuggestion;
  alternatives: CategorySuggestion[];
  suggestions: string[];
}

// Keywords mapping for each category and subcategory
const categoryKeywords = {
  'real-estate': {
    'فروش مسکونی': [
      'آپارتمان', 'خانه', 'ویلا', 'فروش', 'خرید', 'مسکونی', 'خواب', 'متر', 'قیمت',
      'نیاوران', 'تجریش', 'پاسداران', 'زعفرانیه', 'دربند', 'درکه', 'ولنجک',
      'پارکینگ', 'انباری', 'آسانسور', 'بالکن', 'تراس', 'حیاط', 'باغ'
    ],
    'اجاره مسکونی': [
      'اجاره', 'رنت', 'ماهانه', 'قرارداد', 'ودیعه', 'پیش', 'اجاره‌بها',
      'کوتاه مدت', 'بلند مدت', 'سالیانه'
    ],
    'فروش تجاری': [
      'مغازه', 'دفتر', 'تجاری', 'فروشگاه', 'رستوران', 'کافه', 'سرویس',
      'پاساژ', 'مرکز خرید', 'بازار', 'خیابان', 'تجاری'
    ],
    'اجاره تجاری': [
      'اجاره مغازه', 'اجاره دفتر', 'اجاره تجاری', 'رنت تجاری'
    ],
    'زمین': [
      'زمین', 'پلاک', 'متراژ', 'متر مربع', 'سند', 'قبض', 'قبضه',
      'کشاورزی', 'مسکونی', 'تجاری', 'صنعتی'
    ],
    'ویلا': [
      'ویلا', 'باغ', 'باغچه', 'استخر', 'جکوزی', 'باربیکیو', 'گلخانه'
    ]
  },
  'automotive': {
    'فروش خودرو': [
      'ماشین', 'خودرو', 'فروش', 'خرید', 'کارکرد', 'کیلومتر', 'سال',
      'پژو', 'سمند', 'تیبا', 'دنا', 'ساینا', 'کیا', 'هیوندای', 'تویوتا',
      'بنز', 'بی‌ام‌دبلیو', 'آئودی', 'فولکس', 'رنو', 'نیسان'
    ],
    'خرید خودرو': [
      'خرید ماشین', 'خرید خودرو', 'نیاز به ماشین', 'ماشین می‌خوام'
    ],
    'اجاره خودرو': [
      'اجاره ماشین', 'رنت خودرو', 'کرایه', 'سرویس', 'تاکسی'
    ],
    'قطعات خودرو': [
      'قطعه', 'لوازم یدکی', 'تایر', 'لاستیک', 'روغن', 'فیلتر',
      'ترمز', 'کلاچ', 'موتور', 'گیربکس', 'دینام', 'استارت'
    ],
    'تعمیر خودرو': [
      'تعمیر', 'تعمیرگاه', 'مکانیک', 'سرویس', 'تعمیر ماشین'
    ]
  },
  'services': {
    'تعمیرات': [
      'تعمیر', 'تعمیرکار', 'سرویس', 'تعمیرگاه', 'مکانیک', 'برقکار',
      'لوله‌کش', 'کاشی‌کار', 'نقاش', 'گچ‌کار', 'کابینت‌ساز'
    ],
    'نظافت': [
      'نظافت', 'شستشو', 'تمیزکاری', 'خدمات نظافتی', 'کارگر نظافت',
      'شیشه‌شور', 'فرش‌شور', 'مبلمان‌شور'
    ],
    'حمل و نقل': [
      'حمل', 'انتقال', 'باربری', 'اتوبار', 'کامیون', 'وانت',
      'انتقال اثاثیه', 'جابجایی', 'حمل بار'
    ],
    'آموزش': [
      'آموزش', 'معلم', 'استاد', 'تدریس', 'کلاس', 'درس', 'مدرسه',
      'دانشگاه', 'موسسه', 'آموزشگاه'
    ],
    'طراحی': [
      'طراحی', 'طراح', 'گرافیک', 'وب‌سایت', 'لوگو', 'بروشور',
      'کاتالوگ', 'بنر', 'تابلو', 'نقاشی', 'خطاطی'
    ],
    'مشاوره': [
      'مشاوره', 'مشاور', 'راهنمایی', 'کمک', 'راهنمای', 'مشورت'
    ]
  },
  'jobs': {
    'فول‌تایم': [
      'شغل', 'کار', 'استخدام', 'فول‌تایم', 'تمام وقت', 'پروژه',
      'برنامه‌نویس', 'توسعه‌دهنده', 'طراح', 'مدیر', 'حسابدار',
      'منشی', 'فروشنده', 'مشاور', 'تحلیلگر'
    ],
    'پارت‌تایم': [
      'پارت‌تایم', 'نیمه وقت', 'پاره وقت', 'شغل نیمه وقت'
    ],
    'دورکاری': [
      'دورکاری', 'کار از خانه', 'ریموت', 'آنلاین', 'مجازی'
    ],
    'پروژه‌ای': [
      'پروژه', 'پروژه‌ای', 'موقت', 'کوتاه مدت', 'قراردادی'
    ],
    'فریلنسری': [
      'فریلنسر', 'فریلنسری', 'آزادکار', 'پروژه‌ای', 'مستقل'
    ]
  },
  'education': {
    'زبان خارجی': [
      'زبان', 'انگلیسی', 'آلمانی', 'فرانسوی', 'عربی', 'ترکی',
      'آموزش زبان', 'کلاس زبان', 'مکالمه', 'گرامر', 'تافل', 'آیلتس'
    ],
    'کامپیوتر': [
      'کامپیوتر', 'برنامه‌نویسی', 'کدنویسی', 'وب', 'اندروید', 'آی‌او‌اس',
      'پایتون', 'جاوا', 'سی‌شارپ', 'پیاچ‌پی', 'جاوااسکریپت', 'ریکت'
    ],
    'هنر': [
      'هنر', 'نقاشی', 'طراحی', 'خطاطی', 'خوشنویسی', 'مجسمه‌سازی',
      'عکاسی', 'فیلمبرداری', 'تدوین', 'انیمیشن'
    ],
    'موسیقی': [
      'موسیقی', 'آموزش موسیقی', 'ساز', 'پیانو', 'گیتار', 'ویولن',
      'تار', 'سه‌تار', 'دف', 'تمبک', 'آواز', 'خوانندگی'
    ],
    'ورزش': [
      'ورزش', 'آموزش ورزش', 'فوتبال', 'بسکتبال', 'والیبال', 'تنیس',
      'شنا', 'کوهنوردی', 'دوچرخه‌سواری', 'کیک‌بوکسینگ', 'کونگ‌فو'
    ],
    'آشپزی': [
      'آشپزی', 'آموزش آشپزی', 'پخت', 'دسر', 'کیک', 'شیرینی',
      'غذا', 'سفره‌آرایی', 'تزیین'
    ]
  },
  'mobile': {
    'فروش موبایل': [
      'موبایل', 'گوشی', 'فروش موبایل', 'خرید موبایل', 'آیفون', 'سامسونگ',
      'هواوی', 'شیائومی', 'آنر', 'اپو', 'ویوو', 'نوکیا'
    ],
    'خرید موبایل': [
      'خرید موبایل', 'نیاز به موبایل', 'گوشی می‌خوام'
    ],
    'تعمیر موبایل': [
      'تعمیر موبایل', 'تعمیر گوشی', 'تعمیرگاه موبایل', 'تعمیرکار موبایل'
    ],
    'لوازم جانبی': [
      'کیف', 'قاب', 'گلس', 'شارژر', 'کابل', 'هدست', 'اسپیکر',
      'پاوربانک', 'مموری', 'سیم‌کارت'
    ],
    'کامپیوتر': [
      'کامپیوتر', 'لپ‌تاپ', 'دسکتاپ', 'کیس', 'مانیتور', 'کیبورد',
      'ماوس', 'اسپیکر', 'هندزفری', 'وب‌کم'
    ]
  },
  'sports': {
    'باشگاه ورزشی': [
      'باشگاه', 'ورزش', 'فیتنس', 'بدنسازی', 'عضویت', 'سالن ورزش',
      'تجهیزات ورزشی', 'مربی', 'کوت', 'یوگا', 'پیلاتس'
    ],
    'تجهیزات ورزشی': [
      'تجهیزات', 'ورزشی', 'دمبل', 'هالتر', 'طناب', 'توپ', 'کفش ورزشی',
      'لباس ورزشی', 'مچ‌بند', 'کمربند'
    ],
    'تور و سفر': [
      'تور', 'سفر', 'مسافرت', 'کوهنوردی', 'کمپینگ', 'پیک‌نیک',
      'تفریح', 'گردش', 'بازدید', 'مکان‌های دیدنی'
    ],
    'تفریحات': [
      'تفریح', 'سرگرمی', 'بازی', 'پارک', 'سینما', 'تئاتر',
      'کنسرت', 'نمایشگاه', 'جشنواره'
    ],
    'ورزش‌های گروهی': [
      'فوتبال', 'بسکتبال', 'والیبال', 'تنیس', 'بدمینتون', 'پینگ‌پنگ',
      'گروهی', 'تیم', 'مسابقه', 'لیگ'
    ]
  },
  'home-appliances': {
    'یخچال و فریزر': [
      'یخچال', 'فریزر', 'ساید بای ساید', 'دوقلو', 'سامسونگ', 'ال‌جی',
      'بوش', 'سیمنس', 'توشیبا', 'شارپ'
    ],
    'ماشین لباسشویی': [
      'ماشین لباسشویی', 'لباسشویی', 'سامسونگ', 'ال‌جی', 'بوش', 'سیمنس'
    ],
    'تلویزیون': [
      'تلویزیون', 'تی‌وی', 'سامسونگ', 'ال‌جی', 'سونی', 'پاناسونیک',
      'ال‌سی‌دی', 'ال‌ای‌دی', 'کیو‌ال‌ای‌دی', 'او‌ال‌ای‌دی'
    ],
    'مبلمان': [
      'مبلمان', 'مبل', 'صندلی', 'میز', 'کمد', 'قفسه', 'تخت',
      'کابینت', 'کابینت آشپزخانه', 'کابینت دیواری'
    ],
    'دکوراسیون': [
      'دکوراسیون', 'تزیین', 'آراستن', 'پرده', 'فرش', 'تابلو',
      'گلدان', 'شمع', 'لامپ', 'چراغ'
    ]
  }
};

// Function to calculate keyword matches
function calculateKeywordMatches(text: string, keywords: string[]): number {
  const textLower = text.toLowerCase();
  let matches = 0;
  
  for (const keyword of keywords) {
    if (textLower.includes(keyword.toLowerCase())) {
      matches++;
    }
  }
  
  return matches;
}

// Function to suggest category based on text content
export function suggestCategory(title: string, description: string): CategorizationResult {
  const fullText = `${title} ${description}`.toLowerCase();
  const suggestions: CategorySuggestion[] = [];
  
  // Analyze each category and subcategory
  for (const [category, subcategories] of Object.entries(categoryKeywords)) {
    for (const [subcategory, keywords] of Object.entries(subcategories)) {
      const matches = calculateKeywordMatches(fullText, keywords);
      const confidence = Math.min(matches / keywords.length, 1);
      
      if (matches > 0) {
        suggestions.push({
          category,
          subcategory,
          confidence,
          keywords: keywords.filter(keyword => 
            fullText.includes(keyword.toLowerCase())
          )
        });
      }
    }
  }
  
  // Sort by confidence
  suggestions.sort((a, b) => b.confidence - a.confidence);
  
  // Get primary suggestion
  const primary = suggestions[0] || {
    category: 'services',
    subcategory: 'مشاوره',
    confidence: 0,
    keywords: []
  };
  
  // Get alternatives (top 3 excluding primary)
  const alternatives = suggestions.slice(1, 4);
  
  // Generate suggestions for better categorization
  const suggestionsList: string[] = [];
  
  if (primary.confidence < 0.3) {
    suggestionsList.push('لطفاً توضیحات بیشتری در مورد نیازمندی خود ارائه دهید');
    suggestionsList.push('استفاده از کلمات کلیدی مرتبط می‌تواند کمک کند');
  }
  
  if (primary.confidence > 0.7) {
    suggestionsList.push('دسته‌بندی پیشنهادی با اطمینان بالا انتخاب شده است');
  }
  
  return {
    primary,
    alternatives,
    suggestions: suggestionsList
  };
}

// Function to get category display name
export function getCategoryDisplayName(category: string, subcategory: string): string {
  const categoryNames: Record<string, string> = {
    'real-estate': 'املاک و مستغلات',
    'automotive': 'خودرو',
    'services': 'خدمات',
    'jobs': 'شغل و استخدام',
    'education': 'آموزش',
    'mobile': 'موبایل و تکنولوژی',
    'sports': 'ورزش و تفریح',
    'home-appliances': 'لوازم خانگی'
  };
  
  return `${categoryNames[category] || category} / ${subcategory}`;
}

// Function to validate category selection
export function validateCategorySelection(
  selectedCategory: string, 
  selectedSubcategory: string, 
  title: string, 
  description: string
): { isValid: boolean; suggestion?: CategorizationResult } {
  const suggestion = suggestCategory(title, description);
  
  // Check if selected category matches suggestion
  const isMatching = suggestion.primary.category === selectedCategory && 
                    suggestion.primary.subcategory === selectedSubcategory;
  
  return {
    isValid: isMatching || suggestion.primary.confidence < 0.5,
    suggestion: !isMatching && suggestion.primary.confidence > 0.5 ? suggestion : undefined
  };
}
