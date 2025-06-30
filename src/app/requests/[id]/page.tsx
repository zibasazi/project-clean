
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import type { Request as RequestData } from '@/lib/mock-requests';
import { RequestDetailClientPage } from './client-page';
import type { Metadata, ResolvingMetadata } from 'next';

async function getRequest(id: string): Promise<RequestData | null> {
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

// Helper to truncate text for meta description
const truncateTextForMeta = (text: string, length = 155) => {
    if (!text) return '';
    const cleanedText = text.replace(/\s+/g, ' ').trim();
    if (cleanedText.length <= length) return cleanedText;
    return cleanedText.substring(0, length).trim() + '...';
};

// Dynamic metadata generation for SEO
export async function generateMetadata(
  { params }: { params: { id: string } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const request = await getRequest(params.id);

  if (!request) {
    return {
      title: 'درخواست یافت نشد',
    };
  }

  const title = request.description.split('\n')[0];
  const description = truncateTextForMeta(request.description);
  
  return {
    title: title,
    description: description,
    openGraph: {
      title: title,
      description: description,
      url: `/requests/${request.id}`,
      type: 'article',
      publishedTime: new Date(request.timestamp).toISOString(),
      authors: [request.userName],
    },
    alternates: {
      canonical: `/requests/${request.id}`,
    },
  };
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

  // --- JSON-LD Schema Generation ---
  const title = request.description.split('\n')[0];
  const baseUrl = "https://niazfinder.firebaseapp.com"; // This should be your production URL
  const categoryParts = request.category.split(' > ');

  const breadcrumbItems = [
      { "@type": "ListItem", "position": 1, "name": "خانه", "item": baseUrl },
      { "@type": "ListItem", "position": 2, "name": categoryParts[0].trim(), "item": `${baseUrl}?category=${encodeURIComponent(categoryParts[0].trim())}` }
  ];

  let currentPos = 3;
  if (categoryParts.length > 1) {
      breadcrumbItems.push({
          "@type": "ListItem",
          "position": currentPos++,
          "name": categoryParts[1].trim(),
          "item": `${baseUrl}?category=${encodeURIComponent(request.category)}`
      });
  }
   breadcrumbItems.push({
      "@type": "ListItem",
      "position": currentPos,
      "name": title,
      "item": `${baseUrl}/requests/${request.id}`
  });

  const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbItems
  };

  const demandSchema = {
      "@context": "https://schema.org",
      "@type": "Demand",
      "name": title,
      "description": request.description,
      "sku": request.id, // Using id as a unique identifier
      "datePosted": new Date(request.timestamp).toISOString(),
      "seller": { // In Demand schema, 'seller' is the one who places the demand
          "@type": "Person",
          "name": request.userName
      },
      "itemOffered": {
          "@type": "Thing",
          "name": title
      }
  };
  // --- End Schema Generation ---

  return (
    <>
      <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(demandSchema) }}
      />
      <RequestDetailClientPage initialRequest={request} />
    </>
  );
}
