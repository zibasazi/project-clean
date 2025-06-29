
import * as React from 'react';

// This layout applies to /admin and everything inside it.
// The (protected) group has its own layout that will be rendered inside this one,
// effectively wrapping the protected routes.
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
