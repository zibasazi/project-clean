
import { RequestFeed } from "@/components/request-feed";

export default function Home() {
  return (
    <div className="min-h-screen bg-muted/20 dark:bg-background flex flex-col">
      <RequestFeed />
    </div>
  );
}
