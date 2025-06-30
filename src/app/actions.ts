
'use server';

import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  startAfter,
  doc,
  getDoc,
  where,
  type Query,
  deleteDoc,
  updateDoc,
  getCountFromServer,
  Timestamp,
  type QueryDocumentSnapshot,
  addDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData, UserProfile } from '@/lib/mock-requests';
import { z } from 'zod';
import type { Category } from '@/lib/constants';
import type { Message, Chat } from '@/lib/chat-types';

const PAGE_SIZE = 15;

const FilterSchema = z.object({
  lastDocId: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  specificFilters: z.record(z.any()).optional(),
});

type GetRequestsParams = z.infer<typeof FilterSchema>;

export async function getRequests(params: GetRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  try {
    const validatedParams = FilterSchema.safeParse(params);
    if (!validatedParams.success) {
      throw new Error('Invalid request parameters');
    }
    const { lastDocId, category, location, sort, specificFilters } = validatedParams.data;

    const requestsCollection = collection(db, 'requests');
    let q: Query = query(requestsCollection);

    if (category && category !== 'all') {
      q = query(
        q,
        where('category', '>=', category),
        where('category', '<=', category + '\uf8ff')
      );
    }
    if (location && location !== 'همه ایران') {
      q = query(q, where('location', '==', location));
    }

    if (specificFilters) {
      for (const key in specificFilters) {
        const value = specificFilters[key];
        if (value && typeof value === 'string' && value.trim() !== '') {
          q = query(q, where(`specifics.${key}`, '==', value));
        }
      }
    }

    const sortOrder = sort === 'oldest' ? 'asc' : 'desc';
    q = query(q, orderBy('timestamp', sortOrder));

    if (lastDocId) {
      const lastDocRef = doc(db, 'requests', lastDocId);
      const lastDocSnapshot = await getDoc(lastDocRef);
      if (lastDocSnapshot.exists()) {
        q = query(q, startAfter(lastDocSnapshot));
      }
    }

    q = query(q, limit(PAGE_SIZE));

    const querySnapshot = await getDocs(q);

    const requests = querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        ...data,
        id: docSnapshot.id,
        timestamp: data.timestamp.toMillis(),
        specifics: data.specifics || {},
      } as RequestData;
    });

    const nextCursor =
      querySnapshot.docs.length > 0
        ? querySnapshot.docs[querySnapshot.docs.length - 1].id
        : null;
    const hasMore = requests.length === PAGE_SIZE;

    return { requests, nextCursor, hasMore };
  } catch (error) {
    console.error("Error fetching requests (likely Firestore API not enabled):", error);
    // Return an empty state to prevent the page from crashing.
    // This is a common issue during initial setup.
    return { requests: [], nextCursor: null, hasMore: false };
  }
}

export async function getUserRequests(userId: string): Promise<RequestData[]> {
  if (!userId) {
    return [];
  }
  const requestsCollection = collection(db, 'requests');
  const q = query(requestsCollection, where('userId', '==', userId), orderBy('timestamp', 'desc'));

  const querySnapshot = await getDocs(q);

  const requests = querySnapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data();
    return {
      ...data,
      id: docSnapshot.id,
      timestamp: data.timestamp.toMillis(),
      specifics: data.specifics || {},
    } as RequestData;
  });
  
  return requests;
}

