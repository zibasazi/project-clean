
import { RequestFeed } from "@/components/request-feed";
import { MOCK_REQUESTS } from '@/lib/mock-requests';

export default function Home() {
  return (
    <div className="min-h-screen bg-muted/20 dark:bg-background flex flex-col">
      <RequestFeed initialRequests={MOCK_REQUESTS} />
    </div>
  );
}
