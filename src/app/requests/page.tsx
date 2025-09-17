
import React from 'react';
import { WireframeRequestListing } from '@/components/requests/wireframe-request-listing';
import { testRequests } from '@/lib/mock-data';
import type { Ad } from '@/models/ad-ecosystem';

export default function RequestsPage() {
  // تبدیل داده‌های Ad به مدل مورد انتظار Request
  const mapAdToRequest = (ad: Ad) => ({
    id: ad.id,
    title: ad.title,
    description: ad.description,
    category: ad.category,
    subcategory: '',
    price: 0,
    currency: 'IRR',
    location: ad.province + '، ' + ad.city,
    neighborhood: ad.neighborhood || '',
    city: ad.city,
    province: ad.province,
    status: ad.status === 'approved' ? 'active' : ad.status,
    priority: 'medium',
    tags: [],
    images: ad.images || [],
    author: {
      id: ad.userId,
      name: ad.userName,
      username: ad.username,
      avatar: ad.avatarImage,
      isVerified: true,
      rating: 5,
      reviewsCount: 0,
    },
    createdAt: ad.timestamp,
    updatedAt: ad.timestamp,
    expiresAt: undefined,
    viewsCount: ad.views || 0,
    likesCount: 0,
    commentsCount: ad.comments?.length || 0,
    sharesCount: 0,
    isLiked: false,
    isBookmarked: false,
    isFollowing: false,
    metadata: {
      specifications: ad.specifics || {},
      features: [],
      requirements: [],
      contactInfo: {
        phone: '',
        email: ad.email || '',
      },
    },
  });

  const [requests, setRequests] = React.useState<any[]>(testRequests.map(mapAdToRequest));
  const handleRequestClick = (request: any) => {
    window.location.href = `/requests/${request.id}`;
  };
  const handleRequestAction = (request: any, action: string) => {
    alert(`Action: ${action} for request: ${request.title}`);
  };
  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">لیست آگهی‌ها</h1>
      <WireframeRequestListing
        requests={requests}
        onRequestClick={handleRequestClick}
        onRequestAction={handleRequestAction}
        onFilterChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        onSearch={() => {}}
      />
    </div>
  );
}
