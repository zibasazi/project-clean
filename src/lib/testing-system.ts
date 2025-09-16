/**
 * Testing System - Golden Ratio Based
 * Provides consistent testing utilities throughout the application
 */

import { GOLDEN_RATIO } from './design-tokens';

// Test data generators
export const TEST_DATA = {
  // Generate random string
  randomString: (length: number = 10): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },
  
  // Generate random number
  randomNumber: (min: number = 0, max: number = 100): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },
  
  // Generate random email
  randomEmail: (): string => {
    const domains = ['example.com', 'test.com', 'demo.org', 'sample.net'];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `test${Math.random().toString(36).substr(2, 9)}@${domain}`;
  },
  
  // Generate random phone number
  randomPhone: (): string => {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const exchange = Math.floor(Math.random() * 900) + 100;
    const number = Math.floor(Math.random() * 9000) + 1000;
    return `+1-${areaCode}-${exchange}-${number}`;
  },
  
  // Generate random date
  randomDate: (start: Date = new Date(2020, 0, 1), end: Date = new Date()): Date => {
    const startTime = start.getTime();
    const endTime = end.getTime();
    const randomTime = startTime + Math.random() * (endTime - startTime);
    return new Date(randomTime);
  },
  
  // Generate random boolean
  randomBoolean: (): boolean => {
    return Math.random() < 0.5;
  },
  
  // Generate random array
  randomArray: <T>(generator: () => T, length: number = 5): T[] => {
    return Array.from({ length }, generator);
  },
  
  // Generate random object
  randomObject: <T>(generator: () => T, keys: string[]): Record<string, T> => {
    const obj: Record<string, T> = {};
    keys.forEach(key => {
      obj[key] = generator();
    });
    return obj;
  },
} as const;

