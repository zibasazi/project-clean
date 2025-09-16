/**
 * Wireframe Layout Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive layout system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';

// Wireframe Layout Props
interface WireframeLayoutProps extends WireframeProps {
  children: React.ReactNode;
  direction?: 'row' | 'column';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  gap?: keyof typeof SPACING_SCALE;
  className?: string;
}

// Wireframe Container Component
export const WireframeContainer: React.FC<WireframeLayoutProps> = ({
  children,
  maxWidth = 'xl',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const containerClasses = cn(
    'mx-auto w-full',
    `max-w-${maxWidth}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={containerClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Header Component
export const WireframeHeader: React.FC<WireframeLayoutProps> = ({
  children,
  padding = 'lg',
  margin = 'md',
  shadow = 'md',
  zIndex = 'sticky',
  className,
  ...props
}) => {
  const headerClasses = cn(
    'w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    `shadow-${shadow}`,
    `z-${zIndex}`,
    'sticky top-0',
    className
  );

  return (
    <header className={headerClasses} {...props}>
      {children}
    </header>
  );
};

// Wireframe Footer Component
export const WireframeFooter: React.FC<WireframeLayoutProps> = ({
  children,
  padding = 'lg',
  margin = 'md',
  shadow = 'md',
  className,
  ...props
}) => {
  const footerClasses = cn(
    'w-full bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    `shadow-${shadow}`,
    className
  );

  return (
    <footer className={footerClasses} {...props}>
      {children}
    </footer>
  );
};

// Wireframe Main Content Component
export const WireframeMain: React.FC<WireframeLayoutProps> = ({
  children,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const mainClasses = cn(
    'flex-1 w-full',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <main className={mainClasses} {...props}>
      {children}
    </main>
  );
};

// Wireframe Sidebar Component
export const WireframeSidebar: React.FC<WireframeLayoutProps> => ({
  children,
  padding = 'lg',
  margin = 'md',
  shadow = 'sm',
  className,
  ...props
}) => {
  const sidebarClasses = cn(
    'w-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    `shadow-${shadow}`,
    'lg:w-80 lg:flex-shrink-0',
    className
  );

  return (
    <aside className={sidebarClasses} {...props}>
      {children}
    </aside>
  );
};

// Wireframe Grid Component
export const WireframeGrid: React.FC<WireframeLayoutProps & {
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  gap?: keyof typeof SPACING_SCALE;
}> = ({
  children,
  cols = 12,
  gap = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const gridClasses = cn(
    'grid w-full',
    `grid-cols-${cols}`,
    `gap-${gap}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={gridClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Flex Component
export const WireframeFlex: React.FC<WireframeLayoutProps> = ({
  children,
  direction = 'row',
  align = 'start',
  justify = 'start',
  wrap = 'nowrap',
  gap = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const flexClasses = cn(
    'flex w-full',
    `flex-${direction}`,
    `items-${align}`,
    `justify-${justify}`,
    `flex-${wrap}`,
    `gap-${gap}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={flexClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Section Component
export const WireframeSection: React.FC<WireframeLayoutProps> = ({
  children,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const sectionClasses = cn(
    'w-full',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <section className={sectionClasses} {...props}>
      {children}
    </section>
  );
};

// Wireframe Card Component
export const WireframeCard: React.FC<WireframeLayoutProps> = ({
  children,
  padding = 'lg',
  margin = 'md',
  shadow = 'md',
  borderRadius = 'lg',
  className,
  ...props
}) => {
  const cardClasses = cn(
    'w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700',
    `p-${padding}`,
    `m-${margin}`,
    `shadow-${shadow}`,
    `rounded-${borderRadius}`,
    className
  );

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Stack Component (Vertical Layout)
export const WireframeStack: React.FC<WireframeLayoutProps> = ({
  children,
  gap = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const stackClasses = cn(
    'flex flex-col w-full',
    `gap-${gap}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={stackClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe HStack Component (Horizontal Layout)
export const WireframeHStack: React.FC<WireframeLayoutProps> = ({
  children,
  gap = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const hstackClasses = cn(
    'flex flex-row w-full',
    `gap-${gap}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={hstackClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe VStack Component (Vertical Layout)
export const WireframeVStack: React.FC<WireframeLayoutProps> = ({
  children,
  gap = 'md',
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const vstackClasses = cn(
    'flex flex-col w-full',
    `gap-${gap}`,
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  return (
    <div className={vstackClasses} {...props}>
      {children}
    </div>
  );
};

// Wireframe Spacer Component
export const WireframeSpacer: React.FC<{
  size?: keyof typeof SPACING_SCALE;
  direction?: 'horizontal' | 'vertical';
  className?: string;
}> = ({ size = 'md', direction = 'vertical', className }) => {
  const spacerClasses = cn(
    direction === 'vertical' ? `h-${size}` : `w-${size}`,
    className
  );

  return <div className={spacerClasses} />;
};

// Wireframe Divider Component
export const WireframeDivider: React.FC<{
  orientation?: 'horizontal' | 'vertical';
  thickness?: keyof typeof SPACING_SCALE;
  color?: 'gray' | 'primary' | 'secondary';
  className?: string;
}> = ({ 
  orientation = 'horizontal', 
  thickness = 'sm', 
  color = 'gray',
  className 
}) => {
  const dividerClasses = cn(
    'bg-gray-200 dark:bg-gray-700',
    orientation === 'vertical' ? `w-${thickness}` : `h-${thickness}`,
    color === 'primary' && 'bg-primary',
    color === 'secondary' && 'bg-secondary',
    className
  );

  return <div className={dividerClasses} />;
};

// Wireframe Layout Hook
export const useWireframeLayout = () => {
  const getSpacing = (level: keyof typeof SPACING_SCALE): string => {
    return WireframeUtils.getSpacing(level);
  };

  const getFontSize = (level: keyof typeof TYPOGRAPHY_SCALE): string => {
    return WireframeUtils.getFontSize(level);
  };

  const getResponsiveSpacing = (base: keyof typeof SPACING_SCALE) => {
    return WireframeUtils.getResponsiveSpacing(base);
  };

  const getResponsiveTypography = (base: keyof typeof TYPOGRAPHY_SCALE) => {
    return WireframeUtils.getResponsiveTypography(base);
  };

  return {
    getSpacing,
    getFontSize,
    getResponsiveSpacing,
    getResponsiveTypography,
  };
};

// Wireframe Layout Provider
export const WireframeLayoutProvider: React.FC<{
  children: React.ReactNode;
  theme?: 'light' | 'dark' | 'system';
}> = ({ children, theme = 'system' }) => {
  return (
    <div className={`wireframe-layout theme-${theme}`}>
      {children}
    </div>
  );
};

export default WireframeLayoutProvider;
