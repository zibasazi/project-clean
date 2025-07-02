'use client';

import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  name: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('mb-4', className)}>
      <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        {items.map((item, index) => (
          <React.Fragment key={item.href}>
            <li>
              <Link
                href={item.href}
                className={cn(
                  'hover:text-primary transition-colors',
                  index === items.length - 1 ? 'font-semibold text-foreground pointer-events-none' : ''
                )}
                aria-current={index === items.length - 1 ? 'page' : undefined}
              >
                {item.name}
              </Link>
            </li>
            {index < items.length - 1 && (
              <li aria-hidden="true" className="select-none text-muted-foreground/60">
                /
              </li>
            )}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}
