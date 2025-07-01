import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData } from '@/lib/mock-requests';
import { notFound } from 'next/navigation';
import type { Metadata, ResolvingMetadata } from 'next';
import RequestDetailsClient from './RequestDetailsClient';


const mockUser = {
  userId: 'mock-user-id-12345',
  userName: 'کاربر تستی',
  avatarImage: `https://placehold.co/100x100.png?text=${encodeURIComponent('کاربر')}`,
  avatarFallback: 'ک',
};

const mockRequestsData = [
    {
        title: 'خریدار پژو ۲۰۶ تیپ ۵',
        category: 'vehicles-car-car-ride',
        categoryPath: 'وسایل نقلیه / خودرو / سواری',
        description: 'خریدار پژو ۲۰۶ تیپ ۵، رنگ سفید، کارکرد زیر ۱۰۰ هزار کیلومتر، مدل بالای ۹۸. فنی سالم و بدون رنگ.',
        location: 'تهران',
        jumps: 5,
        specifics: { brand: 'پژو', model: '۲۰۶ تیپ ۵', mileage: '100000', color: 'سفید' },
    },
    {
        title: 'آپارتمان دو خوابه در سعادت آباد',
        category: 'real-estate-residential-sale-apartment-sale',
        categoryPath: 'املاک / فروش مسکونی / آپارتمان',
        description: 'نیازمند آپارتمان دو خوابه در منطقه سعادت آباد تهران، با پارکینگ و آسانسور. نورگیر عالی و دسترسی مناسب.',
        location: 'تهران',
        jumps: 0,
        specifics: { area: '110', rooms: '2', year: '1398', floor: '4' },
    },
    {
        title: 'لپ‌تاپ MacBook Air M1',
        category: 'electronics-computer-laptop',
        categoryPath: 'لوازم الکترونیکی / رایانه / لپ‌تاپ',
        description: 'به دنبال لپ‌تاپ MacBook Air M1 با حافظه ۵۱۲ گیگ هستم. تمیز و بدون خط و خش باشد. جعبه و لوازم کامل.',
        location: 'اصفهان',
        jumps: 2,
        specifics: { brand: 'Apple', cpu: 'M1', ram: '8GB', storage: '512GB SSD' },
    },
    {
        title: 'استخدام توسعه دهنده فرانت‌اند',
        category: 'jobs-it',
        categoryPath: 'استخدام و کاریابی / رایانه و فناوری اطلاعات',
        description: 'به یک توسعه دهنده فرانت‌اند مسلط به React و Next.js برای یک پروژه بلندمدت نیازمندیم. امکان دورکاری فراهم است. ارسال رزومه الزامی است.',
        location: 'کل ایران',
        jumps: 0,
        specifics: {},
    },
    {
        title: 'اجاره ویلا استخردار در شمال',
        category: 'real-estate-residential-rent-villa-rent',
        categoryPath: 'املاک / اجاره مسکونی / خانه و ویلا',
        description: 'نیازمند اجاره ویلای دوخوابه استخردار در شمال، نزدیک به دریا برای آخر هفته. منطقه رامسر یا متل قو.',
        location: 'مازندران',
        jumps: 0,
        specifics: { buildingArea: '150', landArea: '500', rooms: '2' },
    },
    {
        title: 'نیاز به نظافت کامل منزل',
        category: 'services-cleaning',
        categoryPath: 'خدمات / نظافت',
        description: 'نیاز به نظافت کامل منزل دو خوابه واقع در پونک. شامل شستشوی دیوارها و پنجره‌ها.',
        location: 'تهران',
        jumps: 0,
        specifics: {},
    },
    {
        title: 'خریدار کتونی نایکی ایرفورس',
        category: 'personal-items-clothing',
        categoryPath: 'وسایل شخصی / کیف، کفش و لباس',
        description: 'خریدار کتونی نایکی سایز ۴۲ مردانه، مدل ایرفورس. رنگ سفید یا مشکی.',
        location: 'شیراز',
        jumps: 0,
        specifics: {},
    },
    {
        title: 'خریدار گوشی سامسونگ S23 Ultra',
        category: 'electronics-mobile-tablet-mobile-phone',
        categoryPath: 'لوازم الکترونیکی / موبایل و تبلت / گوشی موبایل',
        description: 'خریدار گوشی سامسونگ S23 Ultra در حد نو، بدون هیچگونه خط و خش و با سلامت باتری بالای ۹۵ درصد.',
        location: 'مشهد',
        jumps: 1,
        specifics: { brand: 'Samsung', storage: '256GB', ram: '12GB', color: 'مشکی' },
    },
    {
        title: 'زمین مسکونی در کردان',
        category: 'real-estate-residential-sale-land-sale',
        categoryPath: 'املاک / فروش مسکونی / زمین و کلنگی',
        description: 'خریدار زمین مسکونی با ابعاد مناسب جهت ساخت ویلا در اطراف کردان. دسترسی به آب و برق داشته باشد.',
        location: 'البرز',
        jumps: 0,
        specifics: { area: '400', zoning: 'مسکونی' },
    },
    {
        title: 'مجموعه کتاب‌های هری پاتر',
        category: 'entertainment-books',
        categoryPath: 'سرگرمی و فراغت / کتاب و مجله',
        description: 'به دنبال مجموعه کامل کتاب‌های هری پاتر با ترجمه ویدا اسلامیه هستم. نسخه تمیز و سالم.',
        location: 'کل ایران',
        jumps: 0,
        specifics: {},
    },
];


