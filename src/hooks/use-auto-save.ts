'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface AutoSaveOptions {
  enabled?: boolean;
  interval?: number;
  debounceMs?: number;
  maxRetries?: number;
  retryDelay?: number;
  onSave?: (data: any) => Promise<void>;
  onError?: (error: Error) => void;
  onSuccess?: (data: any) => void;
  onBeforeSave?: (data: any) => any;
  onAfterSave?: (data: any) => void;
  storageKey?: string;
  storageType?: 'localStorage' | 'sessionStorage' | 'indexedDB' | 'memory';
  compression?: boolean;
  encryption?: boolean;
  encryptionKey?: string;
  version?: string;
  metadata?: Record<string, any>;
}

export interface AutoSaveResult {
  data: any;
  setData: (data: any) => void;
  isSaving: boolean;
  isDirty: boolean;
  lastSaved: Date | null;
  error: Error | null;
  save: () => Promise<void>;
  saveNow: () => Promise<void>;
  load: () => Promise<void>;
  clear: () => void;
  reset: () => void;
  retry: () => Promise<void>;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
  setInterval: (interval: number) => void;
  setDebounce: (debounce: number) => void;
  setMaxRetries: (maxRetries: number) => void;
  setRetryDelay: (retryDelay: number) => void;
  setOnSave: (onSave: (data: any) => Promise<void>) => void;
  setOnError: (onError: (error: Error) => void) => void;
  setOnSuccess: (onSuccess: (data: any) => void) => void;
  setOnBeforeSave: (onBeforeSave: (data: any) => any) => void;
  setOnAfterSave: (onAfterSave: (data: any) => void) => void;
  setStorageKey: (storageKey: string) => void;
  setStorageType: (storageType: 'localStorage' | 'sessionStorage' | 'indexedDB' | 'memory') => void;
  setCompression: (compression: boolean) => void;
  setEncryption: (encryption: boolean) => void;
  setEncryptionKey: (encryptionKey: string) => void;
  setVersion: (version: string) => void;
  setMetadata: (metadata: Record<string, any>) => void;
}

