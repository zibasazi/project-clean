
import type { Metadata } from 'next';
import { Suspense } from 'react';
import CategoryPageClient from './CategoryPageClient';
import { ALL_CATEGORIES } from '@/lib/categories';

type PageProps = {
  params: {
    slug: string;
  };
};

export async function generateMetadata(
  { params }: PageProps
): Promise<Metadata> {
    // To prevent build-time errors, we provide generic metadata
    // and rely on the client component to display the dynamic category name.
    const title = `نیازمندی‌ها در دسته ${params.slug.replace(/-/g, ' ')} | نیازفایندر`;
    const description = `آخرین نیازمندی‌ها و آگهی‌های مربوط به دسته ${params.slug.replace(/-/g, ' ')} را در نیازفایندر بیابید.`;

    return {
        title,
        description,
        alternates: {
        canonical: `/category/${params.slug}`,
        },
        openGraph: {
        title,
        description,
        url: `/category/${params.slug}`,
        type: 'website',
        },
    };
}


// Disable static generation for now to avoid build issues
export const dynamic = 'force-dynamic';


export default async function CategoryPage({ params }: PageProps) {
  // We are no longer pre-fetching category data on the server for the initial render
  // to avoid build-time dependency on the database.
  // The client component will fetch all necessary data.
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CategoryPageClient
        slug={params.slug}
      />
    </Suspense>
  );
}

// Revalidate data every 5 minutes
export const revalidate = 300;
