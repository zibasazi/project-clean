import type { Metadata } from 'next';
import RequestDetailsClient from './RequestDetailsClient';

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata(
  { params }: PageProps
): Promise<Metadata> {
    const resolvedParams = await params;
    // Get request data for metadata
    const { mockRequests } = await import('@/lib/mock-data');
    const request = mockRequests.find(req => req.id === resolvedParams.id);
    
    const title = request ? `${request.title} | نیازفایندر` : 'جزئیات آگهی | نیازفایندر';
    const description = request ? request.description.substring(0, 160) + '...' : 'مشاهده جزئیات کامل آگهی و نیازمندی ثبت شده در سایت نیازفایندر.';

    return {
        title,
        description,
        openGraph: {
        title,
        description,
        type: 'article',
        url: `/requests/${resolvedParams.id}`,
        images: request?.avatarImage ? [request.avatarImage] : undefined,
        },
        twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: request?.avatarImage ? [request.avatarImage] : undefined,
        },
    };
}


export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    return <RequestDetailsClient requestId={resolvedParams.id} />;
}

export const revalidate = 300;
