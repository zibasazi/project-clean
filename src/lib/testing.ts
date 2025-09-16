// Testing utilities and helpers

// Test data generators
export function generateTestUser(overrides: Partial<any> = {}) {
  return {
    uid: 'test-user-123',
    email: 'test@example.com',
    displayName: 'Test User',
    role: 'user',
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

export function generateTestRequest(overrides: Partial<any> = {}) {
  return {
    id: 'test-request-123',
    title: 'Test Request',
    description: 'This is a test request',
    category: 'test',
    location: 'Test City',
    userId: 'test-user-123',
    createdAt: new Date().toISOString(),
    status: 'active',
    ...overrides
  };
}

export function generateTestBusiness(overrides: Partial<any> = {}) {
  return {
    id: 'test-business-123',
    name: 'Test Business',
    description: 'This is a test business',
    category: 'test',
    location: 'Test City',
    userId: 'test-user-123',
    createdAt: new Date().toISOString(),
    status: 'active',
    ...overrides
  };
}

// Mock functions
export function createMockFunction<T extends (...args: any[]) => any>(
  implementation?: T
): jest.MockedFunction<T> {
  return jest.fn(implementation) as jest.MockedFunction<T>;
}

// Test environment setup
export function setupTestEnvironment() {
  // Mock localStorage
  const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  });
  
  // Mock sessionStorage
  const sessionStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  
  Object.defineProperty(window, 'sessionStorage', {
    value: sessionStorageMock,
    writable: true,
  });
  
  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
  
  // Mock IntersectionObserver
  global.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  
  // Mock ResizeObserver
  global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  
  // Mock performance
  Object.defineProperty(window, 'performance', {
    value: {
      now: jest.fn(() => Date.now()),
      getEntriesByType: jest.fn(() => []),
      mark: jest.fn(),
      measure: jest.fn(),
    },
    writable: true,
  });
}

// Component testing utilities
export function renderWithProviders(
  ui: React.ReactElement,
  options: {
    initialEntries?: string[];
    user?: any;
  } = {}
) {
  // This would be implemented with your testing library
  // For now, return a mock implementation
  return {
    ...ui,
    rerender: jest.fn(),
    unmount: jest.fn(),
  };
}

// Custom render function
export function customRender(
  ui: React.ReactElement,
  options: {
    wrapper?: React.ComponentType<{ children: React.ReactNode }>;
    user?: any;
  } = {}
) {
  // Mock implementation
  return {
    ...ui,
    rerender: jest.fn(),
    unmount: jest.fn(),
  };
}

// Test assertions
export function expectToBeAccessible(element: HTMLElement) {
  // Check for required ARIA attributes
  expect(element).toHaveAttribute('role');
  expect(element).toHaveAttribute('aria-label');
}

export function expectToHaveFocus(element: HTMLElement) {
  expect(document.activeElement).toBe(element);
}

export function expectToBeVisible(element: HTMLElement) {
  expect(element).toBeVisible();
  expect(element).not.toHaveClass('sr-only');
}

// Mock data for tests
export const mockUsers = [
  generateTestUser({ uid: 'user-1', displayName: 'User One' }),
  generateTestUser({ uid: 'user-2', displayName: 'User Two' }),
  generateTestUser({ uid: 'admin-1', displayName: 'Admin User', role: 'admin' }),
];

export const mockRequests = [
  generateTestRequest({ id: 'request-1', title: 'Request One' }),
  generateTestRequest({ id: 'request-2', title: 'Request Two' }),
  generateTestRequest({ id: 'request-3', title: 'Request Three' }),
];

export const mockBusinesses = [
  generateTestBusiness({ id: 'business-1', name: 'Business One' }),
  generateTestBusiness({ id: 'business-2', name: 'Business Two' }),
  generateTestBusiness({ id: 'business-3', name: 'Business Three' }),
];

// Test helpers for async operations
export function waitFor(condition: () => boolean, timeout = 1000): Promise<void> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const checkCondition = () => {
      if (condition()) {
        resolve();
      } else if (Date.now() - startTime > timeout) {
        reject(new Error('Timeout waiting for condition'));
      } else {
        setTimeout(checkCondition, 10);
      }
    };
    
    checkCondition();
  });
}

export function waitForElement(selector: string, timeout = 1000): Promise<HTMLElement> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const checkElement = () => {
      const element = document.querySelector(selector) as HTMLElement;
      if (element) {
        resolve(element);
      } else if (Date.now() - startTime > timeout) {
        reject(new Error(`Timeout waiting for element: ${selector}`));
      } else {
        setTimeout(checkElement, 10);
      }
    };
    
    checkElement();
  });
}

// Mock API responses
export function createMockApiResponse<T>(data: T, delay = 0): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay);
  });
}

export function createMockApiError(message: string, status = 500): Promise<never> {
  return Promise.reject(new Error(message));
}

// Test utilities for forms
export function fillForm(form: HTMLFormElement, data: Record<string, string>) {
  Object.entries(data).forEach(([name, value]) => {
    const input = form.querySelector(`[name="${name}"]`) as HTMLInputElement;
    if (input) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}

export function submitForm(form: HTMLFormElement) {
  form.dispatchEvent(new Event('submit', { bubbles: true }));
}

// Test utilities for navigation
export function mockRouter() {
  return {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
  };
}

// Test utilities for context
export function createMockContext<T>(value: T) {
  return {
    Provider: ({ children }: { children: React.ReactNode }) => children,
    Consumer: ({ children }: { children: (value: T) => React.ReactNode }) => children(value),
  };
}

// Performance testing
export function measureRenderTime(renderFn: () => void): number {
  const start = performance.now();
  renderFn();
  const end = performance.now();
  return end - start;
}

export function measureAsyncRenderTime(renderFn: () => Promise<void>): Promise<number> {
  return new Promise(async (resolve) => {
    const start = performance.now();
    await renderFn();
    const end = performance.now();
    resolve(end - start);
  });
}

// Accessibility testing
export function testKeyboardNavigation(
  element: HTMLElement,
  keySequence: string[]
): Promise<void> {
  return new Promise((resolve) => {
    let currentIndex = 0;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (currentIndex < keySequence.length) {
        const expectedKey = keySequence[currentIndex];
        if (event.key === expectedKey) {
          currentIndex++;
          if (currentIndex === keySequence.length) {
            element.removeEventListener('keydown', handleKeyDown);
            resolve();
          }
        }
      }
    };
    
    element.addEventListener('keydown', handleKeyDown);
    
    // Simulate key presses
    keySequence.forEach((key, index) => {
      setTimeout(() => {
        element.dispatchEvent(new KeyboardEvent('keydown', { key }));
      }, index * 100);
    });
  });
}

// Import React for types
import * as React from 'react';