// Mock data generators
export const MOCK_DATA = {
  // Generate mock user
  user: (overrides: Partial<any> = {}) => ({
    id: TEST_DATA.randomString(8),
    name: `User ${TEST_DATA.randomString(6)}`,
    email: TEST_DATA.randomEmail(),
    phone: TEST_DATA.randomPhone(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${TEST_DATA.randomString(6)}`,
    role: 'user',
    isActive: true,
    createdAt: TEST_DATA.randomDate(),
    updatedAt: new Date(),
    ...overrides,
  }),
  
  // Generate mock product
  product: (overrides: Partial<any> = {}) => ({
    id: TEST_DATA.randomString(8),
    name: `Product ${TEST_DATA.randomString(8)}`,
    description: `Description for product ${TEST_DATA.randomString(12)}`,
    price: TEST_DATA.randomNumber(10, 1000),
    currency: 'USD',
    category: 'Electronics',
    brand: `Brand ${TEST_DATA.randomString(6)}`,
    inStock: TEST_DATA.randomBoolean(),
    rating: TEST_DATA.randomNumber(1, 5),
    reviewCount: TEST_DATA.randomNumber(0, 100),
    images: TEST_DATA.randomArray(() => `https://picsum.photos/400/300?random=${TEST_DATA.randomString(6)}`, 3),
    createdAt: TEST_DATA.randomDate(),
    updatedAt: new Date(),
    ...overrides,
  }),
  
  // Generate mock order
  order: (overrides: Partial<any> = {}) => ({
    id: TEST_DATA.randomString(8),
    userId: TEST_DATA.randomString(8),
    items: TEST_DATA.randomArray(() => ({
      productId: TEST_DATA.randomString(8),
      quantity: TEST_DATA.randomNumber(1, 5),
      price: TEST_DATA.randomNumber(10, 100),
    }), TEST_DATA.randomNumber(1, 5)),
    total: TEST_DATA.randomNumber(50, 500),
    status: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'][TEST_DATA.randomNumber(0, 4)],
    shippingAddress: {
      street: `${TEST_DATA.randomNumber(1, 999)} Main St`,
      city: `City ${TEST_DATA.randomString(6)}`,
      state: `State ${TEST_DATA.randomString(2)}`,
      zipCode: TEST_DATA.randomNumber(10000, 99999).toString(),
      country: 'US',
    },
    createdAt: TEST_DATA.randomDate(),
    updatedAt: new Date(),
    ...overrides,
  }),
  
  // Generate mock notification
  notification: (overrides: Partial<any> = {}) => ({
    id: TEST_DATA.randomString(8),
    userId: TEST_DATA.randomString(8),
    title: `Notification ${TEST_DATA.randomString(8)}`,
    message: `This is a notification message ${TEST_DATA.randomString(20)}`,
    type: ['info', 'success', 'warning', 'error'][TEST_DATA.randomNumber(0, 3)],
    isRead: TEST_DATA.randomBoolean(),
    createdAt: TEST_DATA.randomDate(),
    ...overrides,
  }),
} as const;

// Test utilities
export const TEST_UTILS = {
  // Wait for element to be visible
  waitForElement: (selector: string, timeout: number = 5000): Promise<HTMLElement> => {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector) as HTMLElement;
      if (element) {
        resolve(element);
        return;
      }
      
      const observer = new MutationObserver((mutations) => {
        const element = document.querySelector(selector) as HTMLElement;
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
      
      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} not found within ${timeout}ms`));
      }, timeout);
    });
  },
  
  // Wait for element to disappear
  waitForElementToDisappear: (selector: string, timeout: number = 5000): Promise<void> => {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (!element) {
        resolve();
        return;
      }
      
      const observer = new MutationObserver((mutations) => {
        const element = document.querySelector(selector);
        if (!element) {
          observer.disconnect();
          resolve();
        }
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
      
      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} still exists after ${timeout}ms`));
      }, timeout);
    });
  },
  
  // Simulate user interaction
  simulateClick: (element: HTMLElement): void => {
    element.click();
  },
  
  simulateType: (element: HTMLInputElement, text: string): void => {
    element.focus();
    element.value = text;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  },
  
  simulateKeyPress: (element: HTMLElement, key: string): void => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    element.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
  },
  
  // Get computed styles
  getComputedStyles: (element: HTMLElement): CSSStyleDeclaration => {
    return window.getComputedStyle(element);
  },
  
  // Check if element is visible
  isElementVisible: (element: HTMLElement): boolean => {
    const styles = TEST_UTILS.getComputedStyles(element);
    return styles.display !== 'none' && 
           styles.visibility !== 'hidden' && 
           styles.opacity !== '0' &&
           element.offsetWidth > 0 && 
           element.offsetHeight > 0;
  },
  
  // Check if element is focused
  isElementFocused: (element: HTMLElement): boolean => {
    return document.activeElement === element;
  },
  
  // Get element text content
  getElementText: (element: HTMLElement): string => {
    return element.textContent?.trim() || '';
  },
  
  // Get element attributes
  getElementAttributes: (element: HTMLElement): Record<string, string> => {
    const attributes: Record<string, string> = {};
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      attributes[attr.name] = attr.value;
    }
    return attributes;
  },
} as const;