export async function getAdminDashboardStats(): Promise<{
  totalRequests: number;
  totalUsers: number;
  activeRequests: number;
}> {
  try {
    const requestsCollection = collection(db, 'requests');
    const usersCollection = collection(db, 'users');
    
    // Get total counts
    const requestsCountSnapshot = await getCountFromServer(requestsCollection);
    const usersCountSnapshot = await getCountFromServer(usersCollection);

    // Get active requests count (last 30 days)
    const thirtyDaysAgo = Timestamp.fromMillis(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeRequestsQuery = query(requestsCollection, where('timestamp', '>', thirtyDaysAgo));
    const activeRequestsCountSnapshot = await getCountFromServer(activeRequestsQuery);

    return {
      totalRequests: requestsCountSnapshot.data().count,
      totalUsers: usersCountSnapshot.data().count,
      activeRequests: activeRequestsCountSnapshot.data().count,
    };
  } catch (error) {
    console.error("Error getting admin dashboard stats:", error);
    // In a development or auth-less environment, it's better to return zeroed-out stats
    // than to crash the page. This could be due to Firestore API not being enabled.
    return {
      totalRequests: 0,
      totalUsers: 0,
      activeRequests: 0,
    };
  }
}

const getDocumentById = async (collectionName: string, id: string): Promise<QueryDocumentSnapshot | null> => {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap as QueryDocumentSnapshot) : null;
};

const UserPaginationSchema = z.object({
  pageSize: z.number().min(1).max(100).default(20),
  lastDocId: z.string().optional().nullable(),
});

type GetUsersParams = z.infer<typeof UserPaginationSchema>;

export async function getUsers(params: GetUsersParams): Promise<{
  users: UserProfile[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const { pageSize, lastDocId } = UserPaginationSchema.parse(params);
  
  const usersCollection = collection(db, 'users');
  let q: Query = query(usersCollection, orderBy('createdAt', 'desc'), limit(pageSize));

  if (lastDocId) {
    const lastDoc = await getDocumentById('users', lastDocId);
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
  }

  const querySnapshot = await getDocs(q);

  const users = querySnapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data();
    return {
      ...data,
      uid: docSnapshot.id,
      createdAt: data.createdAt?.toMillis() || Date.now(),
    } as UserProfile;
  });

  const nextCursor = querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1].id : null;
  const hasMore = users.length === pageSize;

  return { users, nextCursor, hasMore };
}

export async function updateUserRole(uid: string, role: 'admin' | 'user'): Promise<{ success: boolean; message: string }> {
  try {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, { role });
    return { success: true, message: `نقش کاربر با موفقیت به ${role} تغییر یافت.` };
  } catch (error) {
    console.error("Error updating user role:", error);
    return { success: false, message: "مشکلی در به‌روزرسانی نقش کاربر پیش آمد." };
  }
}

const RequestPaginationSchema = z.object({
    pageSize: z.number().min(1).max(100).default(20),
    lastDocId: z.string().optional().nullable(),
});

type GetAdminRequestsParams = z.infer<typeof RequestPaginationSchema>;

export async function getAdminRequests(params: GetAdminRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
    const { pageSize, lastDocId } = RequestPaginationSchema.parse(params);

    const requestsCollection = collection(db, 'requests');
    let q: Query = query(requestsCollection, orderBy('timestamp', 'desc'), limit(pageSize));

    if (lastDocId) {
        const lastDoc = await getDocumentById('requests', lastDocId);
        if (lastDoc) {
            q = query(q, startAfter(lastDoc));
        }
    }

    const querySnapshot = await getDocs(q);

    const requests = querySnapshot.docs.map((docSnapshot) => {
        const data = docSnapshot.data();
        return {
            ...data,
            id: docSnapshot.id,
            timestamp: data.timestamp.toMillis(),
        } as RequestData;
    });

    const nextCursor = querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1].id : null;
    const hasMore = requests.length === pageSize;

    return { requests, nextCursor, hasMore };
}

export async function deleteRequest(id: string): Promise<{ success: boolean, message: string }> {
    try {
        await deleteDoc(doc(db, 'requests', id));
        return { success: true, message: "درخواست با موفقیت حذف شد." };
    } catch (error) {
        console.error("Error deleting request:", error);
        return { success: false, message: "مشکلی در حذف درخواست پیش آمد." };
    }
}

const CreateRequestSchema = z.object({
    category: z.string(),
    description: z.string(),
    specifics: z.record(z.any()),
    location: z.string(),
    jumps: z.number(),
});

