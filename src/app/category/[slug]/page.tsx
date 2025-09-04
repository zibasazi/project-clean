
import { getCategoryDataBySlug, getRequests } from '@/app/actions';
import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import CategoryPageClient from './CategoryPageClient';

type CategoryPageParams = { params: { slug: string } };

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCategoryDataBySlug(slug);

  if (!data) {
    return {
      title: 'دسته‌بندی یافت نشد',
    };
  }

  const { category, breadcrumbs } = data;
  const title = `نیازمندی‌های ${category.name} | نیازفایندر`;
  const description = category.description || `آخرین نیازمندی‌ها و آگهی‌های مربوط به ${category.name} را در نیازفایندر بیابید.`;
  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `https://niazfinder.firebaseapp.com/category/${item.slug}` // Replace with actual domain
    }))
  };

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${category.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/category/${category.slug}`,
      type: 'website',
    },
    other: {
      'json-ld': JSON.stringify(breadcrumbList),
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categoryData = await getCategoryDataBySlug(slug);

  if (!categoryData) {
    notFound();
  }

  const { category, breadcrumbs } = categoryData;

  const initialRequestsData = await getRequests({
    category: category.slug,
    sort: 'newest',
    location: null,
    lastDocId: null,
  });

  return (
    <CategoryPageClient
      initialRequests={initialRequestsData.requests}
      initialNextCursor={initialRequestsData.nextCursor}
      initialHasMore={initialRequestsData.hasMore}
      category={category}
      breadcrumbs={breadcrumbs}
    />
  );
}

// Revalidate data every 5 minutes
export const revalidate = 300;
