
import type * as z from 'zod';

export type FormFieldDefinition = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea'; // Added textarea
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

const SHARED_EMPLOYMENT_FIELDS: FormFieldDefinition[] = [
  { name: 'jobTitleSought', label: 'عنوان شغلی یا تخصص مورد نیاز', type: 'text', placeholder: 'مثلاً: کارشناس اداری، برنامه‌نویس، راننده' },
  { name: 'experienceLevelSought', label: 'سطح تجربه مورد نیاز (اختیاری)', type: 'select', options: [{value: 'entry_level', label: 'مبتدی/بدون سابقه'}, {value: 'junior', label: 'کم سابقه (۱-۲ سال)'}, {value: 'mid_level', label: 'با سابقه (۳-۵ سال)'}, {value: 'senior_level', label: 'ارشد (بیش از ۵ سال)'}, {value: 'any_experience', label: 'فرقی نمی‌کند'}], placeholder: 'انتخاب کنید...' },
  { name: 'employmentTypeSought', label: 'نوع همکاری', type: 'select', options: [{value: 'full_time', label: 'تمام وقت'}, {value: 'part_time', label: 'پاره وقت'}, {value: 'project_based', label: 'پروژه‌ای/قراردادی'}, {value: 'internship', label: 'کارآموزی'}, {value: 'remote', label: 'دورکاری'}, {value: 'flexible_employment', label: 'توافقی/فرقی ندارد'}], placeholder: 'انتخاب کنید...' },
  { name: 'skillsRequiredSought', label: 'مهارت‌های کلیدی مورد نیاز (اختیاری)', type: 'textarea', placeholder: 'مهارت‌های خاصی که فرد باید داشته باشد را لیست کنید (مثلاً: تسلط به Office، آشنایی با Photoshop، گواهینامه پایه یک)' },
  { name: 'workLocationSought', label: 'محل کار (اختیاری)', type: 'text', placeholder: 'مثلاً: دفتر شرکت در مرکز شهر، دورکاری، محدوده ونک' },
];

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
          { name: 'landUsage', label: 'نوع کاربری (اختیاری)', type: 'select', options: [{value: 'residential', label: 'مسکونی'}, {value: 'commercial', label: 'تجاری'}, {value: 'agricultural', label: 'کشاورزی'}, {value: 'industrial', label: 'صنعتی'}, {value: 'other', label: 'سایر'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'commercial_purchase_rent',
        label: 'خرید/اجاره تجاری و اداری',
        specificFields: [
          { name: 'area', label: 'منطقه', type: 'text', placeholder: 'مثلاً: ونک، جردن' },
          { name: 'commercialType', label: 'نوع ملک تجاری (اختیاری)', type: 'select', options: [{value: 'office', label: 'دفتر کار/اتاق اداری'}, {value: 'shop', label: 'مغازه/غرفه'}, {value: 'industrial_workshop', label: 'کارگاه/سوله صنعتی'}, {value: 'other', label: 'سایر'}], placeholder: 'انتخاب کنید...' },
        ],
      },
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
      {
        value: 'motorcycle_purchase',
        label: 'خرید موتور سیکلت',
        specificFields: [
          { name: 'motorcycleBrand', label: 'برند موتورسیکلت مدنظر', type: 'text', placeholder: 'مثلاً: هوندا، یاماها، باجاج' },
          { name: 'motorcycleModel', label: 'مدل موتورسیکلت (اختیاری)', type: 'text', placeholder: 'مثلاً: کلیک، پالس، ADV' },
          { name: 'maxMileageMotor', label: 'حداکثر کارکرد (کیلومتر - اختیاری)', type: 'number', placeholder: 'مثلاً: 10000' },
          { name: 'minManufactureYearMotor', label: 'سال ساخت (از - اختیاری)', type: 'number', placeholder: 'مثلاً: 1400' },
          { name: 'motorcycleType', label: 'نوع موتورسیکلت (اختیاری)', type: 'select', options: [{value: 'street', label: 'شهری'}, {value: 'sport', label: 'اسپرت'}, {value: 'offroad', label: 'آفرود/کراس'}, {value: 'scooter', label: 'اسکوتر'}, {value: 'electric', label: 'برقی'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      {
        value: 'car_parts',
        label: 'قطعات یدکی و لوازم جانبی',
        specificFields: [
          { name: 'partName', label: 'نام قطعه یا لوازم جانبی', type: 'text', placeholder: 'مثلاً: لنت ترمز، باتری، رینگ اسپرت' },
          { name: 'vehicleBrandForPart', label: 'برند خودرو/موتورسیکلت (اختیاری)', type: 'text', placeholder: 'مثلاً: پژو، هوندا' },
          { name: 'vehicleModelForPart', label: 'مدل خودرو/موتورسیکلت (اختیاری)', type: 'text', placeholder: 'مثلاً: 206 تیپ 5، کلیک 150' },
          { name: 'partCondition', label: 'وضعیت قطعه (اختیاری)', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used', label: 'دست دوم/استوک'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      {
        value: 'car_rental_request',
        label: 'درخواست خودروی اجاره‌ای',
        specificFields: [
          { name: 'carTypeNeededRental', label: 'نوع خودروی مورد نیاز', type: 'text', placeholder: 'مثلاً: سواری اقتصادی، شاسی بلند، ون' },
          { name: 'rentalDuration', label: 'مدت زمان اجاره', type: 'text', placeholder: 'مثلاً: ۱ روز، ۱ هفته، ۱ ماه' },
          { name: 'rentalLocation', label: 'محل تحویل و عودت (اختیاری)', type: 'text', placeholder: 'مثلاً: تهران، فرودگاه امام' },
        ]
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
          { name: 'condition', label: 'وضعیت کالا', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}, {value: 'needs_repair', label: 'نیاز به تعمیر جزئی'}, {value: 'for_parts', label: 'اوراقی/قطعات'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'computer_laptop', 
        label: 'کامپیوتر و لپ‌تاپ',
        specificFields: [
          { name: 'computerType', label: 'نوع دستگاه', type: 'select', options: [{value: 'laptop', label: 'لپ‌تاپ'}, {value: 'desktop_case', label: 'کامپیوتر رومیزی (کیس کامل)'}, {value: 'all_in_one', label: 'آل این وان'}, {value: 'computer_parts', label: 'قطعات کامپیوتر (مثلا CPU، کارت گرافیک)'}], placeholder: 'انتخاب کنید...' },
          { name: 'pcBrand', label: 'برند (اختیاری)', type: 'text', placeholder: 'مثلاً: ایسوس، لنوو، اپل، اینتل، انویدیا' },
          { name: 'minRam', label: 'حداقل RAM (گیگابایت - اختیاری)', type: 'number', placeholder: 'مثلاً: 8' },
          { name: 'processorFamily', label: 'خانواده پردازنده (اختیاری)', type: 'text', placeholder: 'مثلاً: Core i5, Ryzen 7' },
          { name: 'conditionElectronics', label: 'وضعیت کالا', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'audio_video', 
        label: 'صوتی و تصویری',
        specificFields: [
          { name: 'itemTypeAudioVideo', label: 'نوع کالا', type: 'select', options: [{value: 'tv', label: 'تلویزیون'}, {value: 'home_theater', label: 'سینمای خانگی/سیستم صوتی'}, {value: 'camera', label: 'دوربین عکاسی/فیلمبرداری'}, {value: 'projector', label: 'ویدئو پروژکتور'}, {value: 'player', label: 'پخش کننده موسیقی/ویدئو همراه'}, {value: 'other_av', label: 'سایر موارد صوتی و تصویری'}], placeholder: 'انتخاب کنید...' },
          { name: 'brandAudioVideo', label: 'برند (اختیاری)', type: 'text', placeholder: 'مثلاً: سونی، ال جی، کانن' },
          { name: 'modelAudioVideo', label: 'مدل (اختیاری)', type: 'text' },
          { name: 'conditionElectronicsAV', label: 'وضعیت کالا', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'home_appliances_electric', 
        label: 'لوازم خانگی برقی',
        specificFields: [
          { name: 'applianceTypeElec', label: 'نوع وسیله', type: 'select', options: [{value: 'refrigerator', label: 'یخچال و فریزر'}, {value: 'washing_machine', label: 'ماشین لباسشویی/ظرفشویی'}, {value: 'vacuum_cleaner', label: 'جاروبرقی/بخارشوی'}, {value: 'kitchen_electric', label: 'لوازم پخت و پز برقی (مایکروویو، توستر و...)'}, {value: 'fan_heater_ac', label: 'لوازم سرمایشی/گرمایشی (کولر، بخاری برقی، پنکه)'}, {value: 'other_electric_appliance', label: 'سایر لوازم برقی خانگی'}], placeholder: 'انتخاب کنید...' },
          { name: 'brandApplianceElec', label: 'برند (اختیاری)', type: 'text', placeholder: 'مثلاً: بوش، اسنوا، پارس خزر' },
          { name: 'conditionElectronicsAppliance', label: 'وضعیت کالا', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'game_console', 
        label: 'کنسول بازی و لوازم جانبی',
        specificFields: [
          { name: 'consoleItemType', label: 'نوع مورد نیاز', type: 'select', options: [{value: 'console', label: 'کنسول بازی'}, {value: 'game_disc', label: 'دیسک بازی'}, {value: 'console_accessories', label: 'لوازم جانبی کنسول (دسته، هدست و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'consoleBrand', label: 'برند کنسول/بازی (اختیاری)', type: 'select', options: [{value: 'sony_playstation', label: 'پلی‌استیشن سونی'}, {value: 'microsoft_xbox', label: 'ایکس‌باکس مایکروسافت'}, {value: 'nintendo', label: 'نینتندو'}, {value: 'other_console', label: 'سایر'}], placeholder: 'انتخاب کنید...' },
          { name: 'consoleModel_GameTitle', label: 'مدل کنسول یا عنوان بازی (اختیاری)', type: 'text', placeholder: 'مثلاً: PS5, FIFA 23' },
          { name: 'conditionElectronicsConsole', label: 'وضعیت کالا', type: 'select', options: [{value: 'new', label: 'نو/آکبند'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ]
      },
    ],
  },
  {
    value: 'home_kitchen',
    label: 'مربوط به خانه و آشپزخانه',
    subCategories: [
      {
        value: 'furniture_wood',
        label: 'مبلمان و لوازم چوبی',
        specificFields: [
          { name: 'furnitureType', label: 'نوع وسیله', type: 'select', options: [{value: 'sofa_set', label: 'مبلمان راحتی/استیل'},{value: 'table_chair_dining', label: 'میز و صندلی ناهارخوری'}, {value: 'bed_bedroom_set', label: 'تخت و سرویس خواب'}, {value: 'wardrobe_drawer', label: 'کمد و دراور'}, {value: 'shelf_bookcase', label: 'کتابخانه و شلف'}, {value: 'office_desk_chair', label: 'میز و صندلی اداری/تحریر'}, {value: 'other_furniture', label: 'سایر لوازم چوبی و مبلمان'}], placeholder: 'انتخاب کنید...' },
          { name: 'materialFurniture', label: 'جنس مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: چوب راش، MDF، فلزی' },
          { name: 'styleFurniture', label: 'سبک مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: مدرن، کلاسیک، مینیمال' },
        ],
      },
      {
        value: 'kitchen_appliances_nonelectric',
        label: 'لوازم آشپزخانه (غیر برقی)',
        specificFields: [
          { name: 'kitchenwareType', label: 'نوع وسیله', type: 'select', options: [{value: 'cookware', label: 'ظروف پخت و پز (قابلمه، تابه)'}, {value: 'serveware', label: 'ظروف سرو و پذیرایی'}, {value: 'cutlery_utensils', label: 'کارد و چنگال و ابزار آشپزی'}, {value: 'storage_containers', label: 'ظروف نگهداری مواد غذایی'}, {value: 'other_kitchenware', label: 'سایر لوازم غیر برقی آشپزخانه'}], placeholder: 'انتخاب کنید...' },
          { name: 'materialKitchenware', label: 'جنس مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: استیل، چدن، پیرکس، چینی' },
        ],
      },
      {
        value: 'carpet_rug_curtain',
        label: 'فرش، گلیم، پرده',
        specificFields: [
          { name: 'floorCoveringType', label: 'نوع کالا', type: 'select', options: [{value: 'machine_carpet', label: 'فرش ماشینی'}, {value: 'handmade_carpet', label: 'فرش دستباف'}, {value: 'rug_kilim', label: 'گلیم و جاجیم'}, {value: 'moquette', label: 'موکت'}, {value: 'curtain', label: 'پرده'} , {value: 'other_textiles', label: 'سایر منسوجات خانگی'}], placeholder: 'انتخاب کنید...' },
          { name: 'dimensionsTextile', label: 'ابعاد حدودی (اختیاری)', type: 'text', placeholder: 'مثلاً: فرش ۶ متری، پرده ۲*۳ متر' },
          { name: 'design_colorTextile', label: 'طرح و رنگ مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: طرح سنتی، رنگ کرم' },
        ],
      },
      {
        value: 'decorative_lighting',
        label: 'لوازم دکوری و روشنایی',
        specificFields: [
          { name: 'decorItemType', label: 'نوع وسیله', type: 'select', options: [{value: 'painting_frame', label: 'تابلو و قاب عکس'}, {value: 'sculpture_figurine', label: 'مجسمه و تندیس'}, {value: 'chandelier_lamp', label: 'لوستر و چراغ روشنایی'}, {value: 'vase_artificial_flower', label: 'گلدان و گل مصنوعی'}, {value: 'candle_holder', label: 'جاشمعی و شمعدان'}, {value: 'mirror_decor', label: 'آینه دکوراتیو'}, {value: 'other_decor', label: 'سایر لوازم دکوری'}], placeholder: 'انتخاب کنید...' },
          { name: 'styleDecor', label: 'سبک مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: مدرن، کلاسیک، روستیک' },
        ],
      },
      {
        value: 'tools_building_materials_request',
        label: 'ابزارآلات و مصالح ساختمانی (درخواست)',
        specificFields: [
          { name: 'toolOrMaterialNeeded', label: 'نام ابزار یا مصالح مورد نیاز', type: 'text', placeholder: 'مثلاً: دریل شارژی، سیمان، آجر' },
          { name: 'quantityNeeded', label: 'تعداد یا مقدار مورد نیاز (اختیاری)', type: 'text', placeholder: 'مثلاً: ۱ عدد، ۱۰ کیسه، ۵۰۰ عدد' },
          { name: 'conditionToolMaterial', label: 'وضعیت (برای ابزار - اختیاری)', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ],
      },
    ],
  },
  {
    value: 'personal_items',
    label: 'لوازم شخصی',
    subCategories: [
      {
        value: 'clothing_footwear_accessories',
        label: 'پوشاک، کیف و کفش',
        specificFields: [
          { name: 'clothingItemType', label: 'نوع کالا', type: 'select', options: [{value: 'dress_formal', label: 'لباس مجلسی/رسمی'}, {value: 'dress_casual', label: 'لباس روزمره/اسپرت'}, {value: 'shoes', label: 'کفش'}, {value: 'bag', label: 'کیف'}, {value: 'accessories_clothing', label: 'اکسسوری (شال، روسری، کمربند و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'clothingSize', label: 'سایز (اختیاری)', type: 'text', placeholder: 'مثلاً: M, 38, فری سایز' },
          { name: 'genderClothing', label: 'برای (اختیاری)', type: 'select', options: [{value: 'women', label: 'زنانه'}, {value: 'men', label: 'مردانه'}, {value: 'kids_unisex', label: 'بچگانه/یونیسکس'}], placeholder: 'انتخاب کنید...' },
          { name: 'clothingCondition', label: 'وضعیت', type: 'select', options: [{value: 'new_with_tag', label: 'نو با تگ'}, {value: 'new_without_tag', label: 'نو بدون تگ'}, {value: 'used_like_new_clothing', label: 'در حد نو (کم کارکرد)'}, {value: 'used_good_clothing', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'jewelry_watches',
        label: 'زیورآلات و ساعت',
        specificFields: [
          { name: 'jewelryType', label: 'نوع کالا', type: 'select', options: [{value: 'watch', label: 'ساعت مچی/دیواری/رومیزی'}, {value: 'ring', label: 'انگشتر'}, {value: 'necklace_pendant', label: 'گردنبند/آویز'}, {value: 'earrings', label: 'گوشواره'}, {value: 'bracelet_bangle', label: 'دستبند/النگو'}, {value: 'jewelry_set', label: 'ست و نیم‌ست'}, {value: 'other_jewelry', label: 'سایر زیورآلات'}], placeholder: 'انتخاب کنید...' },
          { name: 'materialJewelry', label: 'جنس (اختیاری)', type: 'text', placeholder: 'مثلاً: طلا، نقره، استیل، سنگ قیمتی' },
          { name: 'brandJewelry', label: 'برند (اختیاری - برای ساعت یا برند خاص)', type: 'text' },
        ],
      },
      {
        value: 'cosmetics_health',
        label: 'آرایشی، بهداشتی و پزشکی (درخواست)',
        specificFields: [
          { name: 'cosmeticProductType', label: 'نوع محصول/کالای مورد نیاز', type: 'text', placeholder: 'مثلاً: کرم ضد آفتاب خاص، دستگاه بخور، فشارسنج' },
          { name: 'brandCosmetic', label: 'برند مدنظر (اختیاری)', type: 'text' },
          { name: 'specificFeatureCosmetic', label: 'ویژگی خاص مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: SPF 50، دیجیتالی' },
        ],
      },
      {
        value: 'books_stationery_art',
        label: 'کتاب، لوازم التحریر و هنری',
        specificFields: [
          { name: 'itemTypePersonalArt', label: 'نوع کالا', type: 'select', options: [{value: 'book_educational', label: 'کتاب درسی/کمک درسی/دانشگاهی'}, {value: 'book_novel_literature', label: 'کتاب رمان و ادبیات'}, {value: 'book_other', label: 'سایر کتاب‌ها (تاریخی، روانشناسی و...)'}, {value: 'stationery', label: 'لوازم التحریر (دفتر، قلم، ماشین حساب و...)'}, {value: 'art_supplies', label: 'لوازم هنری (رنگ، بوم، قلم‌مو و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'bookTitle_Author_Subject', label: 'عنوان/نویسنده/موضوع (برای کتاب - اختیاری)', type: 'text' },
          { name: 'conditionBookStationery', label: 'وضعیت (اختیاری)', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_readable', label: 'کارکرده خوانا/قابل استفاده'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'kids_toys',
        label: 'لوازم کودک و اسباب‌بازی',
        specificFields: [
          { name: 'kidsItemType', label: 'نوع وسیله', type: 'select', options: [{value: 'stroller_carrier', label: 'کالسکه و کریر'}, {value: 'baby_cot_playpen', label: 'تخت و پارک کودک'}, {value: 'toys_educational', label: 'اسباب‌بازی فکری/آموزشی'}, {value: 'toys_other', label: 'سایر اسباب‌بازی‌ها'}, {value: 'kids_furniture', label: 'سایر لوازم اتاق کودک (صندلی غذا، میز و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'ageRangeKids', label: 'رده سنی مناسب (اختیاری)', type: 'text', placeholder: 'مثلاً: ۰-۱ سال، ۳-۵ سال' },
          { name: 'conditionKidsItem', label: 'وضعیت', type: 'select', options: [{value: 'new', label: 'نو'}, {value: 'used_like_new', label: 'کارکرده در حد نو'}, {value: 'used_good', label: 'کارکرده سالم'}], placeholder: 'انتخاب کنید...' },
        ],
      },
    ],
  },
  {
    value: 'leisure_hobbies',
    label: 'سرگرمی و فراغت',
    subCategories: [
      {
        value: 'musical_instruments',
        label: 'آلات موسیقی',
        specificFields: [
          { name: 'instrumentType', label: 'نوع ساز', type: 'text', placeholder: 'مثلاً: گیتار کلاسیک، پیانو دیجیتال، ویولن، سنتور' },
          { name: 'brandInstrument', label: 'برند مدنظر (اختیاری)', type: 'text', placeholder: 'مثلاً: یاماها، فندر، کورگ' },
          { name: 'conditionInstrument', label: 'وضعیت ساز', type: 'select', options: [{value: 'new_instrument', label: 'نو/آکبند'}, {value: 'used_instrument', label: 'کارکرده'}], placeholder: 'انتخاب کنید...' },
        ],
      },
      {
        value: 'sports_travel_tickets',
        label: 'ورزش، سفر و بلیط',
        specificFields: [
          { name: 'leisureItemType', label: 'مورد نیاز', type: 'select', options: [{value: 'bicycle', label: 'دوچرخه'}, {value: 'sports_equipment', label: 'تجهیزات ورزشی (وزنه، تردمیل، راکت و...)'}, {value: 'camping_travel_gear', label: 'لوازم سفر و کمپینگ (چادر، کوله‌پشتی و...)'}, {value: 'event_ticket', label: 'بلیط رویداد (کنسرت، تئاتر، مسابقه ورزشی)'}, {value: 'travel_package_tour', label: 'درخواست تور مسافرتی/بسته سفر'}], placeholder: 'انتخاب کنید...' },
          { name: 'specificDetailsLeisure', label: 'جزئیات بیشتر (اختیاری)', type: 'text', placeholder: 'مثلاً: دوچرخه کوهستان سایز ۲۶، بلیط کنسرت فلان خواننده، تور کیش' },
        ],
      },
      {
        value: 'pets_accessories',
        label: 'حیوانات خانگی و لوازم',
        specificFields: [
          { name: 'petRelatedItem', label: 'مورد نیاز', type: 'select', options: [{value: 'pet_request', label: 'درخواست حیوان خانگی خاص (واگذاری/خرید)'}, {value: 'pet_food', label: 'غذای حیوانات'}, {value: 'pet_accessories_supplies', label: 'لوازم جانبی (قلاده، باکس، اسباب‌بازی و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'petTypeNeeded', label: 'نوع حیوان (اگر درخواست حیوان است)', type: 'text', placeholder: 'مثلاً: سگ، گربه، پرنده، همستر' },
          { name: 'petBreed', label: 'نژاد (اختیاری)', type: 'text' },
          { name: 'petAccessoryNeeded', label: 'نام لوازم یا غذای مورد نیاز (اختیاری)', type: 'text' },
        ],
      },
    ],
  },
  {
    value: 'services',
    label: 'خدمات',
    subCategories: [
      { 
        value: 'educational_services', 
        label: 'آموزشی',
        specificFields: [
          { name: 'subjectNeeded', label: 'موضوع آموزش مورد نیاز', type: 'text', placeholder: 'مثلاً: زبان انگلیسی، ریاضی، برنامه‌نویسی پایتون، موسیقی' },
          { name: 'educationLevel', label: 'سطح آموزش (اختیاری)', type: 'select', options: [{value: 'beginner', label: 'مقدماتی'}, {value: 'intermediate', label: 'متوسط'}, {value: 'advanced', label: 'پیشرفته'}, {value: 'all_levels', label: 'همه سطوح'}], placeholder: 'انتخاب کنید...' },
          { name: 'preferredTime', label: 'زمان برگزاری کلاس (اختیاری)', type: 'text', placeholder: 'مثلاً: بعد از ظهرها، آخر هفته، توافقی' },
          { name: 'teachingMethod', label: 'روش تدریس مدنظر (اختیاری)', type: 'select', options: [{value: 'in_person', label: 'حضوری'}, {value: 'online', label: 'آنلاین'}, {value: 'flexible_method', label: 'توافقی/فرقی ندارد'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'technical_engineering_services', 
        label: 'فنی و مهندسی',
        specificFields: [
          { name: 'serviceTypeTech', label: 'نوع خدمات فنی/مهندسی مورد نیاز', type: 'text', placeholder: 'مثلاً: لوله‌کشی، برق‌کاری، تعمیرات خودرو، نقشه‌کشی، جوشکاری' },
          { name: 'urgencyTech', label: 'فوریت (اختیاری)', type: 'select', options: [{value: 'immediate', label: 'فوری'}, {value: 'normal_urgency', label: 'عادی'}, {value: 'flexible_urgency', label: 'قابل برنامه‌ریزی'}], placeholder: 'انتخاب کنید...' },
          { name: 'projectLocationTech', label: 'محل انجام پروژه (اختیاری)', type: 'text', placeholder: 'مثلاً: منزل در منطقه X، کارگاه' },
        ]
      },
      { 
        value: 'cleaning_gardening_services', 
        label: 'نظافت و باغبانی',
        specificFields: [
          { name: 'serviceTypeCleanGarden', label: 'نوع خدمات', type: 'select', options: [{value: 'home_cleaning', label: 'نظافت منزل/آپارتمان'}, {value: 'office_cleaning', label: 'نظافت محل کار/اداره'}, {value: 'gardening_landscaping', label: 'باغبانی و محوطه‌سازی'}, {value: 'pest_control', label: 'سمپاشی و دفع آفات'} , {value: 'other_clean_garden', label: 'سایر خدمات نظافت و باغبانی'}], placeholder: 'انتخاب کنید...' },
          { name: 'propertySizeClean', label: 'متراژ یا مشخصات محل (اختیاری)', type: 'text', placeholder: 'مثلاً: آپارتمان ۱۰۰ متری، باغچه ۵۰ متری' },
          { name: 'frequencyClean', label: 'دفعات مورد نیاز (اختیاری)', type: 'select', options: [{value: 'one_time', label: 'یکبار'}, {value: 'weekly', label: 'هفتگی'}, {value: 'monthly', label: 'ماهانه'}, {value: 'as_needed', label: 'توافقی/موردی'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'transportation_moving_services', 
        label: 'حمل و نقل و اسباب‌کشی',
        specificFields: [
          { name: 'transportServiceType', label: 'نوع خدمات حمل و نقل', type: 'select', options: [{value: 'moving_residential', label: 'اسباب‌کشی منزل'}, {value: 'moving_office', label: 'اسباب‌کشی اداری/تجاری'}, {value: 'light_freight', label: 'حمل بار سبک (وانت بار، نیسان)'}, {value: 'heavy_freight', label: 'حمل بار سنگین (کامیون، تریلی)'}, {value: 'passenger_transport', label: 'حمل مسافر (تاکسی دربستی، سرویس و...)'}], placeholder: 'انتخاب کنید...' },
          { name: 'originTransport', label: 'مبدا', type: 'text', placeholder: 'آدرس دقیق یا محدوده مبدا' },
          { name: 'destinationTransport', label: 'مقصد', type: 'text', placeholder: 'آدرس دقیق یا محدوده مقصد' },
          { name: 'dateNeededTransport', label: 'تاریخ مورد نیاز (اختیاری)', type: 'text', placeholder: 'مثلاً: تاریخ دقیق یا "در اسرع وقت"' },
        ]
      },
      { 
        value: 'repair_maintenance_services', 
        label: 'تعمیرات لوازم',
        specificFields: [
          { name: 'itemToRepairService', label: 'وسیله نیازمند تعمیر', type: 'text', placeholder: 'مثلاً: موبایل آیفون، لپ‌تاپ دل، یخچال سامسونگ، پکیج دیواری' },
          { name: 'brandModelRepair', label: 'برند و مدل وسیله (اختیاری)', type: 'text' },
          { name: 'problemDescriptionService', label: 'شرح مشکل/خرابی', type: 'textarea', placeholder: 'توضیح دهید چه مشکلی برای وسیله پیش آمده است.' },
        ]
      },
      { 
        value: 'beauty_health_services', 
        label: 'زیبایی و سلامت',
        specificFields: [
          { name: 'beautyServiceNeeded', label: 'خدمات زیبایی/سلامت مورد نیاز', type: 'text', placeholder: 'مثلاً: آرایشگاه (کوتاهی مو)، خدمات ناخن، ماساژ درمانی، فیزیوتراپی در منزل' },
          { name: 'preferredLocationBeauty', label: 'محل دریافت خدمات (اختیاری)', type: 'select', options: [{value: 'at_salon_clinic', label: 'در محل سالن/کلینیک'}, {value: 'at_home_client', label: 'در منزل خودم (اعزام متخصص)'}, {value: 'flexible_location_beauty', label: 'توافقی'}], placeholder: 'انتخاب کنید...' },
          { name: 'genderPreferenceBeauty', label: 'ترجیح جنسیت متخصص (اختیاری)', type: 'select', options: [{value: 'any_gender', label: 'فرقی ندارد'}, {value: 'male_specialist', label: 'آقا'}, {value: 'female_specialist', label: 'خانم'}], placeholder: 'انتخاب کنید...' },
        ]
      },
      { 
        value: 'events_catering_services', 
        label: 'مراسم و پذیرایی',
        specificFields: [
          { name: 'eventTypeCatering', label: 'نوع مراسم/خدمات', type: 'text', placeholder: 'مثلاً: جشن تولد، مهمانی خانوادگی، تهیه غذا برای مراسم، عکاسی/فیلمبرداری مراسم' },
          { name: 'numberOfGuests', label: 'تعداد مهمانان (اختیاری)', type: 'number', placeholder: 'مثلاً: 50' },
          { name: 'dateOfEvent', label: 'تاریخ مراسم (اختیاری)', type: 'text', placeholder: 'تاریخ دقیق یا محدوده زمانی' },
          { name: 'eventLocation', label: 'محل برگزاری مراسم (اختیاری)', type: 'text', placeholder: 'مثلاً: منزل، تالار، باغ' },
        ]
      },
    ],
  },
  {
    value: 'workforce_specialist_request', // Kept original value for now, consider changing to 'recruitment_employment' later if needed
    label: 'استخدام و کاریابی',
    subCategories: [
      { value: 'administrative_management', label: 'اداری و مدیریت', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'janitorial_cleaning_employment', label: 'سرایداری و نظافت', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'architecture_civil_construction', label: 'معماری، عمران و ساختمانی', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'retail_restaurant_services', label: 'خدمات فروشگاه و رستوران', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'it_computer_technology', label: 'رایانه و فناوری اطلاعات', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'finance_accounting_legal', label: 'مالی، حسابداری، حقوقی', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'marketing_sales', label: 'بازاریابی و فروش', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'industrial_technical_engineering_employment', label: 'صنعتی، فنی، مهندسی', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'educational_employment', label: 'آموزشی (مدرس، مربی و ...)', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'transportation_logistics_employment', label: 'حمل و نقل (راننده، پیک و ...)', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'healthcare_beauty_hygiene_employment', label: 'درمانی، زیبایی، بهداشتی (نیروی کار)', specificFields: SHARED_EMPLOYMENT_FIELDS },
      { value: 'arts_media_employment', label: 'هنری و رسانه (عکاس، گرافیست و ...)', specificFields: SHARED_EMPLOYMENT_FIELDS },
    ]
  }
];
 
    