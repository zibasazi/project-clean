
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import type { Request as RequestData } from '@/lib/mock-requests';
import { RequestDetailClientPage } from './client-page';

async function getRequest(id: string) {
  const requestRef = doc(db, 'requests', id);
  const requestSnap = await getDoc(requestRef);

  if (!requestSnap.exists()) {
    return null;
  }

  const data = requestSnap.data();
  // Serialize the request data
  const request: RequestData = {
    ...(data as any),
    id: requestSnap.id,
    timestamp: data.timestamp?.toMillis() || Date.now(),
  };

  return request;
}

export default async function RequestDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const request = await getRequest(params.id);

  if (!request) {
    notFound();
  }

  return <RequestDetailClientPage initialRequest={request} />;
}