export async function createRequest(data: z.infer<typeof CreateRequestSchema>): Promise<{ success: boolean; message: string }> {
    const validatedData = CreateRequestSchema.safeParse(data);
    if (!validatedData.success) {
        console.error("Invalid create request data:", validatedData.error);
        return { success: false, message: "اطلاعات ارسال شده نامعتبر است." };
    }
    
    const mockUser = {
      userId: 'mock-user-id-12345',
      userName: 'کاربر تستی',
      avatarImage: `https://placehold.co/100x100.png?text=${encodeURIComponent('کاربر')}`,
      avatarFallback: 'ک',
    };

    try {
        await addDoc(collection(db, 'requests'), {
            ...validatedData.data,
            userId: mockUser.userId,
            userName: mockUser.userName,
            avatarImage: mockUser.avatarImage,
            avatarFallback: mockUser.avatarFallback,
            timestamp: serverTimestamp(),
        });
        return { success: true, message: "درخواست شما با موفقیت در سامانه ثبت گردید." };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, message: "مشکلی در هنگام ثبت درخواست شما پیش آمد. لطفاً دوباره تلاش کنید." };
    }
}

// --- CATEGORY ACTIONS ---

const categoryCollection = collection(db, 'categories');

const initialCategories = [
  {
    name: 'املاک',
    subCategories: [
      {
        name: 'فروش مسکونی',
        subCategories: [
          { 
            name: 'آپارتمان',
            specificFields: [
              { name: 'area', label: 'متراژ (متر مربع)', type: 'number', placeholder: 'مثلاً: ۱۲۰' },
              { name: 'rooms', label: 'تعداد اتاق', type: 'select', options: [
                  { value: '1', label: 'یک' },
                  { value: '2', label: 'دو' },
                  { value: '3', label: 'سه' },
                  { value: '4', label: 'چهار یا بیشتر' },
              ]},
              { name: 'year', label: 'سال ساخت', type: 'number', placeholder: 'مثلاً: ۱۳۹۵' },
            ]
          },
          { name: 'خانه و ویلا' },
          { name: 'زمین و کلنگی' },
        ],
      },
      {
        name: 'اجاره مسکونی',
        subCategories: [
          { name: 'آپارتمان' },
          { name: 'خانه و ویلا' },
        ],
      },
      {
        name: 'فروش اداری و تجاری',
        subCategories: [
            { name: 'دفتر کار و مطب' },
            { name: 'مغازه و غرفه' },
            { name: 'صنعتی، کشاورزی و تجاری' },
        ]
      },
      {
        name: 'اجاره اداری و تجاری',
        subCategories: [
            { name: 'دفتر کار و مطب' },
            { name: 'مغازه و غرفه' },
            { name: 'صنعتی، کشاورزی و تجاری' },
        ]
      },
      {
        name: 'خدمات املاک',
        subCategories: [
            { name: 'آژانس املاک' },
            { name: 'مشارکت در ساخت' },
            { name: 'پیش‌فروش' },
        ]
      }
    ],
  },
  {
    name: 'وسایل نقلیه',
    subCategories: [
        {
            name: 'خودرو',
            subCategories: [
                { 
                  name: 'سواری',
                  specificFields: [
                    { name: 'brand', label: 'برند', type: 'text', placeholder: 'مثلاً: پژو' },
                    { name: 'model', label: 'مدل', type: 'text', placeholder: 'مثلاً: پارس' },
                    { name: 'mileage', label: 'کارکرد (کیلومتر)', type: 'number', placeholder: 'مثلاً: ۱۰۰۰۰۰' },
                  ]
                },
                { name: 'سنگین' },
                { name: 'کلاسیک' },
            ]
        },
        { name: 'موتورسیکلت' },
        { name: 'قطعات یدکی و لوازم جانبی' },
        { name: 'قایق و سایر وسایل نقلیه' }
    ]
  },
  {
    name: 'لوازم الکترونیکی',
    subCategories: [
        {
            name: 'موبایل و تبلت',
            subCategories: [
                { name: 'گوشی موبایل' },
                { name: 'تبلت' },
                { name: 'لوازم جانبی موبایل و تبلت' },
            ]
        },
        {
            name: 'رایانه',
            subCategories: [
                { name: 'رایانه رومیزی' },
                { name: 'لپ‌تاپ' },
                { name: 'قطعات و لوازم جانبی رایانه' },
            ]
        },
        { name: 'کنسول، بازی‌ ویدئویی و آنلاین' },
        { name: 'صوتی و تصویری' },
        { name: 'تلفن رومیزی' }
    ]
  },
  {
    name: 'مربوط به خانه',
    subCategories: [
        {
            name: 'وسایل و تزئینات خانه',
            subCategories: [
                { name: 'مبلمان و جلو مبلی' },
                { name: 'نور و روشنایی' },
                { name: 'فرش و گلیم' },
                { name: 'کمد و بوفه' },
                { name: 'تخت و سرویس خواب' },
            ]
        },
        {
            name: 'وسایل آشپزخانه',
            subCategories: [
                { name: 'لوازم پخت‌وپز' },
                { name: 'ظروف' },
                { name: 'یخچال و فریزر' },
                { name: 'ماشین ظرفشویی و لباسشویی' },
            ]
        },
        { name: 'ابزار و وسایل ساختمانی' },
        { name: 'تهویه و سرمایش و گرمایش' }
    ]
  },
  {
    name: 'خدمات',
    subCategories: [
        { name: 'موتور و ماشین' },
        { name: 'پذیرایی/مراسم' },
        { name: 'خدمات رایانه‌ای و موبایل' },
        { name: 'مالی/حسابداری/بیمه' },
        { name: 'حمل و نقل' },
        { name: 'آرایشگری و زیبایی' },
        { name: 'نظافت' },
        { name: 'باغبانی و درختکاری' },
        { name: 'آموزشی' }
    ]
  },
  {
    name: 'وسایل شخصی',
    subCategories: [
        { name: 'کیف، کفش و لباس' },
        { name: 'زیورآلات و اکسسوری' },
        { name: 'آرایشی، بهداشتی و درمانی' },
        {
            name: 'وسایل بچه و اسباب‌بازی',
            subCategories: [
                { name: 'اسباب‌بازی' },
                { name: 'کالسکه و لوازم کودک' },
                { name: 'صندلی بچه' },
            ]
        },
    ]
  },
  {
    name: 'سرگرمی و فراغت',
    subCategories: [
        { name: 'بلیط' },
        { name: 'تور و چارتر' },
        { name: 'کتاب و مجله' },
        { name: 'دوچرخه/اسکیت/اسکوتر' },
        { name: 'حیوانات و لوازم' },
        { name: 'ورزش و تناسب اندام' },
        { name: 'آلات موسیقی' },
    ]
  },
  {
    name: 'اجتماعی',
    subCategories: [
        {
            name: 'رویداد',
            subCategories: [
                { name: 'همایش و کنفرانس' },
                { name: 'ورزشی' },
                { name: 'فرهنگی و هنری' },
            ]
        },
        { name: 'داوطلبانه' },
        { name: 'گم‌شده‌ها' },
    ]
  },
  {
    name: 'استخدام و کاریابی',
    subCategories: [
      { name: 'اداری و مدیریت' },
      { name: 'سرایداری و نظافت' },
      { name: 'رایانه و فناوری اطلاعات' },
      { name: 'مالی و حسابداری و حقوقی' },
      { name: 'بازاریابی و فروش' },
      { name: 'صنعتی و فنی و مهندسی' },
      { name: 'آموزشی' },
      { name: 'حمل و نقل' },
      { name: 'درمانی و زیبایی و بهداشتی' },
      { name: 'هنری و رسانه' },
    ]
  }
];

