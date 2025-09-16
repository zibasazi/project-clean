'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface Suggestion {
  id: string;
  text: string;
  type: 'text' | 'emoji' | 'command' | 'mention' | 'hashtag' | 'url' | 'file' | 'action';
  category?: string;
  confidence?: number;
  metadata?: Record<string, any>;
}

export interface SmartSuggestionsOptions {
  enabled?: boolean;
  maxSuggestions?: number;
  minQueryLength?: number;
  debounceMs?: number;
  cache?: boolean;
  cacheSize?: number;
  cacheExpiry?: number;
  onSelect?: (suggestion: Suggestion) => void;
  onHover?: (suggestion: Suggestion) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  customSuggestions?: Suggestion[];
  suggestionSources?: ('local' | 'remote' | 'history' | 'ai')[];
  aiApiKey?: string;
  aiModel?: string;
  aiEndpoint?: string;
  historyLimit?: number;
  includeEmojis?: boolean;
  includeCommands?: boolean;
  includeMentions?: boolean;
  includeHashtags?: boolean;
  includeUrls?: boolean;
  includeFiles?: boolean;
  includeActions?: boolean;
}

export interface SmartSuggestionsResult {
  suggestions: Suggestion[];
  isVisible: boolean;
  isLoading: boolean;
  error: Error | null;
  selectedIndex: number;
  query: string;
  setQuery: (query: string) => void;
  selectSuggestion: (index: number) => void;
  selectNext: () => void;
  selectPrevious: () => void;
  selectFirst: () => void;
  selectLast: () => void;
  hide: () => void;
  show: () => void;
  clear: () => void;
  refresh: () => void;
  isSelected: (index: number) => boolean;
  getSelectedSuggestion: () => Suggestion | null;
}

// Default suggestions
const DEFAULT_SUGGESTIONS: Suggestion[] = [
  // Text suggestions
  { id: '1', text: 'سلام', type: 'text', category: 'greeting' },
  { id: '2', text: 'چطور هستید؟', type: 'text', category: 'greeting' },
  { id: '3', text: 'ممنون', type: 'text', category: 'gratitude' },
  { id: '4', text: 'لطفاً', type: 'text', category: 'politeness' },
  { id: '5', text: 'ببخشید', type: 'text', category: 'apology' },
  
  // Emoji suggestions
  { id: '6', text: '😊', type: 'emoji', category: 'smile' },
  { id: '7', text: '👍', type: 'emoji', category: 'thumbs' },
  { id: '8', text: '❤️', type: 'emoji', category: 'heart' },
  { id: '9', text: '🎉', type: 'emoji', category: 'celebration' },
  { id: '10', text: '🔥', type: 'emoji', category: 'fire' },
  
  // Command suggestions
  { id: '11', text: '/help', type: 'command', category: 'help' },
  { id: '12', text: '/settings', type: 'command', category: 'settings' },
  { id: '13', text: '/clear', type: 'command', category: 'clear' },
  { id: '14', text: '/mute', type: 'command', category: 'mute' },
  { id: '15', text: '/unmute', type: 'command', category: 'unmute' },
  
  // Action suggestions
  { id: '16', text: 'ارسال فایل', type: 'action', category: 'file' },
  { id: '17', text: 'اشتراک‌گذاری موقعیت', type: 'action', category: 'location' },
  { id: '18', text: 'تماس صوتی', type: 'action', category: 'call' },
  { id: '19', text: 'تماس تصویری', type: 'action', category: 'video' },
  { id: '20', text: 'اشتراک‌گذاری تماس', type: 'action', category: 'contact' }
];

