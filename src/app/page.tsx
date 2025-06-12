
import { RequestFeed } from "@/components/request-feed";

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-muted/20 dark:bg-background">
      <RequestFeed />
    </div>
  );
}