// Helper function to fetch request data
async function getRequest(id: string): Promise<RequestData | null> {
    try {
        const docRef = doc(db, 'requests', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                timestamp: data.timestamp.toMillis(),
            } as RequestData;
        } else {
             // Fallback for mock data if document doesn't exist
            if (id.startsWith('mock-id-')) {
                const index = parseInt(id.replace('mock-id-', ''), 10);
                if (!isNaN(index) && index >= 0 && index < mockRequestsData.length) {
                    const mockRequest = mockRequestsData[index];
                    return {
                        ...mockRequest,
                        id: id,
                        userId: mockUser.userId,
                        userName: mockUser.userName,
                        avatarImage: mockUser.avatarImage,
                        avatarFallback: mockUser.avatarFallback,
                        timestamp: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
                    };
                }
            }
            return null;
        }
    } catch (error) {
        console.error("Error fetching request, trying fallback:", error);
         // Fallback for mock data on error as well
        if (id.startsWith('mock-id-')) {
            const index = parseInt(id.replace('mock-id-', ''), 10);
            if (!isNaN(index) && index >= 0 && index < mockRequestsData.length) {
                const mockRequest = mockRequestsData[index];
                return {
                    ...mockRequest,
                    id: id,
                    userId: mockUser.userId,
                    userName: mockUser.userName,
                    avatarImage: mockUser.avatarImage,
                    avatarFallback: mockUser.avatarFallback,
                    timestamp: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
                };
            }
        }
        return null;
    }
}

// Function to generate dynamic metadata for SEO
export async function generateMetadata(
  { params }: { params: { id: string } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const request = await getRequest(params.id);

  if (!request) {
    return {
      title: 'درخواست یافت نشد',
    }
  }
  
  const title = `نیاز به: ${request.title}`;
  const description = `درخواست ثبت شده توسط ${request.userName} در دسته ${request.categoryPath || 'نامشخص'} و شهر ${request.location}. ${request.description.substring(0, 160)}...`;

  const requestSchema = {
    "@context": "https://schema.org",
    "@type": "Demand",
    "sku": request.id,
    "name": request.title,
    "description": request.description,
    "category": request.categoryPath || "نامشخص",
    "areaServed": {
      "@type": "City",
      "name": request.location
    },
    "seller": {
        "@type": "Person",
        "name": request.userName
    },
    "datePosted": new Date(request.timestamp).toISOString(),
    ...Object.entries(request.specifics || {}).reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as {[key: string]: any})
  };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/requests/${request.id}`,
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
    other: {
        'json-ld': JSON.stringify(requestSchema)
    }
  }
}


// The main page component
export default async function RequestDetailsPage({ params }: { params: { id: string } }) {
    const request = await getRequest(params.id);

    if (!request) {
        notFound();
    }

    return <RequestDetailsClient request={request} />;
}

// Revalidate data every 5 minutes
export const revalidate = 300;