// Hook for smart suggestions
export function useSmartSuggestions(options: SmartSuggestionsOptions = {}): SmartSuggestionsResult {
  const {
    enabled = true,
    maxSuggestions = 10,
    minQueryLength = 1,
    debounceMs = 300,
    cache = true,
    cacheSize = 100,
    cacheExpiry = 300000, // 5 minutes
    onSelect,
    onHover,
    onFocus,
    onBlur,
    customSuggestions = [],
    suggestionSources = ['local', 'history'],
    aiApiKey,
    aiModel = 'gpt-3.5-turbo',
    aiEndpoint = 'https://api.openai.com/v1/chat/completions',
    historyLimit = 50,
    includeEmojis = true,
    includeCommands = true,
    includeMentions = true,
    includeHashtags = true,
    includeUrls = true,
    includeFiles = true,
    includeActions = true
  } = options;

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [query, setQuery] = useState('');

  const cacheRef = useRef<Map<string, { suggestions: Suggestion[]; timestamp: number }>>(new Map());
  const historyRef = useRef<Suggestion[]>([]);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load suggestions from cache
  const loadFromCache = useCallback((query: string): Suggestion[] | null => {
    if (!cache) return null;
    
    const cached = cacheRef.current.get(query.toLowerCase());
    if (cached && Date.now() - cached.timestamp < cacheExpiry) {
      return cached.suggestions;
    }
    
    return null;
  }, [cache, cacheExpiry]);

  // Save suggestions to cache
  const saveToCache = useCallback((query: string, suggestions: Suggestion[]) => {
    if (!cache) return;
    
    // Remove oldest entries if cache is full
    if (cacheRef.current.size >= cacheSize) {
      const oldestKey = cacheRef.current.keys().next().value;
      cacheRef.current.delete(oldestKey);
    }
    
    cacheRef.current.set(query.toLowerCase(), {
      suggestions,
      timestamp: Date.now()
    });
  }, [cache, cacheSize]);

  // Filter suggestions by query
  const filterSuggestions = useCallback((suggestions: Suggestion[], query: string): Suggestion[] => {
    if (!query) return suggestions;
    
    const lowerQuery = query.toLowerCase();
    return suggestions
      .filter(suggestion => 
        suggestion.text.toLowerCase().includes(lowerQuery) ||
        suggestion.category?.toLowerCase().includes(lowerQuery)
      )
      .sort((a, b) => {
        // Sort by confidence if available
        if (a.confidence && b.confidence) {
          return b.confidence - a.confidence;
        }
        
        // Sort by exact match first
        const aExact = a.text.toLowerCase().startsWith(lowerQuery);
        const bExact = b.text.toLowerCase().startsWith(lowerQuery);
        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;
        
        // Sort by length (shorter first)
        return a.text.length - b.text.length;
      })
      .slice(0, maxSuggestions);
  }, [maxSuggestions]);

  // Get local suggestions
  const getLocalSuggestions = useCallback((): Suggestion[] => {
    const allSuggestions = [...DEFAULT_SUGGESTIONS, ...customSuggestions];
    
    return allSuggestions.filter(suggestion => {
      switch (suggestion.type) {
        case 'emoji':
          return includeEmojis;
        case 'command':
          return includeCommands;
        case 'mention':
          return includeMentions;
        case 'hashtag':
          return includeHashtags;
        case 'url':
          return includeUrls;
        case 'file':
          return includeFiles;
        case 'action':
          return includeActions;
        default:
          return true;
      }
    });
  }, [customSuggestions, includeEmojis, includeCommands, includeMentions, includeHashtags, includeUrls, includeFiles, includeActions]);

  // Get history suggestions
  const getHistorySuggestions = useCallback((): Suggestion[] => {
    return historyRef.current.slice(0, historyLimit);
  }, [historyLimit]);

  // Get AI suggestions
  const getAISuggestions = useCallback(async (query: string): Promise<Suggestion[]> => {
    if (!aiApiKey || !suggestionSources.includes('ai')) return [];

    try {
      const response = await fetch(aiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${aiApiKey}`
        },
        body: JSON.stringify({
          model: aiModel,
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that provides smart suggestions for a Persian chat application. Provide 5-10 relevant suggestions based on the user query.'
            },
            {
              role: 'user',
              content: `Query: ${query}`
            }
          ],
          max_tokens: 200,
          temperature: 0.7
        }),
        signal: abortControllerRef.current?.signal
      });

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) return [];

      // Parse AI response and convert to suggestions
      const lines = content.split('\n').filter(line => line.trim());
      return lines.map((line, index) => ({
        id: `ai-${Date.now()}-${index}`,
        text: line.trim(),
        type: 'text' as const,
        category: 'ai',
        confidence: 0.8
      }));
    } catch (err) {
      console.error('AI suggestions error:', err);
      return [];
    }
  }, [aiApiKey, aiModel, aiEndpoint, suggestionSources]);

  // Get all suggestions
  const getAllSuggestions = useCallback(async (query: string): Promise<Suggestion[]> => {
    // Check cache first
    const cached = loadFromCache(query);
    if (cached) return cached;

    const allSuggestions: Suggestion[] = [];

    // Add local suggestions
    if (suggestionSources.includes('local')) {
      const localSuggestions = getLocalSuggestions();
      allSuggestions.push(...localSuggestions);
    }

    // Add history suggestions
    if (suggestionSources.includes('history')) {
      const historySuggestions = getHistorySuggestions();
      allSuggestions.push(...historySuggestions);
    }

    // Add AI suggestions
    if (suggestionSources.includes('ai') && query.length >= minQueryLength) {
      try {
        const aiSuggestions = await getAISuggestions(query);
        allSuggestions.push(...aiSuggestions);
      } catch (err) {
        console.error('AI suggestions error:', err);
      }
    }

    // Filter and sort suggestions
    const filteredSuggestions = filterSuggestions(allSuggestions, query);
    
    // Save to cache
    saveToCache(query, filteredSuggestions);
    
    return filteredSuggestions;
  }, [suggestionSources, getLocalSuggestions, getHistorySuggestions, getAISuggestions, filterSuggestions, loadFromCache, saveToCache, minQueryLength]);

  // Update suggestions
  const updateSuggestions = useCallback(async (newQuery: string) => {
    if (!enabled || newQuery.length < minQueryLength) {
      setSuggestions([]);
      setIsVisible(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newSuggestions = await getAllSuggestions(newQuery);
      setSuggestions(newSuggestions);
      setIsVisible(newSuggestions.length > 0);
      setSelectedIndex(0);
    } catch (err) {
      setError(err as Error);
      setSuggestions([]);
      setIsVisible(false);
    } finally {
      setIsLoading(false);
    }
  }, [enabled, minQueryLength, getAllSuggestions]);

  // Debounced update
  const debouncedUpdate = useCallback((newQuery: string) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    debounceTimeoutRef.current = setTimeout(() => {
      updateSuggestions(newQuery);
    }, debounceMs);
  }, [updateSuggestions, debounceMs]);

  // Set query
  const setQueryValue = useCallback((newQuery: string) => {
    setQuery(newQuery);
    debouncedUpdate(newQuery);
  }, [debouncedUpdate]);

  // Select suggestion
  const selectSuggestion = useCallback((index: number) => {
    if (index >= 0 && index < suggestions.length) {
      const suggestion = suggestions[index];
      onSelect?.(suggestion);
      
      // Add to history
      historyRef.current.unshift(suggestion);
      if (historyRef.current.length > historyLimit) {
        historyRef.current = historyRef.current.slice(0, historyLimit);
      }
      
      // Hide suggestions
      setIsVisible(false);
      setQuery('');
    }
  }, [suggestions, onSelect, historyLimit]);

  // Navigation methods
  const selectNext = useCallback(() => {
    setSelectedIndex(prev => Math.min(prev + 1, suggestions.length - 1));
  }, [suggestions.length]);

  const selectPrevious = useCallback(() => {
    setSelectedIndex(prev => Math.max(prev - 1, 0));
  }, []);

  const selectFirst = useCallback(() => {
    setSelectedIndex(0);
  }, []);

  const selectLast = useCallback(() => {
    setSelectedIndex(suggestions.length - 1);
  }, [suggestions.length]);

  // Visibility methods
  const hide = useCallback(() => {
    setIsVisible(false);
    onBlur?.();
  }, [onBlur]);

  const show = useCallback(() => {
    if (suggestions.length > 0) {
      setIsVisible(true);
      onFocus?.();
    }
  }, [suggestions.length, onFocus]);

  const clear = useCallback(() => {
    setSuggestions([]);
    setIsVisible(false);
    setSelectedIndex(0);
    setQuery('');
    setError(null);
  }, []);

  const refresh = useCallback(() => {
    if (query) {
      updateSuggestions(query);
    }
  }, [query, updateSuggestions]);

  // Check if suggestion is selected
  const isSelected = useCallback((index: number) => {
    return index === selectedIndex;
  }, [selectedIndex]);

  // Get selected suggestion
  const getSelectedSuggestion = useCallback((): Suggestion | null => {
    if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
      return suggestions[selectedIndex];
    }
    return null;
  }, [selectedIndex, suggestions]);

  // Handle suggestion hover
  const handleSuggestionHover = useCallback((suggestion: Suggestion) => {
    onHover?.(suggestion);
  }, [onHover]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    suggestions,
    isVisible,
    isLoading,
    error,
    selectedIndex,
    query,
    setQuery: setQueryValue,
    selectSuggestion,
    selectNext,
    selectPrevious,
    selectFirst,
    selectLast,
    hide,
    show,
    clear,
    refresh,
    isSelected,
    getSelectedSuggestion
  };
}

// Hook for suggestion categories
export function useSuggestionCategories() {
  const categories = useMemo(() => ({
    greeting: 'سلام و احوال‌پرسی',
    gratitude: 'تشکر و قدردانی',
    politeness: 'ادب و نزاکت',
    apology: 'عذرخواهی',
    smile: 'لبخند',
    thumbs: 'انگشت شست',
    heart: 'قلب',
    celebration: 'جشن',
    fire: 'آتش',
    help: 'کمک',
    settings: 'تنظیمات',
    clear: 'پاک کردن',
    mute: 'سکوت',
    unmute: 'لغو سکوت',
    file: 'فایل',
    location: 'موقعیت',
    call: 'تماس',
    video: 'ویدئو',
    contact: 'تماس',
    ai: 'هوش مصنوعی'
  }), []);

  return categories;
}
