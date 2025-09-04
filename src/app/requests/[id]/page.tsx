import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData } from '@/lib/mock-requests';
import { notFound } from 'next/navigation';
import type { Metadata, ResolvingMetadata } from 'next';
import RequestDetailsClient from './RequestDetailsClient';
import { USE_LOCAL_BACKEND, LOCAL_API_BASE } from '@/lib/runtime-config';

// Helper function to fetch request data
async function getRequest(id: string): Promise<RequestData | null> {
    try {
        if (USE_LOCAL_BACKEND) {
            const res = await fetch(`${LOCAL_API_BASE}/requests/${id}`, { cache: 'no-store' });
            if (!res.ok) return null;
            const data = await res.json();
            if (!data) return null;
            return { ...data, timestamp: data.createdAt || Date.now(), status: data.status || 'approved' } as RequestData;
        }
        const docRef = doc(db, 'requests', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            // Ensure the document is an approved request before showing it
            if (data.status !== 'approved') {
                return null;
            }
            return {
                id: docSnap.id,
                ...data,
                timestamp: data.timestamp?.toMillis?.() || Date.now(),
            } as RequestData;
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error fetching request:", error);
        return null; // Return null on any error
    }
}

// Function to generate dynamic metadata for SEO
export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id } = await params;
  const request = await getRequest(id);

  if (!request) {
    return {
      title: 'درخواست یافت نشد',
    }
  }
  
  const title = `نیاز به: ${request.title}`;
  const description = `درخواست ثبت شده توسط ${request.userName} در دسته ${request.categoryPath || 'نامشخص'} و شهر ${request.city}. ${request.description.substring(0, 160)}...`;

  const requestSchema = {
    "@context": "https://schema.org",
    "@type": "Demand",
    "sku": request.id,
    "name": request.title,
    "description": request.description,
    "category": request.categoryPath || "نامشخص",
    "areaServed": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": request.city,
        "addressRegion": request.province
      }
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
export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const request = await getRequest(id);

    if (!request) {
        notFound();
    }

    return <RequestDetailsClient request={request} />;
}

// Revalidate data every 5 minutes
export const revalidate = 300;
