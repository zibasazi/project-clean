'use client';

import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  description?: string;
  category?: string;
  disabled?: boolean;
}

export interface KeyboardShortcutHandler {
  shortcut: KeyboardShortcut;
  handler: () => void;
}

export interface KeyboardShortcutsOptions {
  shortcuts: KeyboardShortcutHandler[];
  enabled?: boolean;
  global?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

// Hook for managing keyboard shortcuts
export function useKeyboardShortcuts(options: KeyboardShortcutsOptions) {
  const {
    shortcuts,
    enabled = true,
    global = true,
    preventDefault = true,
    stopPropagation = false
  } = options;

  const shortcutsRef = useRef(shortcuts);
  const enabledRef = useRef(enabled);

  // Update refs when props change
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabledRef.current) return;

    const target = event.target as HTMLElement;
    
    // Skip if not global and target is not a specific element
    if (!global && !target.matches('[data-keyboard-shortcuts]')) {
      return;
    }

    // Skip if target is an input, textarea, or contenteditable
    if (target.matches('input, textarea, [contenteditable]')) {
      return;
    }

    const key = event.key.toLowerCase();
    const ctrlKey = event.ctrlKey || event.metaKey;
    const shiftKey = event.shiftKey;
    const altKey = event.altKey;

    // Find matching shortcut
    const matchingShortcut = shortcutsRef.current.find(({ shortcut }) => {
      if (shortcut.disabled) return false;
      
      return (
        shortcut.key.toLowerCase() === key &&
        !!shortcut.ctrlKey === ctrlKey &&
        !!shortcut.shiftKey === shiftKey &&
        !!shortcut.altKey === altKey
      );
    });

    if (matchingShortcut) {
      if (preventDefault || matchingShortcut.shortcut.preventDefault) {
        event.preventDefault();
      }
      if (stopPropagation || matchingShortcut.shortcut.stopPropagation) {
        event.stopPropagation();
      }
      
      matchingShortcut.handler();
    }
  }, [global, preventDefault, stopPropagation]);

  useEffect(() => {
    if (!enabled) return;

    const target = global ? document : document.querySelector('[data-keyboard-shortcuts]');
    if (!target) return;

    target.addEventListener('keydown', handleKeyDown);
    return () => target.removeEventListener('keydown', handleKeyDown);
  }, [enabled, global, handleKeyDown]);
}

// Hook for specific keyboard shortcuts
export function useKeyboardShortcut(
  shortcut: KeyboardShortcut,
  handler: () => void,
  options: {
    enabled?: boolean;
    global?: boolean;
    preventDefault?: boolean;
    stopPropagation?: boolean;
  } = {}
) {
  const {
    enabled = true,
    global = true,
    preventDefault = true,
    stopPropagation = false
  } = options;

  useKeyboardShortcuts({
    shortcuts: [{ shortcut, handler }],
    enabled,
    global,
    preventDefault,
    stopPropagation
  });
}

