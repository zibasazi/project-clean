
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Request as RequestData } from '@/lib/mock-requests';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { Metadata, ResolvingMetadata } from 'next';
import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fa';

dayjs.extend(jalaliday);
dayjs.extend(relativeTime);
dayjs.locale('fa');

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
            return null;
        }
    } catch (error) {
        console.error("Error fetching request:", error);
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
  
  const title = `نیاز به: ${request.description.substring(0, 50)}...`;
  const description = `درخواست ثبت شده توسط ${request.userName} در دسته ${request.category} و شهر ${request.location}. ${request.description.substring(0, 160)}...`;

  const requestSchema = {
    "@context": "https://schema.org",
    "@type": "Demand",
    "sku": request.id,
    "name": title,
    "description": request.description,
    "category": request.category,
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

    const formattedDate = dayjs(request.timestamp).fromNow();

    return (
        <div className="bg-muted/30 min-h-screen py-8" dir="rtl">
            <div className="container mx-auto max-w-3xl">
                <div className="mb-4">
                     <Button asChild variant="ghost">
                        <Link href="/">
                            <ArrowLeft className="h-4 w-4 me-2" />
                            بازگشت به لیست
                        </Link>
                    </Button>
                </div>
                <Card className="shadow-lg">
                    <CardHeader className="p-6">
                        <div className="flex items-center gap-4">
                            <Avatar className="w-16 h-16 border">
                                <AvatarImage src={request.avatarImage} alt={request.userName} data-ai-hint="person avatar" />
                                <AvatarFallback>{request.avatarFallback}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <CardTitle className="text-2xl mb-1">{request.userName}</CardTitle>
                                <CardDescription>
                                    ثبت شده {formattedDate} در دسته <Badge variant="secondary">{request.category}</Badge>
                                </CardDescription>
                            </div>
                            <div className="text-left">
                                 <Badge variant="outline" className="text-lg py-1 px-3">{request.location}</Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="prose prose-lg dark:prose-invert max-w-none whitespace-pre-line">
                            <p>{request.description}</p>
                        </div>

                        {request.specifics && Object.keys(request.specifics).length > 0 && (
                            <>
                                <Separator className="my-6" />
                                <h3 className="text-xl font-semibold mb-4">جزئیات بیشتر</h3>
                                <ul className="list-disc list-inside space-y-2 rounded-md bg-muted/50 p-4">
                                    {Object.entries(request.specifics).map(([key, value]) => (
                                        <li key={key}>
                                            <span className="font-semibold">{key}:</span> {value}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </CardContent>
                    <CardFooter className="p-6 bg-muted/30">
                        <Button size="lg" className="w-full text-base">
                            <MessageSquare className="w-5 h-5 ms-2" />
                            ارسال پیشنهاد
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}

// Revalidate data every 5 minutes
export const revalidate = 300;
