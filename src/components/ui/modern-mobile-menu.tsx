
'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface InteractiveMenuItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
}

const defaultAccentColor = 'var(--component-active-color-default)';

export const InteractiveMenu: React.FC<{ items: InteractiveMenuItem[], accentColor?: string }> = ({ items = [], accentColor }) => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
      if (activeIndex >= items.length) {
          setActiveIndex(0);
      }
  }, [items, activeIndex]);

  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const itemRefs = useRef<(HTMLAnchorElement | HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const setLineWidths = () => {
      itemRefs.current.forEach((itemEl, index) => {
        const textEl = textRefs.current[index];
        if (itemEl && textEl) {
          const textWidth = textEl.offsetWidth;
          if (index === activeIndex) {
            itemEl.style.setProperty('--lineWidth', `${textWidth}px`);
          }
        }
      });
    };

    setLineWidths();
    window.addEventListener('resize', setLineWidths);
    return () => {
      window.removeEventListener('resize', setLineWidths);
    };
  }, [activeIndex, items]);

  const handleItemClick = (index: number) => {
    setActiveIndex(index);
    const item = items[index];
    if (item.onClick) {
        item.onClick();
    }
  };

  const navStyle = useMemo(() => {
      const activeColor = accentColor || defaultAccentColor;
      return { '--component-active-color': activeColor } as React.CSSProperties;
  }, [accentColor]);

  return (
    <nav
      className="menu"
      role="navigation"
      style={navStyle}
    >
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        const IconComponent = item.icon;

        const commonProps = {
          className: `menu__item ${isActive ? 'active' : ''}`,
          onClick: () => handleItemClick(index),
          ref: (el: any) => (itemRefs.current[index] = el),
          style: { '--lineWidth': '0px' } as React.CSSProperties,
          'aria-label': item.label,
        };
        
        const content = (
            <>
                <div className="menu__icon">
                <IconComponent className="icon" />
                </div>
                <strong
                className={`menu__text ${isActive ? 'active' : ''}`}
                ref={(el) => (textRefs.current[index] = el)}
                >
                {item.label}
                </strong>
            </>
        );

        if (item.href) {
          return (
            <Link key={item.label} href={item.href} {...commonProps}>
              {content}
            </Link>
          );
        }

        return (
          <button key={item.label} {...commonProps}>
            {content}
          </button>
        );
      })}
    </nav>
  );
};
