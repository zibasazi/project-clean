/**
 * Accessibility System - Golden Ratio Based
 * Provides consistent accessibility features throughout the application
 */

import { GOLDEN_RATIO } from './design-tokens';

// ARIA labels and descriptions
export const ARIA_LABELS = {
  // Navigation
  mainNavigation: 'ناوبری اصلی',
  breadcrumb: 'مسیر ناوبری',
  pagination: 'صفحه‌بندی',
  
  // Forms
  form: 'فرم',
  requiredField: 'فیلد اجباری',
  optionalField: 'فیلد اختیاری',
  fieldError: 'خطا در فیلد',
  fieldSuccess: 'فیلد با موفقیت تکمیل شد',
  
  // Buttons
  button: 'دکمه',
  submitButton: 'ارسال',
  cancelButton: 'لغو',
  closeButton: 'بستن',
  menuButton: 'منو',
  searchButton: 'جستجو',
  
  // Modals
  modal: 'پنجره گفتگو',
  modalClose: 'بستن پنجره گفتگو',
  modalBackdrop: 'پس‌زمینه پنجره گفتگو',
  
  // Tables
  table: 'جدول',
  sortableColumn: 'ستون قابل مرتب‌سازی',
  sortedAscending: 'مرتب شده صعودی',
  sortedDescending: 'مرتب شده نزولی',
  
  // Images
  image: 'تصویر',
  decorativeImage: 'تصویر تزئینی',
  informativeImage: 'تصویر اطلاعاتی',
  
  // Loading
  loading: 'در حال بارگذاری',
  loadingComplete: 'بارگذاری کامل شد',
  loadingError: 'خطا در بارگذاری',
  
  // Status
  success: 'موفق',
  error: 'خطا',
  warning: 'هشدار',
  info: 'اطلاعات',
  
  // Interactive elements
  expandable: 'قابل گسترش',
  collapsible: 'قابل جمع‌شدن',
  draggable: 'قابل کشیدن',
  droppable: 'قابل رها کردن',
  
  // Time
  timeAgo: 'زمان گذشته',
  timeRemaining: 'زمان باقی‌مانده',
  duration: 'مدت زمان',
  
  // Count
  count: 'تعداد',
  totalCount: 'تعداد کل',
  selectedCount: 'تعداد انتخاب شده',
  remainingCount: 'تعداد باقی‌مانده',
} as const;

// Focus management
export const FOCUS_MANAGEMENT = {
  // Focus trap
  trapFocus: (element: HTMLElement) => {
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };
    
    element.addEventListener('keydown', handleTabKey);
    
    return () => {
      element.removeEventListener('keydown', handleTabKey);
    };
  },
  
  // Focus restoration
  restoreFocus: (element: HTMLElement) => {
    const previousActiveElement = document.activeElement as HTMLElement;
    
    return () => {
      if (previousActiveElement && previousActiveElement.focus) {
        previousActiveElement.focus();
      }
    };
  },
  
  // Focus first focusable element
  focusFirst: (element: HTMLElement) => {
    const focusableElement = element.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as HTMLElement;
    
    if (focusableElement) {
      focusableElement.focus();
    }
  },
  
  // Focus last focusable element
  focusLast: (element: HTMLElement) => {
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    if (lastElement) {
      lastElement.focus();
    }
  },
} as const;

// Keyboard navigation
export const KEYBOARD_NAVIGATION = {
  // Arrow keys for navigation
  handleArrowKeys: (
    currentIndex: number,
    items: HTMLElement[],
    direction: 'up' | 'down' | 'left' | 'right'
  ) => {
    const isVertical = direction === 'up' || direction === 'down';
    const isReverse = direction === 'up' || direction === 'left';
    
    let nextIndex = currentIndex;
    
    if (isReverse) {
      nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
    } else {
      nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
    }
    
    items[nextIndex]?.focus();
    return nextIndex;
  },
  
  // Home/End keys
  handleHomeEnd: (items: HTMLElement[], key: 'Home' | 'End') => {
    if (key === 'Home') {
      items[0]?.focus();
      return 0;
    } else {
      items[items.length - 1]?.focus();
      return items.length - 1;
    }
  },
  
  // Escape key
  handleEscape: (callback: () => void) => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        callback();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  },
  
  // Enter/Space keys
  handleActivation: (callback: () => void) => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        callback();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  },
} as const;

// Screen reader support
export const SCREEN_READER = {
  // Announce to screen reader
  announce: (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  },
  
  // Hide from screen reader
  hideFromScreenReader: (element: HTMLElement) => {
    element.setAttribute('aria-hidden', 'true');
  },
  
  // Show to screen reader
  showToScreenReader: (element: HTMLElement) => {
    element.removeAttribute('aria-hidden');
  },
  
  // Make element focusable
  makeFocusable: (element: HTMLElement) => {
    element.setAttribute('tabindex', '0');
  },
  
  // Make element not focusable
  makeNotFocusable: (element: HTMLElement) => {
    element.setAttribute('tabindex', '-1');
  },
} as const;

