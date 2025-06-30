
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
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData } from '@/lib/mock-requests';
import { z } from 'zod';

const PAGE_SIZE = 15;

const FilterSchema = z.object({
  lastDocId: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
});

type GetRequestsParams = z.infer<typeof FilterSchema>;

export async function getRequests(params: GetRequestsParams): Promise<{
  requests: RequestData[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const validatedParams = FilterSchema.safeParse(params);
  if (!validatedParams.success) {
    throw new Error('Invalid request parameters');
  }
  const { lastDocId, category, location, sort } = validatedParams.data;

  const requestsCollection = collection(db, 'requests');
  let q: Query = query(requestsCollection);

  if (category) {
    q = query(
      q,
      where('category', '>=', category),
      where('category', '<=', category + '\uf8ff')
    );
  }
  if (location && location !== 'همه ایران') {
    q = query(q, where('location', '==', location));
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
    } as RequestData;
  });

  const nextCursor =
    querySnapshot.docs.length > 0
      ? querySnapshot.docs[querySnapshot.docs.length - 1].id
      : null;
  const hasMore = requests.length === PAGE_SIZE;

  return { requests, nextCursor, hasMore };
}