// Test assertions
export const TEST_ASSERTIONS = {
  // Assert element exists
  assertElementExists: (selector: string, message?: string): void => {
    const element = document.querySelector(selector);
    if (!element) {
      throw new Error(message || `Element ${selector} not found`);
    }
  },
  
  // Assert element is visible
  assertElementVisible: (selector: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element || !TEST_UTILS.isElementVisible(element)) {
      throw new Error(message || `Element ${selector} is not visible`);
    }
  },
  
  // Assert element is hidden
  assertElementHidden: (selector: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (element && TEST_UTILS.isElementVisible(element)) {
      throw new Error(message || `Element ${selector} is visible but should be hidden`);
    }
  },
  
  // Assert element has text
  assertElementHasText: (selector: string, text: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) {
      throw new Error(message || `Element ${selector} not found`);
    }
    
    const elementText = TEST_UTILS.getElementText(element);
    if (!elementText.includes(text)) {
      throw new Error(message || `Element ${selector} does not contain text "${text}". Found: "${elementText}"`);
    }
  },
  
  // Assert element has attribute
  assertElementHasAttribute: (selector: string, attribute: string, value?: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) {
      throw new Error(message || `Element ${selector} not found`);
    }
    
    const attributeValue = element.getAttribute(attribute);
    if (!attributeValue) {
      throw new Error(message || `Element ${selector} does not have attribute "${attribute}"`);
    }
    
    if (value && attributeValue !== value) {
      throw new Error(message || `Element ${selector} attribute "${attribute}" has value "${attributeValue}" but expected "${value}"`);
    }
  },
  
  // Assert element has class
  assertElementHasClass: (selector: string, className: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) {
      throw new Error(message || `Element ${selector} not found`);
    }
    
    if (!element.classList.contains(className)) {
      throw new Error(message || `Element ${selector} does not have class "${className}"`);
    }
  },
  
  // Assert element is focused
  assertElementFocused: (selector: string, message?: string): void => {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) {
      throw new Error(message || `Element ${selector} not found`);
    }
    
    if (!TEST_UTILS.isElementFocused(element)) {
      throw new Error(message || `Element ${selector} is not focused`);
    }
  },
  
  // Assert element count
  assertElementCount: (selector: string, count: number, message?: string): void => {
    const elements = document.querySelectorAll(selector);
    if (elements.length !== count) {
      throw new Error(message || `Expected ${count} elements with selector "${selector}", but found ${elements.length}`);
    }
  },
  
  // Assert URL
  assertURL: (expectedURL: string, message?: string): void => {
    const currentURL = window.location.href;
    if (currentURL !== expectedURL) {
      throw new Error(message || `Expected URL "${expectedURL}", but got "${currentURL}"`);
    }
  },
  
  // Assert localStorage
  assertLocalStorage: (key: string, expectedValue: string, message?: string): void => {
    const actualValue = localStorage.getItem(key);
    if (actualValue !== expectedValue) {
      throw new Error(message || `Expected localStorage key "${key}" to have value "${expectedValue}", but got "${actualValue}"`);
    }
  },
} as const;

// Test helpers
export const TEST_HELPERS = {
  // Create test element
  createTestElement: (tag: string, attributes: Record<string, string> = {}, textContent: string = ''): HTMLElement => {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    
    if (textContent) {
      element.textContent = textContent;
    }
    
    return element;
  },
  
  // Add test element to DOM
  addTestElement: (element: HTMLElement, parent: HTMLElement = document.body): void => {
    parent.appendChild(element);
  },
  
  // Remove test element from DOM
  removeTestElement: (element: HTMLElement): void => {
    element.remove();
  },
  
  // Clear DOM
  clearDOM: (): void => {
    document.body.innerHTML = '';
  },
  
  // Mock fetch
  mockFetch: (response: any, status: number = 200): void => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(response),
      text: () => Promise.resolve(JSON.stringify(response)),
    });
  },
  
  // Mock localStorage
  mockLocalStorage: (): void => {
    const store: Record<string, string> = {};
    
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { Object.keys(store).forEach(key => delete store[key]); },
        length: Object.keys(store).length,
        key: (index: number) => Object.keys(store)[index] || null,
      },
      writable: true,
    });
  },
  
  // Mock sessionStorage
  mockSessionStorage: (): void => {
    const store: Record<string, string> = {};
    
    Object.defineProperty(window, 'sessionStorage', {
      value: {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { Object.keys(store).forEach(key => delete store[key]); },
        length: Object.keys(store).length,
        key: (index: number) => Object.keys(store)[index] || null,
      },
      writable: true,
    });
  },
} as const;

// Export all testing utilities
export default {
  TEST_DATA,
  MOCK_DATA,
  TEST_UTILS,
  TEST_ASSERTIONS,
  TEST_HELPERS,
};