async function seedInitialCategories() {
  const batch = writeBatch(db);

  const addCategoryRecursive = (categoryData: any, parentId: string | null = null) => {
    const newDocRef = doc(categoryCollection); // Client-side ID generation
    const slug = categoryData.name.toLowerCase()
      .replace(/\s+/g, '-') 
      .replace(/[^a-z0-9-آ-ی]/g, '')
      .replace(/--+/g, '-'); 

    const newCategory = {
      name: categoryData.name,
      label: categoryData.name,
      value: slug,
      slug: slug,
      parentId: parentId,
      description: categoryData.description || null,
      specificFields: categoryData.specificFields || [],
    };
    batch.set(newDocRef, newCategory);

    if (categoryData.subCategories) {
      categoryData.subCategories.forEach((subCat: any) => {
        addCategoryRecursive(subCat, newDocRef.id);
      });
    }
  };

  initialCategories.forEach(cat => addCategoryRecursive(cat));
  
  await batch.commit();
  console.log("Firestore categories seeded successfully.");
}


export async function getCategories(): Promise<Category[]> {
  try {
    // One-time check to seed the database if it's empty
    const countSnapshot = await getCountFromServer(categoryCollection);
    if (countSnapshot.data().count === 0) {
      console.log("Categories collection is empty, seeding initial data...");
      await seedInitialCategories();
    }
    
    // Proceed with fetching categories as usual
    const querySnapshot = await getDocs(query(categoryCollection, orderBy('name', 'asc')));
    const allCategories: Category[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Category));

    const categoryMap = new Map(allCategories.map(cat => [cat.id, { ...cat, subCategories: [] as Category[] }]));
    const nestedCategories: Category[] = [];

    allCategories.forEach(cat => {
      const catWithSubcategories = categoryMap.get(cat.id)!;
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        categoryMap.get(cat.parentId)?.subCategories.push(catWithSubcategories);
      } else {
        nestedCategories.push(catWithSubcategories);
      }
    });

    return nestedCategories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