// Hook for chat-specific keyboard shortcuts
export function useChatKeyboardShortcuts(options: {
  onSendMessage?: () => void;
  onFocusInput?: () => void;
  onToggleSidebar?: () => void;
  onSearch?: () => void;
  onNewChat?: () => void;
  onToggleTheme?: () => void;
  onToggleMute?: () => void;
  onTogglePin?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  onMarkAsRead?: () => void;
  onMarkAsUnread?: () => void;
  onReply?: () => void;
  onForward?: () => void;
  onEdit?: () => void;
  onDeleteMessage?: () => void;
  onEmoji?: () => void;
  onAttachFile?: () => void;
  onVoiceMessage?: () => void;
  onVideoCall?: () => void;
  onPhoneCall?: () => void;
  onSettings?: () => void;
  onHelp?: () => void;
  onEscape?: () => void;
  onEnter?: () => void;
  onTab?: () => void;
  onShiftTab?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onPageUp?: () => void;
  onPageDown?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onCtrlA?: () => void;
  onCtrlC?: () => void;
  onCtrlV?: () => void;
  onCtrlX?: () => void;
  onCtrlZ?: () => void;
  onCtrlY?: () => void;
  onCtrlF?: () => void;
  onCtrlS?: () => void;
  onCtrlN?: () => void;
  onCtrlO?: () => void;
  onCtrlP?: () => void;
  onCtrlQ?: () => void;
  onCtrlW?: () => void;
  onCtrlR?: () => void;
  onCtrlT?: () => void;
  onCtrlL?: () => void;
  onCtrlK?: () => void;
  onCtrlJ?: () => void;
  onCtrlH?: () => void;
  onCtrlG?: () => void;
  onCtrlD?: () => void;
  onCtrlB?: () => void;
  onCtrlI?: () => void;
  onCtrlU?: () => void;
  onCtrlM?: () => void;
  onCtrlComma?: () => void;
  onCtrlPeriod?: () => void;
  onCtrlSlash?: () => void;
  onCtrlBackslash?: () => void;
  onCtrlBracket?: () => void;
  onCtrlBracketClose?: () => void;
  onCtrlSemicolon?: () => void;
  onCtrlQuote?: () => void;
  onCtrlBacktick?: () => void;
  onCtrl1?: () => void;
  onCtrl2?: () => void;
  onCtrl3?: () => void;
  onCtrl4?: () => void;
  onCtrl5?: () => void;
  onCtrl6?: () => void;
  onCtrl7?: () => void;
  onCtrl8?: () => void;
  onCtrl9?: () => void;
  onCtrl0?: () => void;
  onF1?: () => void;
  onF2?: () => void;
  onF3?: () => void;
  onF4?: () => void;
  onF5?: () => void;
  onF6?: () => void;
  onF7?: () => void;
  onF8?: () => void;
  onF9?: () => void;
  onF10?: () => void;
  onF11?: () => void;
  onF12?: () => void;
  enabled?: boolean;
}) {
  const shortcuts: KeyboardShortcutHandler[] = [
    // Message actions
    { shortcut: { key: 'Enter', description: 'ارسال پیام' }, handler: options.onSendMessage || (() => {}) },
    { shortcut: { key: 'Escape', description: 'لغو/بستن' }, handler: options.onEscape || (() => {}) },
    { shortcut: { key: 'Tab', description: 'تبدیل فیلد' }, handler: options.onTab || (() => {}) },
    { shortcut: { key: 'Tab', shiftKey: true, description: 'تبدیل فیلد (معکوس)' }, handler: options.onShiftTab || (() => {}) },
    
    // Navigation
    { shortcut: { key: 'ArrowUp', description: 'پیام قبلی' }, handler: options.onArrowUp || (() => {}) },
    { shortcut: { key: 'ArrowDown', description: 'پیام بعدی' }, handler: options.onArrowDown || (() => {}) },
    { shortcut: { key: 'ArrowLeft', description: 'چپ' }, handler: options.onArrowLeft || (() => {}) },
    { shortcut: { key: 'ArrowRight', description: 'راست' }, handler: options.onArrowRight || (() => {}) },
    { shortcut: { key: 'PageUp', description: 'صفحه بالا' }, handler: options.onPageUp || (() => {}) },
    { shortcut: { key: 'PageDown', description: 'صفحه پایین' }, handler: options.onPageDown || (() => {}) },
    { shortcut: { key: 'Home', description: 'شروع' }, handler: options.onHome || (() => {}) },
    { shortcut: { key: 'End', description: 'پایان' }, handler: options.onEnd || (() => {}) },
    
    // Chat actions
    { shortcut: { key: 'f', ctrlKey: true, description: 'جستجو' }, handler: options.onSearch || (() => {}) },
    { shortcut: { key: 'n', ctrlKey: true, description: 'چت جدید' }, handler: options.onNewChat || (() => {}) },
    { shortcut: { key: 't', ctrlKey: true, description: 'تغییر تم' }, handler: options.onToggleTheme || (() => {}) },
    { shortcut: { key: 'm', ctrlKey: true, description: 'سکوت/لغو سکوت' }, handler: options.onToggleMute || (() => {}) },
    { shortcut: { key: 'p', ctrlKey: true, description: 'سنجاق/لغو سنجاق' }, handler: options.onTogglePin || (() => {}) },
    { shortcut: { key: 'a', ctrlKey: true, description: 'بایگانی' }, handler: options.onArchive || (() => {}) },
    { shortcut: { key: 'Delete', description: 'حذف' }, handler: options.onDelete || (() => {}) },
    { shortcut: { key: 'r', ctrlKey: true, description: 'پاسخ' }, handler: options.onReply || (() => {}) },
    { shortcut: { key: 'f', ctrlKey: true, shiftKey: true, description: 'ارسال مجدد' }, handler: options.onForward || (() => {}) },
    { shortcut: { key: 'e', ctrlKey: true, description: 'ویرایش' }, handler: options.onEdit || (() => {}) },
    { shortcut: { key: 'd', ctrlKey: true, description: 'حذف پیام' }, handler: options.onDeleteMessage || (() => {}) },
    { shortcut: { key: 'e', ctrlKey: true, shiftKey: true, description: 'ایموجی' }, handler: options.onEmoji || (() => {}) },
    { shortcut: { key: 'u', ctrlKey: true, description: 'ضمیمه فایل' }, handler: options.onAttachFile || (() => {}) },
    { shortcut: { key: 'v', ctrlKey: true, description: 'پیام صوتی' }, handler: options.onVoiceMessage || (() => {}) },
    { shortcut: { key: 'c', ctrlKey: true, description: 'تماس تصویری' }, handler: options.onVideoCall || (() => {}) },
    { shortcut: { key: 'c', ctrlKey: true, shiftKey: true, description: 'تماس صوتی' }, handler: options.onPhoneCall || (() => {}) },
    { shortcut: { key: 'comma', ctrlKey: true, description: 'تنظیمات' }, handler: options.onSettings || (() => {}) },
    { shortcut: { key: 'slash', ctrlKey: true, description: 'کمک' }, handler: options.onHelp || (() => {}) },
    
    // Text editing
    { shortcut: { key: 'a', ctrlKey: true, description: 'انتخاب همه' }, handler: options.onCtrlA || (() => {}) },
    { shortcut: { key: 'c', ctrlKey: true, description: 'کپی' }, handler: options.onCtrlC || (() => {}) },
    { shortcut: { key: 'v', ctrlKey: true, description: 'چسباندن' }, handler: options.onCtrlV || (() => {}) },
    { shortcut: { key: 'x', ctrlKey: true, description: 'برش' }, handler: options.onCtrlX || (() => {}) },
    { shortcut: { key: 'z', ctrlKey: true, description: 'لغو' }, handler: options.onCtrlZ || (() => {}) },
    { shortcut: { key: 'y', ctrlKey: true, description: 'تکرار' }, handler: options.onCtrlY || (() => {}) },
    { shortcut: { key: 's', ctrlKey: true, description: 'ذخیره' }, handler: options.onCtrlS || (() => {}) },
    { shortcut: { key: 'o', ctrlKey: true, description: 'باز کردن' }, handler: options.onCtrlO || (() => {}) },
    { shortcut: { key: 'p', ctrlKey: true, description: 'چاپ' }, handler: options.onCtrlP || (() => {}) },
    { shortcut: { key: 'q', ctrlKey: true, description: 'خروج' }, handler: options.onCtrlQ || (() => {}) },
    { shortcut: { key: 'w', ctrlKey: true, description: 'بستن' }, handler: options.onCtrlW || (() => {}) },
    { shortcut: { key: 'r', ctrlKey: true, description: 'تازه‌سازی' }, handler: options.onCtrlR || (() => {}) },
    { shortcut: { key: 't', ctrlKey: true, description: 'تب جدید' }, handler: options.onCtrlT || (() => {}) },
    { shortcut: { key: 'l', ctrlKey: true, description: 'نوار آدرس' }, handler: options.onCtrlL || (() => {}) },
    { shortcut: { key: 'k', ctrlKey: true, description: 'کامند پالت' }, handler: options.onCtrlK || (() => {}) },
    { shortcut: { key: 'j', ctrlKey: true, description: 'پایین' }, handler: options.onCtrlJ || (() => {}) },
    { shortcut: { key: 'h', ctrlKey: true, description: 'تاریخچه' }, handler: options.onCtrlH || (() => {}) },
    { shortcut: { key: 'g', ctrlKey: true, description: 'رفتن به' }, handler: options.onCtrlG || (() => {}) },
    { shortcut: { key: 'd', ctrlKey: true, description: 'نشانک' }, handler: options.onCtrlD || (() => {}) },
    { shortcut: { key: 'b', ctrlKey: true, description: 'نوار بوکمارک' }, handler: options.onCtrlB || (() => {}) },
    { shortcut: { key: 'i', ctrlKey: true, description: 'متن کج' }, handler: options.onCtrlI || (() => {}) },
    { shortcut: { key: 'u', ctrlKey: true, description: 'زیرخط' }, handler: options.onCtrlU || (() => {}) },
    { shortcut: { key: 'm', ctrlKey: true, description: 'منو' }, handler: options.onCtrlM || (() => {}) },
    
    // Function keys
    { shortcut: { key: 'F1', description: 'کمک' }, handler: options.onF1 || (() => {}) },
    { shortcut: { key: 'F2', description: 'ویرایش' }, handler: options.onF2 || (() => {}) },
    { shortcut: { key: 'F3', description: 'جستجو' }, handler: options.onF3 || (() => {}) },
    { shortcut: { key: 'F4', description: 'بستن' }, handler: options.onF4 || (() => {}) },
    { shortcut: { key: 'F5', description: 'تازه‌سازی' }, handler: options.onF5 || (() => {}) },
    { shortcut: { key: 'F6', description: 'نوار آدرس' }, handler: options.onF6 || (() => {}) },
    { shortcut: { key: 'F7', description: 'بررسی املاء' }, handler: options.onF7 || (() => {}) },
    { shortcut: { key: 'F8', description: 'انتخاب' }, handler: options.onF8 || (() => {}) },
    { shortcut: { key: 'F9', description: 'اجرا' }, handler: options.onF9 || (() => {}) },
    { shortcut: { key: 'F10', description: 'منو' }, handler: options.onF10 || (() => {}) },
    { shortcut: { key: 'F11', description: 'تمام صفحه' }, handler: options.onF11 || (() => {}) },
    { shortcut: { key: 'F12', description: 'ابزارهای توسعه' }, handler: options.onF12 || (() => {}) },
    
    // Number keys
    { shortcut: { key: '1', ctrlKey: true, description: 'تب 1' }, handler: options.onCtrl1 || (() => {}) },
    { shortcut: { key: '2', ctrlKey: true, description: 'تب 2' }, handler: options.onCtrl2 || (() => {}) },
    { shortcut: { key: '3', ctrlKey: true, description: 'تب 3' }, handler: options.onCtrl3 || (() => {}) },
    { shortcut: { key: '4', ctrlKey: true, description: 'تب 4' }, handler: options.onCtrl4 || (() => {}) },
    { shortcut: { key: '5', ctrlKey: true, description: 'تب 5' }, handler: options.onCtrl5 || (() => {}) },
    { shortcut: { key: '6', ctrlKey: true, description: 'تب 6' }, handler: options.onCtrl6 || (() => {}) },
    { shortcut: { key: '7', ctrlKey: true, description: 'تب 7' }, handler: options.onCtrl7 || (() => {}) },
    { shortcut: { key: '8', ctrlKey: true, description: 'تب 8' }, handler: options.onCtrl8 || (() => {}) },
    { shortcut: { key: '9', ctrlKey: true, description: 'تب 9' }, handler: options.onCtrl9 || (() => {}) },
    { shortcut: { key: '0', ctrlKey: true, description: 'تب 10' }, handler: options.onCtrl0 || (() => {}) },
    
    // Special keys
    { shortcut: { key: 'comma', ctrlKey: true, description: 'تنظیمات' }, handler: options.onCtrlComma || (() => {}) },
    { shortcut: { key: 'period', ctrlKey: true, description: 'نقطه' }, handler: options.onCtrlPeriod || (() => {}) },
    { shortcut: { key: 'slash', ctrlKey: true, description: 'کمک' }, handler: options.onCtrlSlash || (() => {}) },
    { shortcut: { key: 'backslash', ctrlKey: true, description: 'بک‌اسلش' }, handler: options.onCtrlBackslash || (() => {}) },
    { shortcut: { key: 'bracket', ctrlKey: true, description: 'براکت' }, handler: options.onCtrlBracket || (() => {}) },
    { shortcut: { key: 'bracketclose', ctrlKey: true, description: 'بستن براکت' }, handler: options.onCtrlBracketClose || (() => {}) },
    { shortcut: { key: 'semicolon', ctrlKey: true, description: 'نقطه‌ویرگول' }, handler: options.onCtrlSemicolon || (() => {}) },
    { shortcut: { key: 'quote', ctrlKey: true, description: 'نقل قول' }, handler: options.onCtrlQuote || (() => {}) },
    { shortcut: { key: 'backtick', ctrlKey: true, description: 'بک‌تیک' }, handler: options.onCtrlBacktick || (() => {}) }
  ].filter(shortcut => shortcut.handler);

  useKeyboardShortcuts({
    shortcuts,
    enabled: options.enabled !== false,
    global: true,
    preventDefault: true,
    stopPropagation: false
  });
}

// Hook for keyboard shortcut help
export function useKeyboardShortcutHelp() {
  const [isOpen, setIsOpen] = useState(false);
  const [shortcuts, setShortcuts] = useState<KeyboardShortcutHandler[]>([]);

  const openHelp = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeHelp = useCallback(() => {
    setIsOpen(false);
  }, []);

  const registerShortcuts = useCallback((newShortcuts: KeyboardShortcutHandler[]) => {
    setShortcuts(prev => [...prev, ...newShortcuts]);
  }, []);

  const unregisterShortcuts = useCallback((shortcutKeys: string[]) => {
    setShortcuts(prev => prev.filter(shortcut => 
      !shortcutKeys.includes(shortcut.shortcut.key)
    ));
  }, []);

  // Register help shortcut
  useKeyboardShortcut(
    { key: 'slash', ctrlKey: true, description: 'کمک' },
    openHelp
  );

  return {
    isOpen,
    shortcuts,
    openHelp,
    closeHelp,
    registerShortcuts,
    unregisterShortcuts
  };
}
