// Convert Real Ads to Request Format for compatibility
import { realAds, RealAd } from './real-ads';
import { realUsers } from './real-users';
import type { Request as RequestData } from '@/lib/mock-requests';

// RequestData interface is imported from mock-requests.ts

// Convert RealAd to RequestData format (compatible with mock-requests.ts)
export const convertAdToRequest = (ad: RealAd): RequestData => {
  return {
    id: ad.id,
    title: ad.title,
    userId: ad.seller.uid,
    userName: ad.seller.displayName,
    username: ad.seller.username,
    avatarFallback: ad.seller.displayName.charAt(0),
    avatarImage: ad.seller.avatar,
    email: ad.contactInfo.email,
    category: ad.category,
    categoryPath: `${ad.category} / ${ad.subcategory}`,
    description: ad.description,
    timestamp: ad.createdAt,
    province: ad.province,
    city: ad.city,
    neighborhood: ad.location.split('،')[1]?.trim() || '',
    jumps: ad.views,
    status: ad.status === 'active' ? 'approved' : 'pending',
    specifics: {
      price: ad.price,
      currency: ad.currency,
      images: ad.images,
      tags: ad.tags,
      priority: ad.priority,
      views: ad.views,
      likes: ad.likes,
      shares: ad.shares,
      userRating: ad.seller.rating,
      userVerified: ad.seller.isVerified,
      contactInfo: ad.contactInfo,
      features: ad.features,
      specifications: ad.specifications
    }
  };
};

// Export real requests (converted from real ads)
export const realRequests: RequestData[] = realAds.map(convertAdToRequest);

// Helper functions
export const getRequestById = (id: string): RequestData | undefined => {
  return realRequests.find(request => request.id === id);
};

export const getRequestsByCategory = (category: string): RequestData[] => {
  return realRequests.filter(request => request.category === category);
};

export const getRequestsByUser = (userId: string): RequestData[] => {
  return realRequests.filter(request => request.userId === userId);
};

export const getActiveRequests = (): RequestData[] => {
  return realRequests.filter(request => request.status === 'active');
};

export const searchRequests = (query: string): RequestData[] => {
  const lowercaseQuery = query.toLowerCase();
  return realRequests.filter(request => 
    request.title.toLowerCase().includes(lowercaseQuery) ||
    request.description.toLowerCase().includes(lowercaseQuery) ||
    request.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  );
};

export const incrementRequestViews = (requestId: string): void => {
  const request = getRequestById(requestId);
  if (request) {
    request.views += 1;
  }
};

export const likeRequest = (requestId: string): void => {
  const request = getRequestById(requestId);
  if (request) {
    request.likes += 1;
  }
};

export const shareRequest = (requestId: string): void => {
  const request = getRequestById(requestId);
  if (request) {
    request.shares += 1;
  }
};
