'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { GRID, SPACING } from '@/lib/design-tokens';

interface GridContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: keyof typeof GRID.container;
  padding?: keyof typeof SPACING;
  center?: boolean;
}

export const GridContainer: React.FC<GridContainerProps> = ({
  children,
  className,
  maxWidth = '2xl',
  padding = 'base',
  center = true,
}) => {
  return (
    <div
      className={cn(
        'w-full',
        center && 'mx-auto',
        `max-w-${maxWidth}`,
        `px-${padding}`,
        className
      )}
      style={{
        maxWidth: GRID.container[maxWidth],
        paddingLeft: `${SPACING[padding]}px`,
        paddingRight: `${SPACING[padding]}px`,
      }}
    >
      {children}
    </div>
  );
};

interface GridRowProps {
  children: React.ReactNode;
  className?: string;
  gutter?: keyof typeof GRID.gutter;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
}

export const GridRow: React.FC<GridRowProps> = ({
  children,
  className,
  gutter = 'md',
  align = 'stretch',
  justify = 'start',
}) => {
  const gutterValue = GRID.gutter[gutter];
  
  return (
    <div
      className={cn(
        'flex flex-wrap',
        `items-${align}`,
        `justify-${justify}`,
        className
      )}
      style={{
        marginLeft: `-${gutterValue / 2}px`,
        marginRight: `-${gutterValue / 2}px`,
      }}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            ...child.props,
            style: {
              ...child.props.style,
              paddingLeft: `${gutterValue / 2}px`,
              paddingRight: `${gutterValue / 2}px`,
            },
          });
        }
        return child;
      })}
    </div>
  );
};

interface GridColProps {
  children: React.ReactNode;
  className?: string;
  span?: number | { sm?: number; md?: number; lg?: number; xl?: number; '2xl'?: number };
  offset?: number | { sm?: number; md?: number; lg?: number; xl?: number; '2xl'?: number };
  order?: number | { sm?: number; md?: number; lg?: number; xl?: number; '2xl'?: number };
}

export const GridCol: React.FC<GridColProps> = ({
  children,
  className,
  span = 12,
  offset = 0,
  order = 0,
}) => {
  const getSpanClasses = () => {
    if (typeof span === 'number') {
      return `w-full sm:w-${Math.round((span / 12) * 100)}%`;
    }
    
    const classes = [];
    if (span.sm) classes.push(`sm:w-${Math.round((span.sm / 12) * 100)}%`);
    if (span.md) classes.push(`md:w-${Math.round((span.md / 12) * 100)}%`);
    if (span.lg) classes.push(`lg:w-${Math.round((span.lg / 12) * 100)}%`);
    if (span.xl) classes.push(`xl:w-${Math.round((span.xl / 12) * 100)}%`);
    if (span['2xl']) classes.push(`2xl:w-${Math.round((span['2xl'] / 12) * 100)}%`);
    
    return classes.join(' ');
  };

  const getOffsetClasses = () => {
    if (typeof offset === 'number') {
      return offset > 0 ? `ml-${Math.round((offset / 12) * 100)}%` : '';
    }
    
    const classes = [];
    if (offset.sm) classes.push(`sm:ml-${Math.round((offset.sm / 12) * 100)}%`);
    if (offset.md) classes.push(`md:ml-${Math.round((offset.md / 12) * 100)}%`);
    if (offset.lg) classes.push(`lg:ml-${Math.round((offset.lg / 12) * 100)}%`);
    if (offset.xl) classes.push(`xl:ml-${Math.round((offset.xl / 12) * 100)}%`);
    if (offset['2xl']) classes.push(`2xl:ml-${Math.round((offset['2xl'] / 12) * 100)}%`);
    
    return classes.join(' ');
  };

  const getOrderClasses = () => {
    if (typeof order === 'number') {
      return order !== 0 ? `order-${order}` : '';
    }
    
    const classes = [];
    if (order.sm) classes.push(`sm:order-${order.sm}`);
    if (order.md) classes.push(`md:order-${order.md}`);
    if (order.lg) classes.push(`lg:order-${order.lg}`);
    if (order.xl) classes.push(`xl:order-${order.xl}`);
    if (order['2xl']) classes.push(`2xl:order-${order['2xl']}`);
    
    return classes.join(' ');
  };

  return (
    <div
      className={cn(
        'flex-shrink-0',
        getSpanClasses(),
        getOffsetClasses(),
        getOrderClasses(),
        className
      )}
    >
      {children}
    </div>
  );
};

// Utility components for common layouts
export const Section: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: keyof typeof SPACING;
  background?: 'white' | 'gray' | 'primary' | 'transparent';
}> = ({ children, className, padding = 'xl', background = 'white' }) => {
  const backgroundClasses = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    primary: 'bg-primary',
    transparent: 'bg-transparent',
  };

  return (
    <section
      className={cn(
        'w-full',
        backgroundClasses[background],
        className
      )}
      style={{ padding: `${SPACING[padding]}px 0` }}
    >
      {children}
    </section>
  );
};

export const Container: React.FC<{
  children: React.ReactNode;
  className?: string;
  maxWidth?: keyof typeof GRID.container;
}> = ({ children, className, maxWidth = '2xl' }) => {
  return (
    <GridContainer maxWidth={maxWidth} className={className}>
      {children}
    </GridContainer>
  );
};

export const Row: React.FC<{
  children: React.ReactNode;
  className?: string;
  gutter?: keyof typeof GRID.gutter;
}> = ({ children, className, gutter = 'md' }) => {
  return (
    <GridRow gutter={gutter} className={className}>
      {children}
    </GridRow>
  );
};

export const Col: React.FC<{
  children: React.ReactNode;
  className?: string;
  span?: number | { sm?: number; md?: number; lg?: number; xl?: number; '2xl'?: number };
}> = ({ children, className, span = 12 }) => {
  return (
    <GridCol span={span} className={className}>
      {children}
    </GridCol>
  );
};

// Export all components
export {
};