// Hook for auto-save functionality
export function useAutoSave(options: AutoSaveOptions = {}): AutoSaveResult {
  const {
    enabled = true,
    interval = 30000, // 30 seconds
    debounceMs = 1000,
    maxRetries = 3,
    retryDelay = 1000,
    onSave,
    onError,
    onSuccess,
    onBeforeSave,
    onAfterSave,
    storageKey = 'auto-save',
    storageType = 'localStorage',
    compression = false,
    encryption = false,
    encryptionKey = '',
    version = '1.0.0',
    metadata = {}
  } = options;

  const [data, setData] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const intervalRef = useRef<NodeJS.Timeout>();
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();
  const retryCountRef = useRef(0);
  const lastSavedDataRef = useRef<any>(null);
  const storageRef = useRef<any>(null);

  // Initialize storage
  useEffect(() => {
    switch (storageType) {
      case 'localStorage':
        storageRef.current = localStorage;
        break;
      case 'sessionStorage':
        storageRef.current = sessionStorage;
        break;
      case 'indexedDB':
        // IndexedDB implementation would go here
        break;
      case 'memory':
        storageRef.current = new Map();
        break;
    }
  }, [storageType]);

  // Compress data
  const compress = useCallback((data: any): string => {
    if (!compression) return JSON.stringify(data);
    
    // Simple compression using LZ-string or similar
    // This is a placeholder - you'd need to implement actual compression
    return JSON.stringify(data);
  }, [compression]);

  // Decompress data
  const decompress = useCallback((compressed: string): any => {
    if (!compression) return JSON.parse(compressed);
    
    // Simple decompression
    return JSON.parse(compressed);
  }, [compression]);

  // Encrypt data
  const encrypt = useCallback((data: string): string => {
    if (!encryption || !encryptionKey) return data;
    
    // Simple encryption using Web Crypto API
    // This is a placeholder - you'd need to implement actual encryption
    return data;
  }, [encryption, encryptionKey]);

  // Decrypt data
  const decrypt = useCallback((encrypted: string): string => {
    if (!encryption || !encryptionKey) return encrypted;
    
    // Simple decryption
    return encrypted;
  }, [encryption, encryptionKey]);

  // Save data to storage
  const saveToStorage = useCallback(async (dataToSave: any) => {
    if (!storageRef.current) return;

    try {
      const processedData = onBeforeSave ? onBeforeSave(dataToSave) : dataToSave;
      const compressed = compress(processedData);
      const encrypted = encrypt(compressed);
      
      const saveData = {
        data: encrypted,
        version,
        metadata: {
          ...metadata,
          timestamp: Date.now(),
          compressed,
          encrypted
        }
      };

      if (storageType === 'memory') {
        storageRef.current.set(storageKey, saveData);
      } else {
        storageRef.current.setItem(storageKey, JSON.stringify(saveData));
      }

      setLastSaved(new Date());
      setError(null);
      retryCountRef.current = 0;
      
      onAfterSave?.(processedData);
      onSuccess?.(processedData);
    } catch (err) {
      throw new Error(`Storage save error: ${err}`);
    }
  }, [storageRef, onBeforeSave, compress, encrypt, version, metadata, storageKey, storageType, onAfterSave, onSuccess]);

  // Load data from storage
  const loadFromStorage = useCallback(async (): Promise<any> => {
    if (!storageRef.current) return null;

    try {
      let savedData;
      
      if (storageType === 'memory') {
        savedData = storageRef.current.get(storageKey);
      } else {
        const stored = storageRef.current.getItem(storageKey);
        if (!stored) return null;
        savedData = JSON.parse(stored);
      }

      if (!savedData) return null;

      // Check version compatibility
      if (savedData.version !== version) {
        console.warn(`Version mismatch: saved ${savedData.version}, current ${version}`);
      }

      const decrypted = decrypt(savedData.data);
      const decompressed = decompress(decrypted);
      
      return decompressed;
    } catch (err) {
      throw new Error(`Storage load error: ${err}`);
    }
  }, [storageRef, storageType, storageKey, version, decrypt, decompress]);

  // Save data
  const save = useCallback(async () => {
    if (!enabled || !data || isSaving) return;

    setIsSaving(true);
    setError(null);

    try {
      // Save to storage
      await saveToStorage(data);
      
      // Save to remote if onSave is provided
      if (onSave) {
        await onSave(data);
      }

      lastSavedDataRef.current = data;
      setIsDirty(false);
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
      
      // Retry logic
      if (retryCountRef.current < maxRetries) {
        retryCountRef.current++;
        setTimeout(() => {
          save();
        }, retryDelay);
      }
    } finally {
      setIsSaving(false);
    }
  }, [enabled, data, isSaving, saveToStorage, onSave, onError, maxRetries, retryDelay]);

  // Save now (immediate)
  const saveNow = useCallback(async () => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    await save();
  }, [save]);

  // Load data
  const load = useCallback(async () => {
    try {
      const loadedData = await loadFromStorage();
      if (loadedData) {
        setData(loadedData);
        lastSavedDataRef.current = loadedData;
        setIsDirty(false);
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      onError?.(error);
    }
  }, [loadFromStorage, onError]);

  // Clear data
  const clear = useCallback(() => {
    if (storageRef.current) {
      if (storageType === 'memory') {
        storageRef.current.delete(storageKey);
      } else {
        storageRef.current.removeItem(storageKey);
      }
    }
    
    setData(null);
    setIsDirty(false);
    setLastSaved(null);
    setError(null);
    lastSavedDataRef.current = null;
  }, [storageRef, storageType, storageKey]);

  // Reset data
  const reset = useCallback(() => {
    setData(null);
    setIsDirty(false);
    setError(null);
    lastSavedDataRef.current = null;
  }, []);

  // Retry save
  const retry = useCallback(async () => {
    retryCountRef.current = 0;
    await save();
  }, [save]);

  // Set data with dirty tracking
  const setDataValue = useCallback((newData: any) => {
    setData(newData);
    
    // Check if data has changed
    const hasChanged = JSON.stringify(newData) !== JSON.stringify(lastSavedDataRef.current);
    setIsDirty(hasChanged);
    
    // Debounced save
    if (hasChanged && enabled) {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      
      debounceTimeoutRef.current = setTimeout(() => {
        save();
      }, debounceMs);
    }
  }, [enabled, debounceMs, save]);

  // Set up auto-save interval
  useEffect(() => {
    if (enabled && interval > 0) {
      intervalRef.current = setInterval(() => {
        if (isDirty && !isSaving) {
          save();
        }
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, interval, isDirty, isSaving, save]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Load data on mount
  useEffect(() => {
    load();
  }, [load]);

  // Configuration setters
  const setEnabled = useCallback((enabled: boolean) => {
    // This would need to be implemented in the parent component
  }, []);

  const setInterval = useCallback((interval: number) => {
    // This would need to be implemented in the parent component
  }, []);

  const setDebounce = useCallback((debounce: number) => {
    // This would need to be implemented in the parent component
  }, []);

  const setMaxRetries = useCallback((maxRetries: number) => {
    // This would need to be implemented in the parent component
  }, []);

  const setRetryDelay = useCallback((retryDelay: number) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnSave = useCallback((onSave: (data: any) => Promise<void>) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnError = useCallback((onError: (error: Error) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnSuccess = useCallback((onSuccess: (data: any) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnBeforeSave = useCallback((onBeforeSave: (data: any) => any) => {
    // This would need to be implemented in the parent component
  }, []);

  const setOnAfterSave = useCallback((onAfterSave: (data: any) => void) => {
    // This would need to be implemented in the parent component
  }, []);

  const setStorageKey = useCallback((storageKey: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setStorageType = useCallback((storageType: 'localStorage' | 'sessionStorage' | 'indexedDB' | 'memory') => {
    // This would need to be implemented in the parent component
  }, []);

  const setCompression = useCallback((compression: boolean) => {
    // This would need to be implemented in the parent component
  }, []);

  const setEncryption = useCallback((encryption: boolean) => {
    // This would need to be implemented in the parent component
  }, []);

  const setEncryptionKey = useCallback((encryptionKey: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setVersion = useCallback((version: string) => {
    // This would need to be implemented in the parent component
  }, []);

  const setMetadata = useCallback((metadata: Record<string, any>) => {
    // This would need to be implemented in the parent component
  }, []);

  return {
    data,
    setData: setDataValue,
    isSaving,
    isDirty,
    lastSaved,
    error,
    save,
    saveNow,
    load,
    clear,
    reset,
    retry,
    isEnabled: enabled,
    setEnabled,
    setInterval,
    setDebounce,
    setMaxRetries,
    setRetryDelay,
    setOnSave,
    setOnError,
    setOnSuccess,
    setOnBeforeSave,
    setOnAfterSave,
    setStorageKey,
    setStorageType,
    setCompression,
    setEncryption,
    setEncryptionKey,
    setVersion,
    setMetadata
  };
}

// Hook for auto-save with form data
export function useAutoSaveForm<T extends Record<string, any>>(
  initialData: T,
  options: AutoSaveOptions = {}
) {
  const autoSave = useAutoSave(options);
  const [formData, setFormData] = useState<T>(initialData);

  // Update form data
  const updateFormData = useCallback((updates: Partial<T>) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    autoSave.setData(newData);
  }, [formData, autoSave]);

  // Reset form data
  const resetFormData = useCallback(() => {
    setFormData(initialData);
    autoSave.setData(initialData);
  }, [initialData, autoSave]);

  // Load form data
  const loadFormData = useCallback(async () => {
    await autoSave.load();
    if (autoSave.data) {
      setFormData(autoSave.data);
    }
  }, [autoSave]);

  // Clear form data
  const clearFormData = useCallback(() => {
    setFormData(initialData);
    autoSave.clear();
  }, [initialData, autoSave]);

  return {
    ...autoSave,
    formData,
    setFormData: updateFormData,
    resetFormData,
    loadFormData,
    clearFormData
  };
}

// Hook for auto-save with chat messages
export function useAutoSaveChat(
  conversationId: string,
  options: AutoSaveOptions = {}
) {
  const autoSave = useAutoSave({
    ...options,
    storageKey: `chat-${conversationId}`,
    version: '1.0.0',
    metadata: {
      conversationId,
      type: 'chat',
      ...options.metadata
    }
  });

  const [messages, setMessages] = useState<any[]>([]);
  const [draftMessage, setDraftMessage] = useState('');

  // Add message
  const addMessage = useCallback((message: any) => {
    const newMessages = [...messages, message];
    setMessages(newMessages);
    autoSave.setData({ messages: newMessages, draftMessage });
  }, [messages, draftMessage, autoSave]);

  // Update draft message
  const updateDraftMessage = useCallback((draft: string) => {
    setDraftMessage(draft);
    autoSave.setData({ messages, draftMessage: draft });
  }, [messages, autoSave]);

  // Clear draft message
  const clearDraftMessage = useCallback(() => {
    setDraftMessage('');
    autoSave.setData({ messages, draftMessage: '' });
  }, [messages, autoSave]);

  // Load chat data
  const loadChatData = useCallback(async () => {
    await autoSave.load();
    if (autoSave.data) {
      setMessages(autoSave.data.messages || []);
      setDraftMessage(autoSave.data.draftMessage || '');
    }
  }, [autoSave]);

  // Clear chat data
  const clearChatData = useCallback(() => {
    setMessages([]);
    setDraftMessage('');
    autoSave.clear();
  }, [autoSave]);

  return {
    ...autoSave,
    messages,
    draftMessage,
    addMessage,
    updateDraftMessage,
    clearDraftMessage,
    loadChatData,
    clearChatData
  };
}
