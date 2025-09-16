'use client';

import { useEffect, useRef, useCallback } from 'react';

export interface FocusTrapOptions {
  enabled?: boolean;
  initialFocus?: boolean | HTMLElement;
  returnFocus?: boolean;
  preventScroll?: boolean;
  allowOutsideClick?: boolean;
  onActivate?: () => void;
  onDeactivate?: () => void;
}

export function useFocusTrap(options: FocusTrapOptions = {}) {
  const {
    enabled = true,
    initialFocus = true,
    returnFocus = true,
    preventScroll = false,
    allowOutsideClick = false,
    onActivate,
    onDeactivate
  } = options;

  const containerRef = useRef<HTMLElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const firstFocusableElement = useRef<HTMLElement | null>(null);
  const lastFocusableElement = useRef<HTMLElement | null>(null);

  const getFocusableElements = useCallback(() => {
    if (!containerRef.current) return [];

    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]'
    ].join(', ');

    return Array.from(
      containerRef.current.querySelectorAll(focusableSelectors)
    ) as HTMLElement[];
  }, []);

  const updateFocusableElements = useCallback(() => {
    const focusableElements = getFocusableElements();
    firstFocusableElement.current = focusableElements[0] || null;
    lastFocusableElement.current = focusableElements[focusableElements.length - 1] || null;
  }, [getFocusableElements]);

  const focusFirstElement = useCallback(() => {
    if (firstFocusableElement.current) {
      firstFocusableElement.current.focus({ preventScroll });
    }
  }, [preventScroll]);

  const focusLastElement = useCallback(() => {
    if (lastFocusableElement.current) {
      lastFocusableElement.current.focus({ preventScroll });
    }
  }, [preventScroll]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled || !containerRef.current) return;

    if (event.key === 'Tab') {
      const focusableElements = getFocusableElements();
      
      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey) {
        // Shift + Tab: move to previous element
        if (document.activeElement === firstFocusableElement.current) {
          event.preventDefault();
          focusLastElement();
        }
      } else {
        // Tab: move to next element
        if (document.activeElement === lastFocusableElement.current) {
          event.preventDefault();
          focusFirstElement();
        }
      }
    }

    if (event.key === 'Escape') {
      onDeactivate?.();
    }
  }, [enabled, getFocusableElements, focusFirstElement, focusLastElement, onDeactivate]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (!enabled || !containerRef.current || allowOutsideClick) return;

    if (!containerRef.current.contains(event.target as Node)) {
      onDeactivate?.();
    }
  }, [enabled, allowOutsideClick, onDeactivate]);

  const activate = useCallback(() => {
    if (!enabled || !containerRef.current) return;

    // Store the currently focused element
    previousActiveElement.current = document.activeElement as HTMLElement;

    // Update focusable elements
    updateFocusableElements();

    // Focus initial element
    if (initialFocus === true) {
      focusFirstElement();
    } else if (initialFocus instanceof HTMLElement) {
      initialFocus.focus({ preventScroll });
    }

    // Add event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    onActivate?.();
  }, [enabled, initialFocus, preventScroll, updateFocusableElements, focusFirstElement, handleKeyDown, handleClickOutside, onActivate]);

  const deactivate = useCallback(() => {
    if (!enabled) return;

    // Remove event listeners
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('mousedown', handleClickOutside);

    // Return focus to previous element
    if (returnFocus && previousActiveElement.current) {
      previousActiveElement.current.focus({ preventScroll });
    }

    onDeactivate?.();
  }, [enabled, returnFocus, preventScroll, handleKeyDown, handleClickOutside, onDeactivate]);

  useEffect(() => {
    if (enabled) {
      activate();
      return deactivate;
    }
  }, [enabled, activate, deactivate]);

  return {
    containerRef,
    activate,
    deactivate,
    focusFirstElement,
    focusLastElement,
    updateFocusableElements
  };
}

// Hook for managing focus restoration
export function useFocusRestoration(enabled: boolean = true) {
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (enabled) {
      previousActiveElement.current = document.activeElement as HTMLElement;
    }
  }, [enabled]);

  const restoreFocus = useCallback(() => {
    if (enabled && previousActiveElement.current) {
      previousActiveElement.current.focus();
    }
  }, [enabled]);

  return { restoreFocus };
}

// Hook for managing focus within a specific element
export function useElementFocus(elementRef: React.RefObject<HTMLElement>) {
  const focus = useCallback(() => {
    elementRef.current?.focus();
  }, [elementRef]);

  const blur = useCallback(() => {
    elementRef.current?.blur();
  }, [elementRef]);

  const isFocused = useCallback(() => {
    return document.activeElement === elementRef.current;
  }, [elementRef]);

  return { focus, blur, isFocused };
}
