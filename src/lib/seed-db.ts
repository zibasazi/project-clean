
import { db } from './firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { CATEGORIES, SubCategory } from './constants';
import { IRAN_PROVINCES_CITIES } from './iran-locations';

console.log('Starting database seeding process...');

// Mock users to assign to requests
const MOCK_USERS = [
  {
    userId: 'user-seed-1',
    userName: 'علی رضایی',
    avatarImage: 'https://placehold.co/40x40.png',
    dataAiHint: 'man portrait',
    avatarFallback: 'ع',
  },
  {
    userId: 'user-seed-2',
    userName: 'مریم حسینی',
    avatarImage: 'https://placehold.co/40x40.png',
    dataAiHint: 'woman smiling',
    avatarFallback: 'م',
  },
  {
    userId: 'user-seed-3',
    userName: 'رضا قاسمی',
    avatarImage: 'https://placehold.co/40x40.png',
    dataAiHint: 'person glasses',
    avatarFallback: 'ر',
  },
  {
    userId: 'user-seed-4',
    userName: 'فاطمه محمدی',
    avatarImage: 'https://placehold.co/40x40.png',
    dataAiHint: 'woman looking',
    avatarFallback: 'ف',
  },
  {
    userId: 'user-seed-5',
    userName: 'سعید نوری',
    avatarImage: 'https://placehold.co/40x40.png',
    dataAiHint: 'man outdoor',
    avatarFallback: 'س',
  },
];

const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandomLocation = () => {
  const province = getRandomElement(IRAN_PROVINCES_CITIES);
  const city = getRandomElement(province.cities);
  return city.name;
};

const generateDescription = (category: any, subCategory: SubCategory | undefined) => {
  const commonPhrases = [
    "به دنبال", "نیازمند", "خریدار", "متقاضی", "در جستجوی"
  ];
  const urgencies = ["فوری", "در اسرع وقت", "با قیمت مناسب", "به صورت توافقی"];

  let base = `${getRandomElement(commonPhrases)} ${subCategory ? subCategory.label : category.label}`;

  switch (category.value) {
    case 'real_estate':
      return `${base} هستم. ${getRandomElement(["متراژ حدود ۱۰۰ متر", "حداقل ۲ خوابه", "در محله‌ای آرام", "با دسترسی خوب"])}. ${getRandomElement(urgencies)}.`;
    case 'vehicles':
      return `${base} هستم. مدل ${getRandomElement(["پژو پارس", "تیبا ۲", "دنا پلاس", "موتور کلیک"])} مد نظرمه. ${getRandomElement(["کارکرد پایین", "بدون رنگ", "فنی سالم"])}. ${getRandomElement(urgencies)}.`;
    case 'electronics':
      return `خریدار ${subCategory ? subCategory.label : category.label} ${getRandomElement(["سامسونگ", "اپل", "ایسوس"])} هستم. ${getRandomElement(["در حد نو و تمیز", "با جعبه و لوازم کامل", "سالم و بدون تعمیر"])}.`;
    case 'home_kitchen':
      return `نیاز به ${subCategory ? subCategory.label : category.label} دارم. ${getRandomElement(["ست کامل", "رنگ روشن", "طرح مدرن"])}. لطفا اگر موردی دارید اطلاع دهید.`;
    case 'personal_items':
      return `به دنبال ${subCategory ? subCategory.label : category.label} ${getRandomElement(["سایز لارج", "نو و استفاده نشده", "برند خاص"])} هستم.`;
    case 'leisure_hobbies':
      return `متقاضی ${subCategory ? subCategory.label : category.label} هستم. ${getRandomElement(["برای استفاده شخصی", "جهت تمرین", "برای کلکسیون"])}.`;
    case 'services':
      return `نیازمند خدمات ${subCategory ? subCategory.label : 'مختلف'} هستم. ${getRandomElement(["نیازمند نیروی متخصص و با تجربه", "برای پروژه شخصی", "با قیمت منصفانه"])}. ${getRandomElement(urgencies)}.`;
    case 'workforce_specialist_request':
      return `شرکت ما برای تکمیل کادر خود، به دنبال استخدام ${subCategory ? subCategory.label : 'نیروی متخصص'} می‌باشد. ${getRandomElement(["با حداقل ۳ سال سابقه کار", "آشنا به نرم‌افزارهای مربوطه", "با روحیه کار تیمی"])}. ارسال رزومه جهت هماهنگی.`;
    default:
      return `نیازمند ${subCategory ? subCategory.label : category.label} هستم. لطفا در صورت موجود بودن تماس بگیرید. ${getRandomElement(urgencies)}.`;
  }
};


const seedDatabase = async () => {
  const requestsCollection = collection(db, 'requests');
  const totalRequests = 500;

  console.log(`Preparing to add ${totalRequests} requests to the database. This may take a few minutes...`);

  for (let i = 0; i < totalRequests; i++) {
    const randomUser = getRandomElement(MOCK_USERS);
    const randomCategory = getRandomElement(CATEGORIES);
    const randomSubCategory = randomCategory.subCategories ? getRandomElement(randomCategory.subCategories) : undefined;
    const randomLocation = getRandomLocation();

    const fullCategoryPath = randomSubCategory
      ? `${randomCategory.label} > ${randomSubCategory.label}`
      : randomCategory.label;

    const newRequest = {
      ...randomUser,
      category: fullCategoryPath,
      description: generateDescription(randomCategory, randomSubCategory),
      location: randomLocation,
      jumps: Math.random() > 0.8 ? Math.floor(Math.random() * 10) + 1 : 0, // 20% chance of having jumps
      timestamp: Timestamp.fromDate(new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)), // within last 30 days
    };

    try {
      await addDoc(requestsCollection, newRequest);
      // Log progress every 10 requests
      if ((i + 1) % 10 === 0) {
        console.log(`Added ${i + 1}/${totalRequests} requests...`);
      }
    } catch (error) {
      console.error(`Error adding document at index ${i}:`, error);
      // Stop the process if an error occurs
      break;
    }
  }

  console.log(`\nSeeding complete! ${totalRequests} requests have been added to the 'requests' collection.`);
  console.log('You can now run "npm run dev" to see the data in your app.');
};

seedDatabase().catch(console.error);