const CreateCategorySchema = z.object({
  name: z.string().min(1, 'نام الزامی است.'),
  slug: z.string().min(1, 'نامک الزامی است.').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'نامک فقط میتواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد.'),
  parentId: z.string().nullable().optional(),
  description: z.string().optional(),
});

export async function createCategory(data: z.infer<typeof CreateCategorySchema>): Promise<{ success: boolean; message: string }> {
  const validatedData = CreateCategorySchema.safeParse(data);
  if (!validatedData.success) {
    return { success: false, message: validatedData.error.errors.map(e => e.message).join('\n') };
  }
  
  const slugQuery = query(categoryCollection, where('slug', '==', validatedData.data.slug));
  const slugSnapshot = await getDocs(slugQuery);
  if (!slugSnapshot.empty) {
    return { success: false, message: 'این نامک قبلاً استفاده شده است.' };
  }
  
  try {
    await addDoc(categoryCollection, {
      name: validatedData.data.name,
      label: validatedData.data.name, 
      value: validatedData.data.slug, 
      slug: validatedData.data.slug,
      parentId: validatedData.data.parentId || null,
      description: validatedData.data.description || null,
      specificFields: [], 
    });
    return { success: true, message: 'دسته‌بندی با موفقیت ایجاد شد.' };
  } catch (error) {
    console.error("Error creating category:", error);
    return { success: false, message: 'خطایی در ایجاد دسته‌بندی رخ داد.' };
  }
}

const UpdateCategorySchema = CreateCategorySchema.extend({
  id: z.string()
});

export async function updateCategory(data: z.infer<typeof UpdateCategorySchema>): Promise<{ success: boolean; message: string }> {
  const validatedData = UpdateCategorySchema.safeParse(data);
  if (!validatedData.success) {
    return { success: false, message: validatedData.error.errors.map(e => e.message).join('\n') };
  }
  
  const { id, ...updateData } = validatedData.data;
  
  const slugQuery = query(categoryCollection, where('slug', '==', updateData.slug));
  const slugSnapshot = await getDocs(slugQuery);
  if (!slugSnapshot.empty && slugSnapshot.docs[0].id !== id) {
    return { success: false, message: 'این نامک قبلاً استفاده شده است.' };
  }
  
  try {
    const docRef = doc(db, 'categories', id);
    await updateDoc(docRef, {
      name: updateData.name,
      label: updateData.name,
      value: updateData.slug,
      slug: updateData.slug,
      parentId: updateData.parentId || null,
      description: updateData.description || null,
    });
    return { success: true, message: 'دسته‌بندی با موفقیت به‌روزرسانی شد.' };
  } catch (error) {
    console.error("Error updating category:", error);
    return { success: false, message: 'خطایی در به‌روزرسانی دسته‌بندی رخ داد.' };
  }
}

