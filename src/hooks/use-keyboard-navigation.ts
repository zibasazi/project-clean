'use client';

import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardNavigationOptions {
  onEnter?: () => void;
  onEscape?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onTab?: (e: KeyboardEvent) => void;
  onShiftTab?: (e: KeyboardEvent) => void;
  onSpace?: () => void;
  onDelete?: () => void;
  onBackspace?: () => void;
  onCtrlA?: () => void;
  onCtrlC?: () => void;
  onCtrlV?: () => void;
  onCtrlZ?: () => void;
  onCtrlY?: () => void;
  onCtrlF?: () => void;
  onCtrlS?: () => void;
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
  onPageUp?: () => void;
  onPageDown?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onInsert?: () => void;
  onContextMenu?: () => void;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  enabled?: boolean;
}

export function useKeyboardNavigation(options: KeyboardNavigationOptions = {}) {
  const {
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onTab,
    onShiftTab,
    onSpace,
    onDelete,
    onBackspace,
    onCtrlA,
    onCtrlC,
    onCtrlV,
    onCtrlZ,
    onCtrlY,
    onCtrlF,
    onCtrlS,
    onF1,
    onF2,
    onF3,
    onF4,
    onF5,
    onF6,
    onF7,
    onF8,
    onF9,
    onF10,
    onF11,
    onF12,
    onPageUp,
    onPageDown,
    onHome,
    onEnd,
    onInsert,
    onContextMenu,
    preventDefault = true,
    stopPropagation = false,
    enabled = true
  } = options;

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    const { key, ctrlKey, shiftKey, altKey, metaKey } = event;

    // Handle modifier combinations
    if (ctrlKey || metaKey) {
      switch (key.toLowerCase()) {
        case 'a':
          onCtrlA?.();
          break;
        case 'c':
          onCtrlC?.();
          break;
        case 'v':
          onCtrlV?.();
          break;
        case 'z':
          onCtrlZ?.();
          break;
        case 'y':
          onCtrlY?.();
          break;
        case 'f':
          onCtrlF?.();
          break;
        case 's':
          onCtrlS?.();
          break;
      }
    }

    // Handle function keys
    if (key.startsWith('F')) {
      switch (key) {
        case 'F1':
          onF1?.();
          break;
        case 'F2':
          onF2?.();
          break;
        case 'F3':
          onF3?.();
          break;
        case 'F4':
          onF4?.();
          break;
        case 'F5':
          onF5?.();
          break;
        case 'F6':
          onF6?.();
          break;
        case 'F7':
          onF7?.();
          break;
        case 'F8':
          onF8?.();
          break;
        case 'F9':
          onF9?.();
          break;
        case 'F10':
          onF10?.();
          break;
        case 'F11':
          onF11?.();
          break;
        case 'F12':
          onF12?.();
          break;
      }
    }

    // Handle special keys
    switch (key) {
      case 'Enter':
        onEnter?.();
        break;
      case 'Escape':
        onEscape?.();
        break;
      case 'ArrowUp':
        onArrowUp?.();
        break;
      case 'ArrowDown':
        onArrowDown?.();
        break;
      case 'ArrowLeft':
        onArrowLeft?.();
        break;
      case 'ArrowRight':
        onArrowRight?.();
        break;
      case 'Tab':
        if (shiftKey) {
          onShiftTab?.(event);
        } else {
          onTab?.(event);
        }
        break;
      case ' ':
        onSpace?.();
        break;
      case 'Delete':
        onDelete?.();
        break;
      case 'Backspace':
        onBackspace?.();
        break;
      case 'PageUp':
        onPageUp?.();
        break;
      case 'PageDown':
        onPageDown?.();
        break;
      case 'Home':
        onHome?.();
        break;
      case 'End':
        onEnd?.();
        break;
      case 'Insert':
        onInsert?.();
        break;
      case 'ContextMenu':
        onContextMenu?.();
        break;
    }

    if (preventDefault) {
      event.preventDefault();
    }
    if (stopPropagation) {
      event.stopPropagation();
    }
  }, [
    enabled,
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onTab,
    onShiftTab,
    onSpace,
    onDelete,
    onBackspace,
    onCtrlA,
    onCtrlC,
    onCtrlV,
    onCtrlZ,
    onCtrlY,
    onCtrlF,
    onCtrlS,
    onF1,
    onF2,
    onF3,
    onF4,
    onF5,
    onF6,
    onF7,
    onF8,
    onF9,
    onF10,
    onF11,
    onF12,
    onPageUp,
    onPageDown,
    onHome,
    onEnd,
    onInsert,
    onContextMenu,
    preventDefault,
    stopPropagation
  ]);

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enabled]);

  return { handleKeyDown };
}

// Hook for managing focus within a container
export function useFocusManagement(containerRef: React.RefObject<HTMLElement>) {
  const focusableElements = useRef<HTMLElement[]>([]);

  const updateFocusableElements = useCallback(() => {
    if (!containerRef.current) return;

    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]'
    ].join(', ');

    focusableElements.current = Array.from(
      containerRef.current.querySelectorAll(focusableSelectors)
    );
  }, [containerRef]);

  const focusFirst = useCallback(() => {
    updateFocusableElements();
    focusableElements.current[0]?.focus();
  }, [updateFocusableElements]);

  const focusLast = useCallback(() => {
    updateFocusableElements();
    focusableElements.current[focusableElements.current.length - 1]?.focus();
  }, [updateFocusableElements]);

  const focusNext = useCallback(() => {
    updateFocusableElements();
    const currentIndex = focusableElements.current.findIndex(
      el => el === document.activeElement
    );
    const nextIndex = (currentIndex + 1) % focusableElements.current.length;
    focusableElements.current[nextIndex]?.focus();
  }, [updateFocusableElements]);

  const focusPrevious = useCallback(() => {
    updateFocusableElements();
    const currentIndex = focusableElements.current.findIndex(
      el => el === document.activeElement
    );
    const prevIndex = currentIndex <= 0 
      ? focusableElements.current.length - 1 
      : currentIndex - 1;
    focusableElements.current[prevIndex]?.focus();
  }, [updateFocusableElements]);

  const focusElement = useCallback((index: number) => {
    updateFocusableElements();
    focusableElements.current[index]?.focus();
  }, [updateFocusableElements]);

  return {
    focusFirst,
    focusLast,
    focusNext,
    focusPrevious,
    focusElement,
    updateFocusableElements
  };
}

// Hook for keyboard shortcuts
export function useKeyboardShortcuts(shortcuts: Record<string, () => void>) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key, ctrlKey, shiftKey, altKey, metaKey } = event;
      
      // Build shortcut key
      const modifiers = [];
      if (ctrlKey || metaKey) modifiers.push('ctrl');
      if (shiftKey) modifiers.push('shift');
      if (altKey) modifiers.push('alt');
      
      const shortcutKey = [...modifiers, key.toLowerCase()].join('+');
      
      if (shortcuts[shortcutKey]) {
        event.preventDefault();
        shortcuts[shortcutKey]();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
