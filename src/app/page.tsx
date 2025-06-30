
import { RequestFeed } from '@/components/request-feed';
import { getRequests } from '@/app/actions';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'آخرین نیازمندی‌ها و آگهی‌ها',
  description: 'آخرین نیازمندی‌های ثبت شده در دسته‌بندی‌های مختلف را مشاهده کنید و پیشنهاد خود را برای آن‌ها ارسال کنید.',
};

export default async function Home() {
  const { requests, nextCursor, hasMore } = await getRequests({
    sort: 'newest',
  });

  return (
    <main
      className="flex h-screen flex-col items-center justify-center bg-muted/20 dark:bg-background"
      dir="rtl"
    >
      <RequestFeed
        initialRequests={requests}
        initialNextCursor={nextCursor}
        initialHasMore={hasMore}
      />
    </main>
  );
}
