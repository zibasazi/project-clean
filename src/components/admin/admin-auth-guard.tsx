'use client';

import { ReactNode } from 'react';

interface AdminAuthGuardProps {
  children: ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  return <>{children}</>;
}