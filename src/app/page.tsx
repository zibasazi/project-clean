
import { RequestFeed } from "@/components/request-feed";

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-muted/20 dark:bg-background">
      {/* The RequestForm component is removed from here as it will be in a modal */}
      <RequestFeed />
    </div>
  );
}