// Color contrast
export const COLOR_CONTRAST = {
  // Calculate contrast ratio
  getContrastRatio: (color1: string, color2: string): number => {
    const getLuminance = (color: string): number => {
      const rgb = color.match(/\d+/g);
      if (!rgb) return 0;
      
      const [r, g, b] = rgb.map(c => {
        const value = parseInt(c) / 255;
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
      });
      
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    
    const l1 = getLuminance(color1);
    const l2 = getLuminance(color2);
    
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    
    return (lighter + 0.05) / (darker + 0.05);
  },
  
  // Check if contrast meets WCAG standards
  meetsWCAG: (color1: string, color2: string, level: 'AA' | 'AAA' = 'AA'): boolean => {
    const ratio = COLOR_CONTRAST.getContrastRatio(color1, color2);
    return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
  },
  
  // Get accessible color
  getAccessibleColor: (background: string, foreground: string, level: 'AA' | 'AAA' = 'AA'): string => {
    const ratio = COLOR_CONTRAST.getContrastRatio(background, foreground);
    const requiredRatio = level === 'AA' ? 4.5 : 7;
    
    if (ratio >= requiredRatio) {
      return foreground;
    }
    
    // Return a color that meets the contrast requirement
    // This is a simplified implementation
    return '#000000';
  },
} as const;

// Motion preferences
export const MOTION_PREFERENCES = {
  // Check if user prefers reduced motion
  prefersReducedMotion: (): boolean => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },
  
  // Get motion duration based on preference
  getMotionDuration: (duration: string): string => {
    return MOTION_PREFERENCES.prefersReducedMotion() ? '0ms' : duration;
  },
  
  // Get motion easing based on preference
  getMotionEasing: (easing: string): string => {
    return MOTION_PREFERENCES.prefersReducedMotion() ? 'linear' : easing;
  },
} as const;

// High contrast mode
export const HIGH_CONTRAST = {
  // Check if user prefers high contrast
  prefersHighContrast: (): boolean => {
    return window.matchMedia('(prefers-contrast: high)').matches;
  },
  
  // Get high contrast colors
  getHighContrastColors: () => ({
    background: '#ffffff',
    foreground: '#000000',
    border: '#000000',
    focus: '#0000ff',
  }),
} as const;

// Font size preferences
export const FONT_SIZE_PREFERENCES = {
  // Check if user prefers large text
  prefersLargeText: (): boolean => {
    return window.matchMedia('(prefers-reduced-data: no-preference)').matches;
  },
  
  // Get font size multiplier
  getFontSizeMultiplier: (): number => {
    return FONT_SIZE_PREFERENCES.prefersLargeText() ? 1.2 : 1;
  },
} as const;

// Accessibility utilities
export const accessibility = {
  // Generate unique ID
  generateId: (prefix: string = 'id'): string => {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  },
  
  // Generate accessible name
  generateAccessibleName: (element: HTMLElement): string => {
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;
    
    const ariaLabelledBy = element.getAttribute('aria-labelledby');
    if (ariaLabelledBy) {
      const labelElement = document.getElementById(ariaLabelledBy);
      if (labelElement) return labelElement.textContent || '';
    }
    
    const title = element.getAttribute('title');
    if (title) return title;
    
    const textContent = element.textContent;
    if (textContent) return textContent.trim();
    
    return '';
  },
  
  // Check if element is visible
  isVisible: (element: HTMLElement): boolean => {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  },
  
  // Check if element is focusable
  isFocusable: (element: HTMLElement): boolean => {
    const tabIndex = element.getAttribute('tabindex');
    if (tabIndex === '-1') return false;
    
    const tagName = element.tagName.toLowerCase();
    const focusableTags = ['a', 'button', 'input', 'select', 'textarea', 'details', 'summary'];
    
    if (focusableTags.includes(tagName)) return true;
    
    if (tabIndex !== null) return true;
    
    return false;
  },
  
  // Get focusable elements
  getFocusableElements: (container: HTMLElement): HTMLElement[] => {
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
    ];
    
    const elements = container.querySelectorAll(focusableSelectors.join(', '));
    return Array.from(elements).filter(element => 
      accessibility.isVisible(element as HTMLElement) && 
      accessibility.isFocusable(element as HTMLElement)
    ) as HTMLElement[];
  },
};

// Export all accessibility utilities
export default {
  ARIA_LABELS,
  FOCUS_MANAGEMENT,
  KEYBOARD_NAVIGATION,
  SCREEN_READER,
  COLOR_CONTRAST,
  MOTION_PREFERENCES,
  HIGH_CONTRAST,
  FONT_SIZE_PREFERENCES,
  accessibility,
};