export async function deleteCategory(id: string): Promise<{ success: boolean; message: string }> {
  try {
    const childrenQuery = query(categoryCollection, where('parentId', '==', id));
    const childrenSnapshot = await getDocs(childrenQuery);
    if (!childrenSnapshot.empty) {
      return { success: false, message: 'نمی‌توانید دسته‌بندی‌ای که دارای فرزند است را حذف کنید.' };
    }
    
    await deleteDoc(doc(db, 'categories', id));
    return { success: true, message: "دسته‌بندی با موفقیت حذف شد." };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { success: false, message: "مشکلی در حذف دسته‌بندی پیش آمد." };
  }
}

// --- CHAT ACTIONS ---

const getChatDocId = (uid1: string, uid2: string) => [uid1, uid2].sort().join('_');

/**
 * Gets an existing chat between two users or creates a new one.
 */
export async function getOrCreateChat(uid1: string, uid2: string): Promise<string> {
    const chatId = getChatDocId(uid1, uid2);
    const chatRef = doc(db, 'chats', chatId);
    
    try {
        const chatSnap = await getDoc(chatRef);
        if (chatSnap.exists()) {
            return chatId;
        } else {
            // Create chat document
            await setDoc(chatRef, {
                users: [uid1, uid2],
                createdAt: serverTimestamp(),
                lastMessage: null,
            });
            // Also add chat references to both users subcollections for easier querying
            const user1ChatRef = doc(db, `users/${uid1}/chats`, chatId);
            const user2ChatRef = doc(db, `users/${uid2}/chats`, chatId);
            const batch = writeBatch(db);
            batch.set(user1ChatRef, { companionId: uid2 });
            batch.set(user2ChatRef, { companionId: uid1 });
            await batch.commit();

            return chatId;
        }
    } catch (error) {
        console.error("Error getting or creating chat:", error);
        throw new Error("Could not initiate chat session.");
    }
}


/**
 * Sends a message in a specific chat.
 */
const SendMessageSchema = z.object({
  chatId: z.string(),
  senderId: z.string(),
  text: z.string().min(1),
  type: z.enum(['text', 'image', 'audio', 'video']).default('text'),
  mediaUrl: z.string().optional(),
  replyTo: z.object({
    messageId: z.string(),
    text: z.string(),
    senderName: z.string(),
  }).nullable().optional(),
});
type SendMessageData = z.infer<typeof SendMessageSchema>;

export async function sendMessage(data: SendMessageData): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const validation = SendMessageSchema.safeParse(data);
    if (!validation.success) {
        console.error("Invalid message data:", validation.error);
        return { success: false, error: "Invalid message data." };
    }
    
    const { chatId, ...messageData } = validation.data;
    const messagesColRef = collection(db, `chats/${chatId}/messages`);
    const chatDocRef = doc(db, 'chats', chatId);

    try {
        const timestamp = serverTimestamp();
        const docRef = await addDoc(messagesColRef, {
            ...messageData,
            timestamp,
        });

        // Update last message on chat document for previews
        await updateDoc(chatDocRef, {
            lastMessage: {
                text: messageData.text,
                senderId: messageData.senderId,
                timestamp,
            },
        });

        return { success: true, messageId: docRef.id };
    } catch (error) {
        console.error("Error sending message:", error);
        return { success: false, error: "Failed to send message." };
    }
}
