'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export interface InteractiveMenuItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
}

const defaultAccentColor = 'var(--component-active-color-default)';

const InteractiveMenu: React.FC<{ items: InteractiveMenuItem[], accentColor?: string }> = ({ items = [], accentColor }) => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
      if (activeIndex >= items.length) {
          setActiveIndex(0);
      }
  }, [items, activeIndex]);

  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
    if (item.href) {
        router.push(item.href);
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

        return (
          <button
            key={item.label}
            className={`menu__item ${isActive ? 'active' : ''}`}
            onClick={() => handleItemClick(index)}
            ref={(el) => (itemRefs.current[index] = el)}
            style={{ '--lineWidth': '0px' } as React.CSSProperties}
          >
            <div className="menu__icon">
              <IconComponent className="icon" />
            </div>
            <strong
              className={`menu__text ${isActive ? 'active' : ''}`}
              ref={(el) => (textRefs.current[index] = el)}
            >
              {item.label}
            </strong>
          </button>
        );
      })}
    </nav>
  );
};

export { InteractiveMenu };
