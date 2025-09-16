'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Search, 
  X, 
  Filter, 
  Calendar, 
  User, 
  MessageCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  MoreVertical
} from 'lucide-react';

export interface SearchResult {
  id: string;
  type: 'conversation' | 'message';
  content: string;
  timestamp: number;
  senderName?: string;
  conversationName?: string;
  conversationId?: string;
  messageId?: string;
  highlightedContent?: string;
}

export interface SearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string, filters?: SearchFilters) => Promise<SearchResult[]>;
  onSelectResult: (result: SearchResult) => void;
  className?: string;
}

export interface SearchFilters {
  dateFrom?: Date;
  dateTo?: Date;
  senderId?: string;
  conversationId?: string;
  messageType?: 'text' | 'image' | 'file' | 'voice' | 'video';
}

export const SearchPanel: React.FC<SearchPanelProps> = ({
  isOpen,
  onClose,
  onSearch,
  onSelectResult,
  className
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Focus search input when panel opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }, []);

  // Save search history
  const saveSearchHistory = (searchQuery: string) => {
    if (searchQuery.trim()) {
      const newHistory = [searchQuery, ...searchHistory.filter(q => q !== searchQuery)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    }
  };

  // Perform search
  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const searchResults = await onSearch(searchQuery, filters);
      setResults(searchResults);
      setSelectedIndex(0);
      saveSearchHistory(searchQuery);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      performSearch(value);
    } else {
      setResults([]);
    }
  };

  // Handle search submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  // Handle result selection
  const handleResultSelect = (result: SearchResult) => {
    onSelectResult(result);
    onClose();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handleResultSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        onClose();
        break;
    }
  };

  // Scroll selected result into view
  useEffect(() => {
    if (resultsRef.current && selectedIndex >= 0) {
      const selectedElement = resultsRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInDays === 1) {
      return 'دیروز';
    } else if (diffInDays < 7) {
      return date.toLocaleDateString('fa-IR', { weekday: 'long' });
    } else {
      return date.toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' });
    }
  };

  // Highlight search terms in content
  const highlightContent = (content: string, searchQuery: string) => {
    if (!searchQuery.trim()) return content;
    
    const regex = new RegExp(`(${searchQuery})`, 'gi');
    return content.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">$1</mark>');
  };

  if (!isOpen) return null;

  return (
    <div className={cn('fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20', className)}>
      <div className="w-full max-w-2xl mx-4 bg-white dark:bg-gray-800 rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
          <Search className="w-5 h-5 text-gray-500" />
          <form onSubmit={handleSearchSubmit} className="flex-1">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="جستجو در گفتگوها و پیام‌ها..."
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full text-lg bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </form>
          <div className="flex items-center gap-2">
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-500 hover:text-gray-700"
            >
              <Filter className="w-4 h-4" />
            </AdvancedButton>
            <AdvancedButton
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </AdvancedButton>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  از تاریخ
                </label>
                <input
                  type="date"
                  value={filters.dateFrom?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value ? new Date(e.target.value) : undefined }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  تا تاریخ
                </label>
                <input
                  type="date"
                  value={filters.dateTo?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value ? new Date(e.target.value) : undefined }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Search History */}
        {!query && searchHistory.length > 0 && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              جستجوهای اخیر
            </h3>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((historyItem, index) => (
                <button
                  key={index}
                  onClick={() => setQuery(historyItem)}
                  className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {historyItem}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
              <span className="mr-2 text-gray-500">در حال جستجو...</span>
            </div>
          ) : results.length > 0 ? (
            <div ref={resultsRef} className="divide-y divide-gray-200 dark:divide-gray-700">
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => handleResultSelect(result)}
                  className={cn(
                    'w-full p-4 text-right hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
                    index === selectedIndex && 'bg-primary-50 dark:bg-primary-900/20'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {result.type === 'conversation' ? (
                        <MessageCircle className="w-4 h-4 text-gray-500" />
                      ) : (
                        <User className="w-4 h-4 text-gray-500" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {result.conversationName || result.senderName}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatTimestamp(result.timestamp)}
                        </span>
                      </div>
                      
                      <p 
                        className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2"
                        dangerouslySetInnerHTML={{ 
                          __html: highlightContent(result.content, query) 
                        }}
                      />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
              <Search className="w-12 h-12 mb-2" />
              <p>نتیجه‌ای یافت نشد</p>
              <p className="text-sm">سعی کنید کلمات کلیدی مختلفی جستجو کنید</p>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        {results.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{results.length} نتیجه یافت شد</span>
              <div className="flex items-center gap-4">
                <span>↑↓ برای انتخاب</span>
                <span>Enter برای باز کردن</span>
                <span>Esc برای بستن</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPanel;
