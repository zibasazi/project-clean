
'use client';

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface DockMenuItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
}

const MotionLink = motion(Link);

const DockItem = ({
  item,
  mouseX,
  onItemClick,
  isActive
}: {
  item: DockMenuItem;
  mouseX: ReturnType<typeof useMotionValue>;
  onItemClick: () => void;
  isActive: boolean;
}) => {
  const itemRef = React.useRef<HTMLButtonElement & HTMLAnchorElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = itemRef.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-150, 0, 150], [48, 80, 48]);
  const width = useSpring(widthSync, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });

  const Icon = item.icon;
  
  const commonClass = cn(
      "relative flex items-center justify-center aspect-square rounded-full bg-card/70 backdrop-blur-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50",
      isActive ? 'bg-primary text-primary-foreground' : 'text-foreground/80 hover:bg-muted'
  );

  const content = (
    <div className="flex items-center justify-center">
      <Icon className="h-6 w-6" />
      <span className="sr-only">{item.label}</span>
    </div>
  );

  return (
    <div className="group relative flex flex-col items-center gap-2">
      <motion.div
        whileHover={{ y: -4 }}
        className="flex items-center justify-center"
        transition={{ type: 'spring', stiffness: 300, damping: 10 }}
      >
        {item.href ? (
          <MotionLink
            ref={itemRef as React.Ref<HTMLAnchorElement>}
            href={item.href}
            className={commonClass}
            style={{ width }}
            onClick={onItemClick}
          >
            {content}
          </MotionLink>
        ) : (
          <motion.button 
            ref={itemRef as React.Ref<HTMLButtonElement>}
            className={commonClass}
            style={{ width }}
            onClick={onItemClick}
          >
            {content}
          </motion.button>
        )}
      </motion.div>
      <div className="pointer-events-none absolute bottom-full mb-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-lg">
          {item.label}
        </div>
        <div className="absolute bottom-[-4px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-foreground"></div>
      </div>
    </div>
  );
};


export const DockMenu: React.FC<{ items: DockMenuItem[]; className?: string }> = ({
  items = [],
  className,
}) => {
  const mouseX = useMotionValue(Infinity);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const handleItemClick = (index: number) => {
    setActiveIndex(index);
    const item = items[index];
    if (item.onClick) {
      item.onClick();
    }
  };

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        'mx-auto flex h-16 items-end gap-3 rounded-2xl border bg-card/50 px-3 pb-2.5 backdrop-blur-lg shadow-2xl shadow-primary/10',
        className
      )}
    >
      {items.map((item, i) => (
        <DockItem
          key={item.label}
          item={item}
          mouseX={mouseX}
          onItemClick={() => handleItemClick(i)}
          isActive={i === activeIndex}
        />
      ))}
    </motion.div>
  );
};
